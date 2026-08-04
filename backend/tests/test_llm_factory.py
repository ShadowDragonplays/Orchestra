import pytest
from app.rag.llm_factory import LLMFactory, GeminiProvider, OllamaProvider, MockLLMProvider


@pytest.mark.asyncio
async def test_llm_factory_providers():
    gemini = LLMFactory.get_provider("gemini")
    assert isinstance(gemini, (GeminiProvider, MockLLMProvider))

    ollama = LLMFactory.get_provider("ollama")
    assert isinstance(ollama, OllamaProvider)


@pytest.mark.asyncio
async def test_mock_llm_stream():
    provider = MockLLMProvider()
    chunks = []
    async for chunk in provider.stream("Hello"):
        chunks.append(chunk)
    full_text = "".join(chunks)
    assert "fallback mode" in full_text
