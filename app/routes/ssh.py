import uuid
from datetime import datetime, timedelta

from fastapi import APIRouter, HTTPException

from app.schemas.ssh import SSHSession
from app.services.store import store

router = APIRouter(prefix="/ssh", tags=["ssh"])


@router.post("/sessions", response_model=SSHSession)
def create_session(resource_id: str, user_id: str, ttl_minutes: int = 60) -> SSHSession:
    if resource_id not in store.resources:
        raise HTTPException(status_code=404, detail="资源不存在")
    if user_id not in store.users:
        raise HTTPException(status_code=404, detail="用户不存在")
    expires_at = datetime.utcnow() + timedelta(minutes=ttl_minutes)
    session = SSHSession(id=uuid.uuid4().hex, resource_id=resource_id, user_id=user_id, token=uuid.uuid4().hex, expires_at=expires_at)
    store.add_ssh_session(session)
    return session


@router.get("/sessions")
def list_sessions() -> list[SSHSession]:
    store.cleanup_expired_sessions()
    return list(store.ssh_sessions.values())

