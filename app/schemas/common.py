from enum import Enum


class Role(str, Enum):
    platform_admin = "platform_admin"
    tenant_admin = "tenant_admin"
    tenant_user = "tenant_user"


class ResourceType(str, Enum):
    compute = "compute"
    ai = "ai"


class ResourceStatus(str, Enum):
    pending = "pending"
    active = "active"
    suspended = "suspended"
    recycled = "recycled"


class RequestStatus(str, Enum):
    submitted = "submitted"
    approved = "approved"
    rejected = "rejected"
    fulfilled = "fulfilled"


class BillingMetric(str, Enum):
    cpu_hour = "cpu_hour"
    gpu_card_hour = "gpu_card_hour"
    storage_gb = "storage_gb"
    network_gb = "network_gb"

