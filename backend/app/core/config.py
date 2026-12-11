from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "BuildLab API"
    database_url: str = "postgresql+psycopg://buildlab:buildlab_dev@localhost:5432/buildlab"
    admin_api_key: str = "change-this-before-use"
    cors_origins: list[str] = ["http://localhost:3000"]

    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
