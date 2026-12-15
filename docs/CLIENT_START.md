# День 7. Запуск клиента ITBook

Первый этап ПМ.08 — запустить клиент Vite + React рядом с сервером и базой, проверить вход и разобрать маршруты. Серверное API используется из предыдущего этапа.

## Запуск в Docker

Из корня проекта в PowerShell:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose --profile frontend up -d --build
docker compose --profile frontend ps
curl.exe -fsS http://localhost:5173/api/health
```

Откройте http://localhost:5173, войдите как `user@ithub.local` с паролем `user123`. Должен открыться каталог. Выберите аудиторию, откройте сетку и перейдите в «Мои брони». Ответ проверки готовности через Vite — `{"status":"ok"}`.

Клиент опубликован на порту 5173. Из контейнера Vite проксирует запросы к `server:3000` по внутренней сети Compose. При запуске Vite на хосте используется опубликованный сервером порт 3001. Для другого адреса задайте `ITBOOK_API_TARGET`.

```powershell
docker compose --profile frontend logs --tail 100 client server db
docker compose --profile frontend stop
```

После изменения исходников клиента повторите сборку через `docker compose --profile frontend up -d --build`.

## Экранная карта

| Путь | Назначение |
| --- | --- |
| `/login` | Вход в систему |
| `/` | Каталог аудиторий |
| `/rooms/:id` | Сетка слотов выбранной аудитории |
| `/my` | Брони пользователя |
| `/admin/rooms` | Управление аудиториями |
| `/admin/bookings` | Общий список броней |

Маршруты собраны в `client/src/App.jsx`. Состояние входа хранится в Zustand (`src/store/auth.js`). Запросы к серверу проходят через `src/api/client.js`. Отправная точка для дизайна — сценарий «каталог → выбор аудитории → сетка → мои брони». В следующем этапе стоит определить оформление карточек, состояния свободных и занятых слотов и представление этих экранов на узком экране.
