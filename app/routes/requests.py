import uuid
from typing import List

from fastapi import APIRouter, HTTPException

from app.schemas.common import RequestStatus, ResourceStatus, Role
from app.schemas.request import Request, RequestCreate
from app.schemas.resource import Resource
from app.services.store import store

router = APIRouter(prefix="/requests", tags=["requests"])


@router.post("", response_model=Request)
def submit_request(payload: RequestCreate) -> Request:
    req = Request(
        id=uuid.uuid4().hex,
        applicant_id=payload.applicant_id,
        approver_role=payload.approver_role,
        payload=payload.payload,
        status=RequestStatus.submitted,
        tenant_id=payload.tenant_id,
    )
    store.add_request(req)
    return req


@router.get("", response_model=List[Request])
def list_requests(status: RequestStatus | None = None, approver_role: Role | None = None) -> List[Request]:
    requests = list(store.requests.values())
    if status:
        requests = [r for r in requests if r.status == status]
    if approver_role:
        requests = [r for r in requests if r.approver_role == approver_role]
    return requests


@router.post("/{request_id}/approve", response_model=Request)
def approve_request(request_id: str) -> Request:
    updated = store.update_request_status(request_id, RequestStatus.approved)
    if not updated:
        raise HTTPException(status_code=404, detail="工单不存在")
    return updated


@router.post("/{request_id}/fulfill", response_model=Resource)
def fulfill_request(request_id: str) -> Resource:
    req = store.requests.get(request_id)
    if not req:
        raise HTTPException(status_code=404, detail="工单不存在")
    if not req.payload:
        raise HTTPException(status_code=400, detail="工单缺少资源申请内容")
    store.update_request_status(request_id, RequestStatus.fulfilled)
    # 为简化，使用 payload 直接创建资源
    res = Resource(
        id=uuid.uuid4().hex,
        name=f"res-{req.payload.type}-{req.id}",
        type=req.payload.type,
        tenant_id=req.tenant_id or "",
        status=ResourceStatus.active,
        owner_user_id=req.applicant_id,
        expires_at=req.payload.expires_at,
    )
    store.add_resource(res)
    return res

