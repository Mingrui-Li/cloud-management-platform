from datetime import datetime

from pydantic import BaseModel

from .common import BillingMetric


class UsageRecord(BaseModel):
    id: str
    resource_id: str
    metric: BillingMetric
    amount: float
    timestamp: datetime


class Bill(BaseModel):
    id: str
    tenant_id: str
    period: str
    amount: float
    currency: str = "CNY"
    details: list[UsageRecord] = []

