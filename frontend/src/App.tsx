import { useCallback, useEffect, useState } from 'react';
import { fetchTickets } from './api/client';
import type { Ticket, TicketFilters, TicketListResponse } from './types/ticket';
import { LoadingSpinner } from './components/LoadingSpinner';
import { TableSkeleton } from './components/TableSkeleton';
import { AdminLogin, useAdminToken } from './components/AdminLogin';
import { CreateTicketForm } from './components/CreateTicketForm';
import { TicketFiltersBar } from './components/TicketFiltersBar';
import { TicketTable } from './components/TicketTable';

const DEFAULT_FILTERS: TicketFilters = {
  search: '',
  status: '',
  priority: '',
  sort_by: 'created_at',
  sort_order: 'desc',
  page: 1,
  page_size: 10,
};

function App() {
  const [filters, setFilters] = useState<TicketFilters>(DEFAULT_FILTERS);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [meta, setMeta] = useState<Omit<TicketListResponse, 'items'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useAdminToken();
  const [searchDebounce, setSearchDebounce] = useState(filters.search);
  const [newTicketId, setNewTicketId] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((prev) => (prev.search === searchDebounce ? prev : { ...prev, search: searchDebounce, page: 1 }));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchDebounce]);

  const loadTickets = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await fetchTickets(filters);
      setTickets(data.items);
      setMeta({
        total: data.total,
        page: data.page,
        page_size: data.page_size,
        total_pages: data.total_pages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить заявки');
      if (!options?.silent) {
        setTickets([]);
        setMeta(null);
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleFiltersChange = (next: TicketFilters) => {
    setSearchDebounce(next.search);
    setFilters(next);
  };

  const handleTicketUpdated = (updated: Ticket) => {
    setTickets((prev) => prev.map((ticket) => (ticket.id === updated.id ? updated : ticket)));
  };

  const handleTicketCreated = useCallback(
    (ticket: Ticket) => {
      const hasActiveFilters = Boolean(filters.status || filters.priority || filters.search.trim());
      const isDefaultListView =
        filters.page === 1 &&
        !hasActiveFilters &&
        filters.sort_by === 'created_at' &&
        filters.sort_order === 'desc';

      if (isDefaultListView) {
        setTickets((prev) => [ticket, ...prev.filter((item) => item.id !== ticket.id)].slice(0, filters.page_size));
        setMeta((prev) => {
          if (!prev) {
            return {
              total: 1,
              page: 1,
              page_size: filters.page_size,
              total_pages: 1,
            };
          }

          const total = prev.total + 1;
          return {
            ...prev,
            total,
            total_pages: Math.max(1, Math.ceil(total / prev.page_size)),
          };
        });
        setNewTicketId(ticket.id);
        window.setTimeout(() => setNewTicketId(null), 450);
        return;
      }

      void loadTickets({ silent: true });
    },
    [filters.page, filters.page_size, filters.priority, filters.search, filters.sort_by, filters.sort_order, filters.status, loadTickets],
  );
  const handleTicketDeleted = (ticketId: number) => {
    setTickets((prev) => prev.filter((ticket) => ticket.id !== ticketId));
    setMeta((prev) =>
      prev
        ? {
            ...prev,
            total: Math.max(0, prev.total - 1),
            total_pages: Math.max(1, Math.ceil(Math.max(0, prev.total - 1) / prev.page_size)),
          }
        : prev,
    );
    void loadTickets({ silent: true });
  };

  const initialLoading = loading && tickets.length === 0 && !error;
  const refreshing = loading && tickets.length > 0;

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Учёт внутренних заявок</h1>
          <p>FastAPI + React + SQLite</p>
        </div>
        <AdminLogin
          isLoggedIn={Boolean(adminToken)}
          onLogin={setAdminToken}
          onLogout={() => setAdminToken(null)}
        />
      </header>

      <main className="app-main">
        <section className="left-column">
          <CreateTicketForm onCreated={handleTicketCreated} />
        </section>

        <section className="right-column">
          <TicketFiltersBar
            filters={{ ...filters, search: searchDebounce }}
            onChange={handleFiltersChange}
          />

          {initialLoading && (
            <div className="status-banner">
              <LoadingSpinner size="sm" label="Загрузка заявок..." />
            </div>
          )}
          {initialLoading && <TableSkeleton />}

          {error && !initialLoading && <p className="error-text">{error}</p>}

          {!initialLoading && !error && (
            <div className={`content-panel${refreshing ? ' content-panel--refreshing' : ''}`}>
              <TicketTable
                tickets={tickets}
                adminToken={adminToken}
                refreshing={refreshing}
                newTicketId={newTicketId}
                onTicketUpdated={handleTicketUpdated}
                onTicketDeleted={handleTicketDeleted}
              />

              {meta && meta.total_pages > 0 && (
                <div className="pagination card fade-in-up">
                  <button
                    type="button"
                    disabled={filters.page <= 1}
                    onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
                  >
                    Назад
                  </button>
                  <span>
                    Страница {meta.page} из {meta.total_pages} (всего {meta.total})
                  </span>
                  <button
                    type="button"
                    disabled={filters.page >= meta.total_pages}
                    onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
                  >
                    Вперёд
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
