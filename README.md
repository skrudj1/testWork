# Tickets App — учёт внутренних заявок

Fullstack-приложение для учёта внутренних заявок.

## Стек

- **Backend:** Python, FastAPI, SQLAlchemy, SQLite
- **Frontend:** React, TypeScript, Vite

## Запуск

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API: http://127.0.0.1:8000  
Документация: http://127.0.0.1:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Приложение: http://localhost:5173

## Функциональность

- Создание, просмотр, фильтрация, поиск, сортировка и пагинация заявок
- Изменение статуса (`new`, `in_progress`, `done`)
- Удаление заявок — только администратором
- Админ: логин `admin`, пароль `admin`

## Бизнес-правила

- Заявки в статусе `done` нельзя редактировать или удалять
- Нельзя перевести заявку из `done` в другой статус
- Поиск, фильтрация, сортировка и пагинация выполняются на backend

## API

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/api/auth/login` | Вход администратора |
| GET | `/api/tickets` | Список заявок (query: status, priority, search, sort_by, sort_order, page, page_size) |
| POST | `/api/tickets` | Создание заявки |
| PATCH | `/api/tickets/{id}/status` | Изменение статуса |
| DELETE | `/api/tickets/{id}` | Удаление (требуется Bearer token) |
