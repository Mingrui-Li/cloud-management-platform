import threading
import uuid
from datetime import datetime, timedelta
from typing import Dict, List

from app.schemas.auth import User
from app.schemas.billing import Bill, UsageRecord
from app.schemas.common import RequestStatus, ResourceStatus, ResourceType, Role
from app.schemas.request import Request
from app.schemas.resource import Resource
from app.schemas.ssh import SSHSession
from app.schemas.tenant import Tenant


class MemoryStore:
    """线程安全的内存数据存储，便于演示。"""

    def __init__(self) -> None:
        self._lock = threading.RLock()
        self.users: Dict[str, User] = {}
        self.tenants: Dict[str, Tenant] = {}
        self.resources: Dict[str, Resource] = {}
        self.requests: Dict[str, Request] = {}
        self.usage: Dict[str, UsageRecord] = {}
        self.bills: Dict[str, Bill] = {}
        self.ssh_sessions: Dict[str, SSHSession] = {}

    def _gen_id(self) -> str:
        return uuid.uuid4().hex

    def add_user(self, user: User) -> User:
        with self._lock:
            self.users[user.id] = user
            return user

    def add_tenant(self, tenant: Tenant) -> Tenant:
        with self._lock:
            self.tenants[tenant.id] = tenant
            return tenant

    def add_request(self, req: Request) -> Request:
        with self._lock:
            self.requests[req.id] = req
            return req

    def update_request_status(self, req_id: str, status: RequestStatus) -> Request | None:
        with self._lock:
            if req_id not in self.requests:
                return None
            req = self.requests[req_id]
            req.status = status
            self.requests[req_id] = req
            return req

    def add_resource(self, res: Resource) -> Resource:
        with self._lock:
            self.resources[res.id] = res
            return res

    def update_resource_status(self, res_id: str, status: ResourceStatus) -> Resource | None:
        with self._lock:
            if res_id not in self.resources:
                return None
            res = self.resources[res_id]
            res.status = status
            self.resources[res_id] = res
            return res

    def add_usage(self, usage: UsageRecord) -> UsageRecord:
        with self._lock:
            self.usage[usage.id] = usage
            return usage

    def add_bill(self, bill: Bill) -> Bill:
        with self._lock:
            self.bills[bill.id] = bill
            return bill

    def add_ssh_session(self, session: SSHSession) -> SSHSession:
        with self._lock:
            self.ssh_sessions[session.id] = session
            return session

    def cleanup_expired_sessions(self) -> int:
        """清理过期 SSH 会话，返回清理数量。"""
        with self._lock:
            now = datetime.utcnow()
            expired_ids = [sid for sid, s in self.ssh_sessions.items() if s.expires_at < now]
            for sid in expired_ids:
                del self.ssh_sessions[sid]
            return len(expired_ids)

    def seed_demo(self) -> None:
        """填充基础演示数据，便于快速验证接口。"""
        platform_admin = User(id=self._gen_id(), username="platform-admin", role=Role.platform_admin, tenant_id=None)
        tenant_admin = User(id=self._gen_id(), username="tenant-admin", role=Role.tenant_admin, tenant_id="t-demo")
        tenant_user = User(id=self._gen_id(), username="tenant-user", role=Role.tenant_user, tenant_id="t-demo")
        self.add_user(platform_admin)
        self.add_user(tenant_admin)
        self.add_user(tenant_user)

        demo_tenant = Tenant(id="t-demo", name="演示租户")
        self.add_tenant(demo_tenant)

        req = Request(
            id=self._gen_id(),
            applicant_id=tenant_admin.id,
            approver_role=Role.platform_admin,
            status=RequestStatus.approved,
            payload=None,
            tenant_id=demo_tenant.id,
        )
        self.add_request(req)

        res = Resource(
            id=self._gen_id(),
            name="demo-compute",
            type=ResourceType.compute,
            tenant_id=demo_tenant.id,
            status=ResourceStatus.active,
            owner_user_id=tenant_admin.id,
            expires_at=None,
        )
        self.add_resource(res)

        session = SSHSession(
            id=self._gen_id(),
            resource_id=res.id,
            user_id=tenant_admin.id,
            token=self._gen_id(),
            expires_at=datetime.utcnow() + timedelta(hours=1),
        )
        self.add_ssh_session(session)


store = MemoryStore()

