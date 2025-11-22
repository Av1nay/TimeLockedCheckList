"""
Common response schemas
"""

from pydantic import BaseModel
from typing import Generic, TypeVar, Optional, List

T = TypeVar("T")


class PaginationParams(BaseModel):
    """Pagination parameters"""

    skip: int = 0
    limit: int = 20


class PaginatedResponse(BaseModel, Generic[T]):
    """Generic paginated response"""

    total: int
    skip: int
    limit: int
    items: List[T]


class ErrorResponse(BaseModel):
    """Error response"""

    detail: str
    error_code: Optional[str] = None
    timestamp: Optional[str] = None


class SuccessResponse(BaseModel, Generic[T]):
    """Generic success response"""

    success: bool = True
    message: Optional[str] = None
    data: Optional[T] = None


class HealthCheckResponse(BaseModel):
    """Health check response"""

    status: str
    version: str
    environment: str
