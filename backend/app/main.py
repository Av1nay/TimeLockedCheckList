"""
Main FastAPI application
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.core.config import settings
from app.api import auth_routes, task_routes, analytics_routes, voice_settings_routes

# Configure logging
logging.basicConfig(
    level=settings.LOG_LEVEL,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


def create_app() -> FastAPI:
    """
    Create and configure FastAPI application.

    Returns:
        Configured FastAPI app
    """
    app = FastAPI(
        title=settings.PROJECT_NAME,
        description="Time-Locked Daily Checklist API",
        version=settings.PROJECT_VERSION,
        docs_url="/api/docs",
        openapi_url="/api/openapi.json",
    )

    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=settings.CORS_CREDENTIALS,
        allow_methods=settings.CORS_METHODS,
        allow_headers=settings.CORS_HEADERS,
    )

    # Health check endpoint
    @app.get("/health")
    async def health_check():
        """Health check endpoint"""
        return {
            "status": "ok",
            "version": settings.PROJECT_VERSION,
            "environment": settings.ENVIRONMENT,
        }

    # Include API routers
    app.include_router(auth_routes.router)
    app.include_router(task_routes.router)
    app.include_router(analytics_routes.router)
    app.include_router(voice_settings_routes.router)

    logger.info(f"Created FastAPI app: {settings.PROJECT_NAME}")

    return app


# Create app instance
app = create_app()
