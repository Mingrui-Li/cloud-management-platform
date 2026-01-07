from datetime import datetime

from pydantic import BaseModel


class SSHSession(BaseModel):
    id: str
    resource_id: str
    user_id: str
    token: str
    expires_at: datetime

