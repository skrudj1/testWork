from __future__ import annotations

import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from ..auth import get_current_admin
from ..crud import (
    create_ticket,
    delete_ticket,
    get_ticket,
    list_tickets,
    update_ticket_status,
)
from ..database import get_db
from ..models import TicketPriority, TicketStatus
from ..schemas import (
    SortField,
    SortOrder,
    TicketCreate,
    TicketListResponse,
    TicketResponse,
    TicketStatusUpdate,
)

router = APIRouter(prefix="/tickets", tags=["tickets"])


@router.post("", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
def create_ticket_endpoint(data: TicketCreate, db: Session = Depends(get_db)):
    return create_ticket(db, data)


@router.get("", response_model=TicketListResponse)
def list_tickets_endpoint(
    db: Session = Depends(get_db),
    status_filter: Optional[TicketStatus] = Query(None, alias="status"),
    priority: Optional[TicketPriority] = None,
    search: Optional[str] = None,
    sort_by: SortField = "created_at",
    sort_order: SortOrder = "desc",
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
):
    items, total = list_tickets(
        db,
        status=status_filter,
        priority=priority,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )
    total_pages = math.ceil(total / page_size) if total > 0 else 0
    return TicketListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.patch("/{ticket_id}/status", response_model=TicketResponse)
def update_status_endpoint(
    ticket_id: int,
    data: TicketStatusUpdate,
    db: Session = Depends(get_db),
):
    ticket = get_ticket(db, ticket_id)
    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Заявка не найдена",
        )

    if ticket.status == TicketStatus.done:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Заявку в статусе done нельзя редактировать",
        )

    if data.status == ticket.status:
        return ticket

    ticket = update_ticket_status(db, ticket, data.status)
    return ticket


@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticket_endpoint(
    ticket_id: int,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    ticket = get_ticket(db, ticket_id)
    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Заявка не найдена",
        )

    if ticket.status == TicketStatus.done:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Заявку в статусе done нельзя удалить",
        )

    delete_ticket(db, ticket)
