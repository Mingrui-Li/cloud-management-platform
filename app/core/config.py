from functools import lru_cache
from pydantic import BaseModel


class Settings(BaseModel):
    app_name: str = "Cloud Management Platform"
    version: str = "0.1.0"
    enable_demo_data: bool = True


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()

