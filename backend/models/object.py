
from sqlalchemy import Column, Integer, String, Text, DateTime, func
from database.connection import Base


class Object(Base):

    __tablename__ = "objects"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(100), nullable=False)

    description = Column(Text, nullable=False)

    category = Column(String(50), nullable=False)

    listing_type = Column(String(10), nullable=False)

    location = Column(String(150), nullable=False)

    image_path = Column(String(255), nullable=True)

    email = Column(String(254), nullable=True)

    created_at = Column(DateTime, server_default=func.now())
