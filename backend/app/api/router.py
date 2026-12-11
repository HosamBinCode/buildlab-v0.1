from fastapi import APIRouter

from app.api.routes import catalog, admin, auth, progress, submissions

api_router = APIRouter()

api_router.include_router(catalog.router, tags=["Catalog"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(progress.router)
api_router.include_router(submissions.router)
