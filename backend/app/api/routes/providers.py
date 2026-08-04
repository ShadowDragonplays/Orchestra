from fastapi import APIRouter, Depends, HTTPException
from app.api.deps import require_roles
from app.config import get_settings
from app.models.auth import UserRole
from app.rag.llm_factory import LLMFactory
from app.schemas.provider import ProvidersStatusResponse, SwitchProviderRequest

router = APIRouter()


@router.get("", response_model=ProvidersStatusResponse)
@router.get("/", response_model=ProvidersStatusResponse)
async def get_providers_status():
    status = await LLMFactory.check_status()
    return ProvidersStatusResponse(
        gemini=status["gemini"],
        ollama=status["ollama"],
        default_provider=status["default_provider"],
    )


@router.post("/switch")
async def switch_provider(
    request: SwitchProviderRequest,
    current_user=Depends(require_roles(UserRole.ADMIN, UserRole.SUPPORT)),
):
    provider = request.provider.lower()
    if provider not in ["gemini", "ollama"]:
        raise HTTPException(status_code=400, detail="Invalid provider. Choose 'gemini' or 'ollama'")

    settings = get_settings()
    settings.default_llm_provider = provider
    status = await LLMFactory.check_status()
    return {
        "message": f"Default LLM provider updated to '{provider}'",
        "status": status,
    }
