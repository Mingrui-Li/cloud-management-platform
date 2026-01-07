import uuid
from typing import List

from fastapi import APIRouter, HTTPException

from app.schemas.auth import LoginRequest, LoginResponse, User, UserCreate
from app.schemas.common import Role
from app.services.store import store

router = APIRouter(prefix="/auth", tags=["auth"])


def _find_user_by_username(username: str) -> User | None:
    return next((u for u in store.users.values() if u.username == username), None)


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest) -> LoginResponse:
    user = _find_user_by_username(payload.username)
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    token = uuid.uuid4().hex
    return LoginResponse(access_token=token, user=user)


@router.post("/users", response_model=User)
def create_user(payload: UserCreate) -> User:
    user = User(id=uuid.uuid4().hex, username=payload.username, role=payload.role, tenant_id=payload.tenant_id)
    store.add_user(user)
    return user


@router.get("/users", response_model=List[User])
def list_users() -> List[User]:
    return list(store.users.values())

