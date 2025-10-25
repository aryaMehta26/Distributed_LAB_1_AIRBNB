from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class FavoriteResponse(BaseModel):
    id: int
    traveler_id: int
    property_id: int
    created_at: datetime
    property: Optional[dict] = None
    
    class Config:
        from_attributes = True
