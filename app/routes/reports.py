from collections import Counter
from typing import Dict

from fastapi import APIRouter

from app.services.store import store

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/capacity")
def capacity_report() -> Dict[str, int]:
    # 简化：统计租户拥有的资源数量
    counter = Counter(r.tenant_id for r in store.resources.values())
    return dict(counter)


@router.get("/costs")
def cost_report() -> Dict[str, float]:
    # 简化：按租户聚合账单金额
    totals: Dict[str, float] = {}
    for bill in store.bills.values():
        totals[bill.tenant_id] = totals.get(bill.tenant_id, 0.0) + bill.amount
    return totals


@router.get("/sessions")
def ssh_report() -> Dict[str, int]:
    # 当前活跃 SSH 会话数
    return {"active_sessions": len(store.ssh_sessions)}

