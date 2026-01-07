from pydantic import BaseModel


class Quota(BaseModel):
    cpu: int = 0
    gpu_card: int = 0
    memory_gb: int = 0
    storage_gb: int = 0


class Tenant(BaseModel):
    id: str
    name: str
    parent_id: str | None = None
    quota: Quota = Quota()


class TenantCreate(BaseModel):
    name: str
    parent_id: str | None = None
    quota: Quota | None = None

