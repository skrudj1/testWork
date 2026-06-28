import { useState } from 'react';
import { deleteTicket, updateTicketStatus } from '../api/client';
import { LoadingSpinner } from './LoadingSpinner';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  type Ticket,
  type TicketStatus,
} from '../types/ticket';

interface TicketTableProps {
  tickets: Ticket[];
  adminToken: string | null;
  refreshing?: boolean;
  newTicketId?: number | null;
  onTicketUpdated: (ticket: Ticket) => void;
  onTicketDeleted: (ticketId: number) => void;
}

const ROW_REMOVE_MS = 280;

function formatDate(value: string): string {
  return new Date(value).toLocaleString('ru-RU', { timeZone: 'UTC' }) + ' UTC';
}

export function TicketTable({
  tickets,
  adminToken,
  refreshing = false,
  newTicketId = null,
  onTicketUpdated,
  onTicketDeleted,
}: TicketTableProps) {
  const [actionError, setActionError] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);

  const handleStatusChange = async (ticket: Ticket, status: TicketStatus) => {
    if (status === ticket.status) {
      return;
    }

    setLoadingId(ticket.id);
    setActionError(null);
    try {
      const updated = await updateTicketStatus(ticket.id, status);
      onTicketUpdated(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Не удалось изменить статус');
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (ticket: Ticket) => {
    if (!adminToken) {
      setActionError('Для удаления нужна авторизация администратора');
      return;
    }
    if (!window.confirm(`Удалить заявку «${ticket.title}»?`)) {
      return;
    }

    setLoadingId(ticket.id);
    setActionError(null);
    try {
      await deleteTicket(ticket.id, adminToken);
      setRemovingId(ticket.id);
      window.setTimeout(() => {
        onTicketDeleted(ticket.id);
        setRemovingId(null);
        setLoadingId(null);
      }, ROW_REMOVE_MS);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Не удалось удалить заявку');
      setLoadingId(null);
    }
  };

  if (tickets.length === 0) {
    return (
      <div className="card empty-state">
        <p>Заявок не найдено</p>
      </div>
    );
  }

  return (
    <div className="card table-wrapper">
      {refreshing && (
        <div className="table-overlay">
          <LoadingSpinner size="md" label="Обновление..." />
        </div>
      )}

      {actionError && <p className="error-text">{actionError}</p>}

      <table className="tickets-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Заголовок</th>
            <th>Описание</th>
            <th>Статус</th>
            <th>Приоритет</th>
            <th>Создана</th>
            <th>Обновлена</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => {
            const isDone = ticket.status === 'done';
            const isLoading = loadingId === ticket.id;
            const isRemoving = removingId === ticket.id;
            const rowClass = [
              newTicketId === ticket.id ? 'row-enter' : '',
              isLoading ? 'row-loading' : '',
              isRemoving ? 'row-removing' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <tr key={ticket.id} className={rowClass || undefined}>
                <td>{ticket.id}</td>
                <td>{ticket.title}</td>
                <td className="description-cell">{ticket.description || '—'}</td>
                <td>{STATUS_LABELS[ticket.status]}</td>
                <td>{PRIORITY_LABELS[ticket.priority]}</td>
                <td>{formatDate(ticket.created_at)}</td>
                <td>{formatDate(ticket.updated_at)}</td>
                <td className="actions-cell">
                  <select
                    value={ticket.status}
                    disabled={isDone || isLoading || isRemoving}
                    onChange={(e) =>
                      handleStatusChange(ticket, e.target.value as TicketStatus)
                    }
                  >
                    {STATUS_OPTIONS.map((value) => (
                      <option key={value} value={value}>
                        {STATUS_LABELS[value]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={isDone || !adminToken || isLoading || isRemoving}
                    title={
                      !adminToken
                        ? 'Только для администратора'
                        : isDone
                          ? 'Нельзя удалить выполненную заявку'
                          : 'Удалить'
                    }
                    onClick={() => handleDelete(ticket)}
                  >
                    {isLoading && !isRemoving ? (
                      <>
                        <LoadingSpinner size="sm" />
                        Удаление...
                      </>
                    ) : (
                      'Удалить'
                    )}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
