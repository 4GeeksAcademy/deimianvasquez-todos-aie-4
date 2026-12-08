from datetime import datetime

from pydantic import BaseModel


# ─── Crear tarea ───────────────────────────────────────────
class TodoCreate(BaseModel):
    title: str


# ─── Actualizar tarea (todos los campos opcionales) ────────
class TodoUpdate(BaseModel):
    title: str | None = None
    done: bool | None = None


# ─── Respuesta (lo que devolvemos al frontend) ─────────────
class TodoResponse(BaseModel):
    id: int
    title: str
    done: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
