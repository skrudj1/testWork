from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import asc, case, desc, func, or_
from sqlalchemy.orm import Session

from .models import Ticket, TicketPriority, TicketStatus
from .schemas import SortField, SortOrder, TicketCreate

PRIORITY_ORDER = case(
    (Ticket.priority == TicketPriority.low, 1),
    (Ticket.priority == TicketPriority.normal, 2),
    (Ticket.priority == TicketPriority.high, 3),
    else_=0,
)


def create_ticket(db: Session, data: TicketCreate) -> Ticket:
    now = datetime.now(timezone.utc)
    ticket = Ticket(
        title=data.title,
        description=data.description,
        priority=data.priority,
        status=TicketStatus.new,
        created_at=now,
        updated_at=now,
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket


def get_ticket(db: Session, ticket_id: int) -> Optional[Ticket]:
    return db.query(Ticket).filter(Ticket.id == ticket_id).first()


def list_tickets(
    db: Session,
    *,
    status: Optional[TicketStatus] = None,
    priority: Optional[TicketPriority] = None,
    search: Optional[str] = None,
    sort_by: SortField = "created_at",
    sort_order: SortOrder = "desc",
    page: int = 1,
    page_size: int = 10,
) -> tuple[list[Ticket], int]:
    query = db.query(Ticket)

    if status is not None:
        query = query.filter(Ticket.status == status)

    if priority is not None:
        query = query.filter(Ticket.priority == priority)

    if search:
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Ticket.title.ilike(pattern),
                Ticket.description.ilike(pattern),
            )
        )

    total = query.with_entities(func.count(Ticket.id)).scalar() or 0

    if sort_by == "priority":
        order_column = PRIORITY_ORDER
    else:
        order_column = Ticket.created_at

    if sort_order == "asc":
        query = query.order_by(asc(order_column))
    else:
        query = query.order_by(desc(order_column))

    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()
    return items, total


def update_ticket_status(
    db: Session, ticket: Ticket, new_status: TicketStatus
) -> Ticket:
    ticket.status = new_status
    ticket.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(ticket)
    return ticket


def delete_ticket(db: Session, ticket: Ticket) -> None:
    db.delete(ticket)
    db.commit()
