from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_admin
from app.models.analytics import AIUsageLog
from app.models.portfolio import Portfolio
from app.models.resume import Resume
from app.models.user import User
from app.schemas.admin import (
    AdminDashboardResponse,
    AdminStatsResponse,
    AdminUserItem,
    AdminUserUpdateRequest,
    AIUsageLogItem,
)
from app.services.storage import delete_stored_file

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard", response_model=AdminDashboardResponse)
def get_admin_dashboard(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    total_users = db.query(func.count(User.id)).scalar() or 0
    active_users = db.query(func.count(User.id)).filter(User.is_active.is_(True)).scalar() or 0
    total_resumes = db.query(func.count(Resume.id)).scalar() or 0
    total_portfolios = db.query(func.count(Portfolio.id)).scalar() or 0
    published_portfolios = (
        db.query(func.count(Portfolio.id)).filter(Portfolio.is_published.is_(True)).scalar() or 0
    )
    total_portfolio_views = db.query(func.coalesce(func.sum(Portfolio.views_count), 0)).scalar() or 0
    total_ai_requests = db.query(func.count(AIUsageLog.id)).scalar() or 0
    total_ai_tokens = (
        db.query(
            func.coalesce(func.sum(AIUsageLog.prompt_tokens + AIUsageLog.completion_tokens), 0)
        ).scalar()
        or 0
    )

    users = db.query(User).order_by(User.created_at.desc()).limit(100).all()
    user_items = [
        AdminUserItem(
            id=u.id,
            email=u.email,
            full_name=u.full_name,
            role=u.role,
            is_active=u.is_active,
            resumes_count=len(u.resumes),
            portfolios_count=len(u.portfolios),
            created_at=u.created_at,
        )
        for u in users
    ]

    recent_logs = (
        db.query(AIUsageLog).order_by(AIUsageLog.created_at.desc()).limit(50).all()
    )

    return AdminDashboardResponse(
        stats=AdminStatsResponse(
            total_users=total_users,
            active_users=active_users,
            total_resumes=total_resumes,
            total_portfolios=total_portfolios,
            published_portfolios=published_portfolios,
            total_portfolio_views=total_portfolio_views,
            total_ai_requests=total_ai_requests,
            total_ai_tokens=total_ai_tokens,
        ),
        users=user_items,
        recent_ai_logs=[AIUsageLogItem.model_validate(log) for log in recent_logs],
    )


@router.patch("/users/{user_id}")
def update_user_admin(
    user_id: int,
    payload: AdminUserUpdateRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    if user.id == current_admin.id and payload.is_active is False:
        raise HTTPException(status_code=400, detail="Cannot deactivate your own admin account.")

    if payload.role in ("user", "admin"):
        user.role = payload.role
    if payload.is_active is not None:
        user.is_active = payload.is_active
    db.commit()
    db.refresh(user)
    return {"message": "User updated successfully.", "id": user.id, "role": user.role, "is_active": user.is_active}


@router.delete("/users/{user_id}")
def delete_user_admin(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    if user_id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account from here.")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    for resume in user.resumes:
        delete_stored_file(resume.file_path)
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully."}
