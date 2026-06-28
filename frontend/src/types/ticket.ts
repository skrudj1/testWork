export type TicketStatus = 'new' | 'in_progress' | 'done';
export type TicketPriority = 'low' | 'normal' | 'high';
export type SortField = 'created_at' | 'priority';
export type SortOrder = 'asc' | 'desc';

export interface Ticket {
  id: number;
  title: string;
  description: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  created_at: string;
  updated_at: string;
}

export interface TicketListResponse {
  items: Ticket[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface TicketCreatePayload {
  title: string;
  description?: string;
  priority: TicketPriority;
}

export interface TicketFilters {
  search: string;
  status: TicketStatus | '';
  priority: TicketPriority | '';
  sort_by: SortField;
  sort_order: SortOrder;
  page: number;
  page_size: number;
}

export const STATUS_LABELS: Record<TicketStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  done: 'Выполнена',
};

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: 'Низкий',
  normal: 'Обычный',
  high: 'Высокий',
};

export const STATUS_OPTIONS: TicketStatus[] = ['new', 'in_progress', 'done'];
export const PRIORITY_OPTIONS: TicketPriority[] = ['low', 'normal', 'high'];
