from contextlib import asynccontextmanager

from fastapi import FastAPI

from .db import engine, init_db
from .routers.todos import router as todos_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Inicializa y limpia recursos de la base de datos."""
    await init_db()          # Crea las tablas si no existen
    yield
    await engine.dispose()   # Cierra la conexión al apagar


app = FastAPI(lifespan=lifespan)
app.include_router(todos_router)


@app.get("/")
def read_root():
    return {"message": "Hello, World!"}

