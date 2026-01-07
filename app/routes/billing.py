import uuid
from datetime import datetime
from typing import List

from fastapi import APIRouter

from app.schemas.billing import Bill, UsageRecord
from app.schemas.common import BillingMetric
from app.services.store import store

router = APIRouter(prefix="/billing", tags=["billing"])


@router.post("/usage", response_model=UsageRecord)
def report_usage(resource_id: str, metric: BillingMetric, amount: float) -> UsageRecord:
    usage = UsageRecord(
        id=uuid.uuid4().hex,
        resource_id=resource_id,
        metric=metric,
        amount=amount,
        timestamp=datetime.utcnow(),
    )
    store.add_usage(usage)
    return usage


@router.get("/usage", response_model=List[UsageRecord])
def list_usage(resource_id: str | None = None) -> List[UsageRecord]:
    records = list(store.usage.values())
    if resource_id:
        records = [r for r in records if r.resource_id == resource_id]
    return records


@router.post("/bills", response_model=Bill)
def generate_bill(tenant_id: str, period: str, amount: float) -> Bill:
    usage_records = list(store.usage.values())
    bill = Bill(id=uuid.uuid4().hex, tenant_id=tenant_id, period=period, amount=amount, details=usage_records)
    store.add_bill(bill)
    return bill


@router.get("/bills", response_model=List[Bill])
def list_bills(tenant_id: str | None = None) -> List[Bill]:
    bills = list(store.bills.values())
    if tenant_id:
        bills = [b for b in bills if b.tenant_id == tenant_id]
    return bills

