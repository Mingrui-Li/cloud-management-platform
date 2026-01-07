import uuid
from typing import List

from fastapi import APIRouter, HTTPException

from app.schemas.common import ResourceStatus
from app.schemas.resource import Resource, ResourceCreate
from app.services.store import store

router = APIRouter(prefix="/resources", tags=["resources"])


@router.post("", response_model=Resource)
def create_resource(payload: ResourceCreate) -> Resource:
    if payload.tenant_id not in store.tenants:
        raise HTTPException(status_code=404, detail="租户不存在")
    res = Resource(
        id=uuid.uuid4().hex,
        name=payload.name,
        type=payload.type,
        tenant_id=payload.tenant_id,
        status=ResourceStatus.pending,
        owner_user_id=payload.owner_user_id,
        expires_at=payload.expires_at,
    )
    store.add_resource(res)
    return res


@router.get("", response_model=List[Resource])
def list_resources(tenant_id: str | None = None) -> List[Resource]:
    resources = list(store.resources.values())
    if tenant_id:
        resources = [r for r in resources if r.tenant_id == tenant_id]
    return resources


@router.patch("/{resource_id}/status", response_model=Resource)
def update_resource_status(resource_id: str, status: ResourceStatus) -> Resource:
    updated = store.update_resource_status(resource_id, status)
    if not updated:
        raise HTTPException(status_code=404, detail="资源不存在")
    return updated


@router.delete("/{resource_id}", response_model=Resource)
def recycle_resource(resource_id: str) -> Resource:
    res = store.update_resource_status(resource_id, ResourceStatus.recycled)
    if not res:
        raise HTTPException(status_code=404, detail="资源不存在")
    return res

