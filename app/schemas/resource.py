from pydantic import BaseModel

from .common import ResourceStatus, ResourceType


class Resource(BaseModel):
    id: str
    name: str
    type: ResourceType
    tenant_id: str
    status: ResourceStatus
    owner_user_id: str | None = None
    expires_at: str | None = None


class ResourceCreate(BaseModel):
    name: str
    type: ResourceType
    tenant_id: str
    owner_user_id: str | None = None
    expires_at: str | None = None

