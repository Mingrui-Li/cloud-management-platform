from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.routes import auth, billing, reports, requests, resources, ssh, tenants
from app.services.store import store


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, version=settings.version)

    # 配置CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # 注册路由
    app.include_router(auth.router)
    app.include_router(tenants.router)
    app.include_router(resources.router)
    app.include_router(requests.router)
    app.include_router(billing.router)
    app.include_router(reports.router)
    app.include_router(ssh.router)

    if settings.enable_demo_data:
        store.seed_demo()

    return app


app = create_app()

