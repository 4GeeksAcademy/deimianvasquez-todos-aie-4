from datetime import datetime, timezone

import asyncio
import csv
import json
import logging
import tempfile
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import async_session, get_db
from app.db.models import Todo
from app.db.schemas import TodoCreate, TodoResponse, TodoUpdate

router = APIRouter(prefix="/todos", tags=["todos"])

ITEMS_PER_PAGE = 20
export_jobs = {}
logger = logging.getLogger("uvicorn.error")


def write_export_csv(job_id: str, rows: list[tuple]) -> str:
    path = Path(tempfile.gettempdir()) / f"tareas_{job_id}.csv"
    with path.open("w", encoding="utf-8", newline="") as output:
        writer = csv.writer(output)
        writer.writerow(["id", "title", "done", "created_at", "updated_at"])
        writer.writerows(rows)
    return str(path)


async def run_export_job(job_id: str):
    job = export_jobs[job_id]
    job["status"] = "running"
    logger.info(json.dumps({
        "job": "export_csv", "job_id": job_id, "status": "running",
        "started_at": datetime.now(timezone.utc).isoformat(),
    }))

    try:
        await asyncio.sleep(10)
        async with async_session() as db:
            result = await db.execute(select(Todo).order_by(Todo.created_at.desc()))
            rows = [
                (todo.id, todo.title, "Si" if todo.done else "No",
                 todo.created_at.isoformat(), todo.updated_at.isoformat())
                for todo in result.scalars().all()
            ]
        job["file_path"] = await asyncio.to_thread(write_export_csv, job_id, rows)
        job["status"] = "completed"
    except Exception as exc:
        job["error"] = str(exc)
        job["status"] = "failed"
    finally:
        job["finished_at"] = datetime.now(timezone.utc).isoformat()
        logger.info(json.dumps({
            "job": "export_csv", "job_id": job_id, "status": job["status"],
            "finished_at": job["finished_at"],
        }))


@router.post("/export-async", status_code=202)
async def start_export(background_tasks: BackgroundTasks):
    job_id = str(uuid4())
    export_jobs[job_id] = {
        "id": job_id,
        "status": "queued",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "finished_at": None,
        "file_path": None,
        "error": None,
    }
    background_tasks.add_task(run_export_job, job_id)
    return {"jobId": job_id, "status": "queued"}


@router.get("/jobs/{job_id}")
async def get_export_job(job_id: str):
    job = export_jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Trabajo no encontrado")
    return {
        "jobId": job_id,
        "status": job["status"],
        "created_at": job["created_at"],
        "finished_at": job["finished_at"],
        "error": job["error"],
    }


@router.get("/jobs/{job_id}/download")
async def download_export_job(job_id: str):
    job = export_jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Trabajo no encontrado")
    if job["status"] != "completed":
        raise HTTPException(status_code=409, detail="El archivo todavía no está disponible")
    if not Path(job["file_path"]).is_file():
        raise HTTPException(status_code=404, detail="Archivo de exportación no encontrado")
    return FileResponse(job["file_path"], media_type="text/csv", filename="tareas.csv")


# ─── EXPORTAR CSV (antes de /{todo_id} para evitar conflicto) ──
@router.get("/export/csv")
async def export_csv(
    status: str = Query("all", pattern="^(all|pending|completed)$"),
    db: AsyncSession = Depends(get_db),
):
    """Descarga todas las tareas como CSV (filtradas por status)."""
    query = select(Todo).order_by(Todo.created_at.desc())

    if status == "pending":
        query = query.where(Todo.done == False)  # noqa: E712
    elif status == "completed":
        query = query.where(Todo.done == True)  # noqa: E712

    result = await db.execute(query)
    todos = result.scalars().all()

    # Demo: comparar la espera de esta descarga con el polling del trabajo en segundo plano.
    await asyncio.sleep(10)

    import io
    import csv

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["id", "title", "done", "created_at", "updated_at"])

    for t in todos:
        writer.writerow([
            t.id,
            t.title,
            "Si" if t.done else "No",
            t.created_at.isoformat(),
            t.updated_at.isoformat(),
        ])

    output.seek(0)

    filename = f"tareas_{datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')}.csv"

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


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



