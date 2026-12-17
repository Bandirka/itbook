# ITBook · клиент ПМ.08

Клиент на Vite, React, React Router и Zustand. Он показывает каталог и слоты аудиторий, личные брони и административные страницы.

## Запуск в Docker

Из корня проекта в PowerShell:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose --profile frontend up -d --build
curl.exe -fsS http://localhost:5173/api/health
```

Откройте http://localhost:5173. Для учебного запуска доступны `user@ithub.local` / `user123` и `admin@ithub.local` / `admin123`.

Чтобы запустить проверку в Git Bash или Linux после запуска контейнеров, выполните `bash scripts/check-client.sh` из корня проекта.

## Запуск Vite на хосте

Запустите сервер и PostgreSQL из корня через `docker compose up -d`. Затем выполните `npm ci` и `npm run dev` в папке `client`. Vite проксирует `/api` и `/uploads` на порт 3001. Другой адрес задаётся в `ITBOOK_API_TARGET`.

## Работа с клиентом

- `src/App.jsx` связывает страницы с маршрутами и ограничивает административные разделы.
- `src/store/auth.js` хранит сессию в Zustand и localStorage.
- `src/api/client.js` отправляет запросы и обрабатывает ошибки сервера.
- `src/index.css` содержит оформление и адаптацию экранов.

[Дизайн-концепция](../docs/CLIENT_DESIGN.md) · [Инструкция первого запуска](../docs/CLIENT_START.md) · [Итоги проверки](../docs/CLIENT_TESTING.md)
