
from pydantic import BaseModel, EmailStr
from typing import Optional


class ObjectCreate(BaseModel):

    title: str

    description: str

    category: str

    listing_type: str

    location: str

    image_path: Optional[str] = None

    email: Optional[EmailStr] = None
