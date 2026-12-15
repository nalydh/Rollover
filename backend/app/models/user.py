from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import date, datetime


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    name: Optional[str] = None
    hashed_password: Optional[str] = None 
    google_id: Optional[str] = Field(default=None) 
    email_verified: bool = Field(default=False)
    marketing_emails_enabled: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    # Full birthday from the setup wizard: exact age for forecasts, and the
    # date for birthday moments. Stated purpose only; never shared.
    birthday: Optional[date] = None
    # Geometric avatar choices as a small JSON object (see routers/profile.py).
    avatar: Optional[str] = Field(default=None, max_length=500)
    # Separate, unticked opt-in for birthday and anniversary emails (Spam Act 2003).
    celebration_emails_enabled: bool = Field(default=False)
    # When the person agreed to the Terms and Privacy policy at sign up
    # ("By continuing, you agree to..." under the sign up buttons). Null for
    # accounts made before this was recorded.
    terms_accepted_at: Optional[datetime] = None
