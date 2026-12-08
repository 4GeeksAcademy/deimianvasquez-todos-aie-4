from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.db.models import Todo
from app.db.schemas import TodoCreate, TodoResponse, TodoUpdate

router = APIRouter(prefix="/todos", tags=["todos"])

ITEMS_PER_PAGE = 20


# ─── LISTAR (con paginación y filtro por status) ──────────
@router.get("/", response_model=list[TodoResponse])
async def list_todos(
    page: int = Query(1, ge=1),
    status: str = Query("all", pattern="^(all|pending|completed)$"),
    db: AsyncSession = Depends(get_db),
):
    # Construir query base
    query = select(Todo)

    if status == "pending":
        query = query.where(Todo.done == False)  # noqa: E712
    elif status == "completed":
        query = query.where(Todo.done == True)  # noqa: E712

    # Ordenar por created_at descendente (más nuevos primero)
    query = query.order_by(Todo.created_at.desc())

    # Paginación
    offset = (page - 1) * ITEMS_PER_PAGE
    query = query.offset(offset).limit(ITEMS_PER_PAGE)

    result = await db.execute(query)
    todos = result.scalars().all()
    return todos


# ─── CONTAR (para saber cuántas páginas hay) ──────────────
@router.get("/count")
async def count_todos(
    status: str = Query("all", pattern="^(all|pending|completed)$"),
    db: AsyncSession = Depends(get_db),
):
    query = select(func.count(Todo.id))

    if status == "pending":
        query = query.where(Todo.done == False)  # noqa: E712
    elif status == "completed":
        query = query.where(Todo.done == True)  # noqa: E712

    result = await db.execute(query)
    total = result.scalar()
    return {"total": total, "pages": (total + ITEMS_PER_PAGE - 1) // ITEMS_PER_PAGE}


# ─── CREAR ─────────────────────────────────────────────────
@router.post("/", response_model=TodoResponse, status_code=201)
async def create_todo(todo_in: TodoCreate, db: AsyncSession = Depends(get_db)):
    todo = Todo(title=todo_in.title)
    db.add(todo)
    await db.commit()
    await db.refresh(todo)
    return todo


# ─── OBTENER UNO ───────────────────────────────────────────
@router.get("/{todo_id}", response_model=TodoResponse)
async def get_todo(todo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Todo).where(Todo.id == todo_id))
    todo = result.scalar_one_or_none()
    if not todo:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")
    return todo


# ─── ACTUALIZAR ────────────────────────────────────────────
@router.put("/{todo_id}", response_model=TodoResponse)
async def update_todo(
    todo_id: int,
    todo_in: TodoUpdate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Todo).where(Todo.id == todo_id))
    todo = result.scalar_one_or_none()
    if not todo:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")

    # Actualizar solo los campos que vienen en el body
    if todo_in.title is not None:
        todo.title = todo_in.title
    if todo_in.done is not None:
        todo.done = todo_in.done

    # updated_at se actualiza automáticamente con onupdate
    await db.commit()
    await db.refresh(todo)
    return todo


# ─── ELIMINAR ──────────────────────────────────────────────
@router.delete("/{todo_id}", status_code=204)
async def delete_todo(todo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Todo).where(Todo.id == todo_id))
    todo = result.scalar_one_or_none()
    if not todo:
        raise HTTPException(status_code=404, detail="Tarea no encontrada")

    await db.delete(todo)
    await db.commit()
