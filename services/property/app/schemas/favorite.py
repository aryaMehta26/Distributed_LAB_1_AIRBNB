from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class FavoriteResponse(BaseModel):
    id: str
    traveler_id: str
    property_id: str
    created_at: datetime
    property: Optional[dict] = None
    
    class Config:
        from_attributes = True

