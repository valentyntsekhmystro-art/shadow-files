from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "SHADOW FILES API"
    app_secret: str = "dev-only-change-me"
    bot_token: str = ""
    bot_username: str = ""
    webapp_url: str = "https://example.com"
    database_url: str = "sqlite:///./shadow_files.db"
    demo_mode: bool = True
    telegram_auth_max_age_seconds: int = 86400
    cors_origins: str = "http://localhost:5173"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def allowed_origins(self):
        return [x.strip() for x in self.cors_origins.split(",") if x.strip()]

settings = Settings()
