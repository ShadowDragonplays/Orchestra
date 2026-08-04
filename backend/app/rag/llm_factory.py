from collections.abc import AsyncGenerator
from typing import Any
import httpx
from loguru import logger

from app.config import get_settings


class LLMProviderInterface:
    async def stream(self, prompt: str, system_prompt: str | None = None) -> AsyncGenerator[str, None]:
        raise NotImplementedError

    async def generate(self, prompt: str, system_prompt: str | None = None) -> str:
        chunks = []
        async for chunk in self.stream(prompt, system_prompt):
            chunks.append(chunk)
        return "".join(chunks)


class GeminiProvider(LLMProviderInterface):
    def __init__(self, api_key: str, model_name: str) -> None:
        self.api_key = api_key
        self.model_name = model_name

    async def stream(self, prompt: str, system_prompt: str | None = None) -> AsyncGenerator[str, None]:
        if not self.api_key:
            yield "Error: Google Gemini API key is not configured."
            return

        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            from langchain_core.messages import SystemMessage, HumanMessage

            llm = ChatGoogleGenerativeAI(
                model=self.model_name,
                google_api_key=self.api_key,
                streaming=True,
                temperature=0.3,
            )

            messages = []
            if system_prompt:
                messages.append(SystemMessage(content=system_prompt))
            messages.append(HumanMessage(content=prompt))

            async for chunk in llm.astream(messages):
                if chunk.content:
                    yield str(chunk.content)
        except Exception as exc:
            logger.error(f"Gemini API streaming error: {exc}")
            yield f"\n[Error communicating with Gemini API: {str(exc)}]"


class OllamaProvider(LLMProviderInterface):
    def __init__(self, base_url: str, model_name: str) -> None:
        self.base_url = base_url.rstrip("/")
        self.model_name = model_name

    async def stream(self, prompt: str, system_prompt: str | None = None) -> AsyncGenerator[str, None]:
        url = f"{self.base_url}/api/generate"
        payload: dict[str, Any] = {
            "model": self.model_name,
            "prompt": prompt,
            "stream": True,
            "options": {"temperature": 0.3},
        }
        if system_prompt:
            payload["system"] = system_prompt

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream("POST", url, json=payload) as response:
                    if response.status_code != 200:
                        yield f"Error: Local Ollama service returned status {response.status_code}."
                        return

                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        import json
                        try:
                            data = json.loads(line)
                            if "response" in data:
                                yield data["response"]
                        except Exception:
                            pass
        except Exception as exc:
            logger.error(f"Ollama streaming error: {exc}")
            yield f"\n[Error communicating with local Ollama service: {str(exc)}. Ensure Ollama is running at {self.base_url}]"


class MockLLMProvider(LLMProviderInterface):
    async def stream(self, prompt: str, system_prompt: str | None = None) -> AsyncGenerator[str, None]:
        import asyncio
        
        full_text = f"{system_prompt or ''}\n{prompt}"
        rag_context = ""
        
        if "Knowledge Base Context:" in full_text:
            try:
                rag_context = full_text.split("Knowledge Base Context:")[1].split("User Question:")[0].strip()
            except Exception:
                rag_context = full_text
        elif "Context:" in full_text:
            try:
                rag_context = full_text.split("Context:")[1].split("Instructions:")[0].strip()
            except Exception:
                rag_context = full_text

        if rag_context and len(rag_context) > 10:
            cleaned_lines = [
                line.strip("- ").strip()
                for line in rag_context.split("\n")
                if line.strip() and not line.startswith("Knowledge Base Context:") and not line.startswith("User Question:")
            ]
            summary = "\n".join([f"- {line}" for line in cleaned_lines[:6] if line])
            
            response_text = (
                f"Based on our Orchestra knowledge base documentation:\n\n"
                f"{summary}\n\n"
                f"If you have further questions or need additional details, feel free to ask!"
            )
        else:
            response_text = (
                f"Thank you for contacting Orchestra Support!\n\n"
                f"I am ready to assist you with your inquiry. "
                f"To enable live cloud LLM reasoning with Google Gemini, please configure a `GOOGLE_API_KEY` in your `.env` file, "
                f"or start a local Ollama instance."
            )

        for word in response_text.split(" "):
            yield word + " "
            await asyncio.sleep(0.02)


class LLMFactory:
    @staticmethod
    def get_provider(provider_name: str | None = None) -> LLMProviderInterface:
        settings = get_settings()
        selected = (provider_name or settings.default_llm_provider).lower()

        if selected == "ollama":
            return OllamaProvider(
                base_url=settings.ollama_base_url,
                model_name=settings.ollama_model,
            )

        if selected == "gemini" and settings.google_api_key:
            return GeminiProvider(
                api_key=settings.google_api_key,
                model_name=settings.google_model,
            )

        if settings.google_api_key:
            return GeminiProvider(
                api_key=settings.google_api_key,
                model_name=settings.google_model,
            )

        return MockLLMProvider()

    @staticmethod
    async def check_status() -> dict[str, Any]:
        settings = get_settings()
        gemini_ready = bool(settings.google_api_key)
        
        ollama_ready = False
        ollama_models = []
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                res = await client.get(f"{settings.ollama_base_url}/api/tags")
                if res.status_code == 200:
                    ollama_ready = True
                    data = res.json()
                    ollama_models = [m.get("name") for m in data.get("models", [])]
        except Exception:
            ollama_ready = False

        return {
            "gemini": {
                "available": gemini_ready,
                "model": settings.google_model,
            },
            "ollama": {
                "available": ollama_ready,
                "base_url": settings.ollama_base_url,
                "model": settings.ollama_model,
                "installed_models": ollama_models,
            },
            "default_provider": settings.default_llm_provider,
        }
