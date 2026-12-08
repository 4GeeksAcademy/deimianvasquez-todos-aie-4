from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

# URL de conexión a SQLite (archivo local en data/)
# La ruta es relativa a donde se ejecuta el servidor (backend/)
DATABASE_URL = "sqlite+aiosqlite:///./data/todos.db"

# Motor asíncrono: maneja la comunicación con la DB
engine = create_async_engine(DATABASE_URL, echo=False)

# Fábrica de sesiones: cada vez que necesitamos hablar con la DB
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


# Base declarativa: todos los modelos heredan de aquí
class Base(DeclarativeBase):
    pass


# Dependencia para FastAPI: nos da una sesión por request
async def get_db():
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()


# Función para crear las tablas al arrancar la app
async def init_db():
    from .models import Todo  # noqa: F401 – import necesario para que se registre el modelo

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
