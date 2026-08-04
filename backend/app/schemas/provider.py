from pydantic import BaseModel, Field


class ProviderStatus(BaseModel):
    available: bool
    model: str
    base_url: str | None = None
    installed_models: list[str] | None = None


class ProvidersStatusResponse(BaseModel):
    gemini: ProviderStatus
    ollama: ProviderStatus
    default_provider: str


class SwitchProviderRequest(BaseModel):
    provider: str = Field(..., description="'gemini' or 'ollama'")
