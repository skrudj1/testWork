import { useRef, useState } from 'react';
import { createTicket } from '../api/client';
import { AutoResizeTextarea } from './AutoResizeTextarea';
import { PRIORITY_LABELS, PRIORITY_OPTIONS, type Ticket, type TicketPriority } from '../types/ticket';

interface CreateTicketFormProps {
  onCreated: (ticket: Ticket) => void;
}

const MIN_LOADING_MS = 350;

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function CreateTicketForm({ onCreated }: CreateTicketFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('normal');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    setError(null);
    setSuccess(null);

    const startedAt = Date.now();

    try {
      const ticket = await createTicket({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
      });

      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_LOADING_MS) {
        await wait(MIN_LOADING_MS - elapsed);
      }

      setTitle('');
      setDescription('');
      setPriority('normal');
      setSuccess('Заявка создана');
      onCreated(ticket);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать заявку');
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <form className={`create-form card${loading ? ' create-form--loading' : ''}`} onSubmit={handleSubmit}>
      <h2>Создать заявку</h2>
      <label>
        Заголовок *
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          minLength={3}
          maxLength={120}
          required
          placeholder="От 3 до 120 символов"
        />
      </label>
      <label>
        Описание
        <AutoResizeTextarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={1000}
          placeholder="До 1000 символов"
        />
      </label>
      <label>
        Приоритет
        <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)}>
          {PRIORITY_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {PRIORITY_LABELS[value]}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className={`submit-btn${loading ? ' submit-btn--loading' : ''}`} aria-busy={loading}>
        <span className="submit-btn__spinner" aria-hidden={!loading}>
          <span className="spinner spinner--inline" />
        </span>
        <span className="submit-btn__label">Создать</span>
      </button>
      <div className="form-feedback" aria-live="polite">
        {error && <p className="form-feedback__message form-feedback__message--error">{error}</p>}
        {success && !error && (
          <p className="form-feedback__message form-feedback__message--success">{success}</p>
        )}
      </div>
    </form>
  );
}
