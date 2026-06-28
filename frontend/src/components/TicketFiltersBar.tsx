import type { TicketFilters } from '../types/ticket';
import { PRIORITY_LABELS, PRIORITY_OPTIONS, STATUS_LABELS, STATUS_OPTIONS } from '../types/ticket';

interface TicketFiltersBarProps {
  filters: TicketFilters;
  onChange: (filters: TicketFilters) => void;
}

export function TicketFiltersBar({ filters, onChange }: TicketFiltersBarProps) {
  const update = (patch: Partial<TicketFilters>) => {
    onChange({ ...filters, ...patch, page: patch.page ?? 1 });
  };

  return (
    <div className="filters card">
      <h2>Фильтры и поиск</h2>
      <div className="filters-grid">
        <label>
          Поиск
          <input
            type="search"
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            placeholder="По заголовку или описанию"
          />
        </label>
        <label>
          Статус
          <select
            value={filters.status}
            onChange={(e) => update({ status: e.target.value as TicketFilters['status'] })}
          >
            <option value="">Все</option>
            {STATUS_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Приоритет
          <select
            value={filters.priority}
            onChange={(e) => update({ priority: e.target.value as TicketFilters['priority'] })}
          >
            <option value="">Все</option>
            {PRIORITY_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Сортировка
          <select
            value={filters.sort_by}
            onChange={(e) => update({ sort_by: e.target.value as TicketFilters['sort_by'] })}
          >
            <option value="created_at">По дате создания</option>
            <option value="priority">По приоритету</option>
          </select>
        </label>
        <label>
          Порядок
          <select
            value={filters.sort_order}
            onChange={(e) => update({ sort_order: e.target.value as TicketFilters['sort_order'] })}
          >
            <option value="desc">По убыванию</option>
            <option value="asc">По возрастанию</option>
          </select>
        </label>
        <label>
          На странице
          <select
            value={filters.page_size}
            onChange={(e) => update({ page_size: Number(e.target.value) })}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </label>
      </div>
    </div>
  );
}
