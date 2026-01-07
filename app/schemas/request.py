from pydantic import BaseModel

from .common import RequestStatus, ResourceType, Role


class ResourceRequestPayload(BaseModel):
    type: ResourceType
    cpu: int | None = None
    gpu_card: int | None = None
    memory_gb: int | None = None
    storage_gb: int | None = None
    expires_at: str | None = None


class Request(BaseModel):
    id: str
    applicant_id: str
    approver_role: Role
    status: RequestStatus
    payload: ResourceRequestPayload | None = None
    tenant_id: str | None = None


class RequestCreate(BaseModel):
    applicant_id: str
    approver_role: Role
    payload: ResourceRequestPayload
    tenant_id: str | None = None

