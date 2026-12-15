"""
Profile details from the setup wizard: first name, full birthday, the
geometric avatar and the separate birthday-email opt-in.

Birthday is held under Privacy Act care: it is used for the user's age in
forecasts and their birthday moments, never shared, and can be cleared.
"""

import json
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlmodel import Session

from app.auth.dependencies import get_current_user_id
from app.database import get_session
from app.models.user import User

router = APIRouter(prefix="/profile", tags=["profile"])

# The avatar's limited, consistent choice set (PRD: Avatar direction A).
AVATAR_OPTIONS = {
    "body": {"male", "female"},
    "skin": {"s1", "s2", "s3", "s4", "s5", "s6", "s7"},
    "hair": {"buzz", "side_part", "afro", "long", "short", "bangs"},
    "hair_colour": {"black", "brown", "auburn", "blonde", "grey"},
    "accessory": {"none", "beanie", "glasses"},
}
HAIR_BY_BODY = {"male": {"buzz", "side_part", "afro"}, "female": {"long", "short", "bangs"}}


class Avatar(BaseModel):
    body: str = "male"
    skin: str = "s4"
    hair: str = "side_part"
    hair_colour: str = "brown"
    blush: bool = True
    accessory: str = "none"


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    birthday: Optional[date] = None
    clear_birthday: bool = False
    avatar: Optional[Avatar] = None
    celebration_emails_enabled: Optional[bool] = None


def _validate_avatar(a: Avatar) -> None:
    for key, allowed in AVATAR_OPTIONS.items():
        if getattr(a, key) not in allowed:
            raise HTTPException(status_code=400, detail=f"Unknown avatar {key.replace('_', ' ')}.")
    if a.hair not in HAIR_BY_BODY[a.body]:
        raise HTTPException(status_code=400, detail="That hair style isn't available for this avatar.")


def _out(user: User) -> dict:
    avatar = None
    if user.avatar:
        try:
            avatar = json.loads(user.avatar)
        except ValueError:
            avatar = None
    return {
        "name": user.name,
        "email": user.email,
        "birthday": user.birthday.isoformat() if user.birthday else None,
        "avatar": avatar,
        "celebration_emails_enabled": user.celebration_emails_enabled,
        "marketing_emails_enabled": user.marketing_emails_enabled,
        "member_since": user.created_at.isoformat() if user.created_at else None,
    }


@router.get("/")
def get_profile(user_id: int = Depends(get_current_user_id), session: Session = Depends(get_session)):
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return _out(user)


@router.put("/")
def update_profile(
    data: ProfileUpdate,
    user_id: int = Depends(get_current_user_id),
    session: Session = Depends(get_session),
):
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if data.name is not None:
        name = data.name.strip()
        if not name or len(name) > 60:
            raise HTTPException(status_code=400, detail="Enter a first name up to 60 characters.")
        user.name = name
    if data.clear_birthday:
        user.birthday = None
    elif data.birthday is not None:
        today = date.today()
        if data.birthday >= today or data.birthday.year < today.year - 120:
            raise HTTPException(status_code=400, detail="Enter a real birthday.")
        user.birthday = data.birthday
    if data.avatar is not None:
        _validate_avatar(data.avatar)
        user.avatar = json.dumps(data.avatar.model_dump())
    if data.celebration_emails_enabled is not None:
        user.celebration_emails_enabled = data.celebration_emails_enabled

    session.add(user)
    session.commit()
    session.refresh(user)
    return _out(user)
