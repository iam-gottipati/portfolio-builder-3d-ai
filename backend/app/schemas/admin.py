from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel


class AdminStatsResponse(BaseModel):
    total_users: int
    active_users: int
    total_resumes: int
    total_portfolios: int
    published_portfolios: int
    total_portfolio_views: int
    total_ai_requests: int
    total_ai_tokens: int


class AdminUserItem(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    is_active: bool
    resumes_count: int
    portfolios_count: int
    created_at: datetime


class AdminUserUpdateRequest(BaseModel):
    role: Optional[str] = None
    is_active: Optional[bool] = None


class AIUsageLogItem(BaseModel):
    id: int
    user_id: Optional[int] = None
    provider: str
    model: str
    operation: str
    prompt_tokens: int
    completion_tokens: int
    latency_ms: int
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminDashboardResponse(BaseModel):
    stats: AdminStatsResponse
    users: List[AdminUserItem]
    recent_ai_logs: List[AIUsageLogItem]
