import uuid
from typing import List

from fastapi import APIRouter, HTTPException

from app.schemas.tenant import Quota, Tenant, TenantCreate
from app.services.store import store

router = APIRouter(prefix="/tenants", tags=["tenants"])


@router.post("", response_model=Tenant)
def create_tenant(payload: TenantCreate) -> Tenant:
    tenant_id = uuid.uuid4().hex
    tenant = Tenant(id=tenant_id, name=payload.name, parent_id=payload.parent_id, quota=payload.quota or Quota())
    store.add_tenant(tenant)
    return tenant


@router.get("", response_model=List[Tenant])
def list_tenants() -> List[Tenant]:
    return list(store.tenants.values())


@router.patch("/{tenant_id}/quota", response_model=Tenant)
def update_quota(tenant_id: str, quota: Quota) -> Tenant:
    if tenant_id not in store.tenants:
        raise HTTPException(status_code=404, detail="租户不存在")
    tenant = store.tenants[tenant_id]
    tenant.quota = quota
    store.tenants[tenant_id] = tenant
    return tenant

