from pydantic import BaseModel, Field

from .common import Role


class User(BaseModel):
    id: str
    username: str
    role: Role
    tenant_id: str | None = None


class UserCreate(BaseModel):
    username: str
    role: Role
    tenant_id: str | None = Field(default=None, description="可选租户归属")


class LoginRequest(BaseModel):
    username: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User

