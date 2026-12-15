# ITBook - клиент (неделя 2, ПМ.08)

Vite + React + Zustand + react-router. Скелет НАМЕРЕННО без стилей:
дизайн-концепция, CSS и графика - твоя работа недели 2.

## Запуск в Docker

Из корня проекта выполните `docker compose --profile frontend up -d --build`.
Инструкция первого дня ПМ.08 — [CLIENT_START.md](../docs/CLIENT_START.md).

## Запуск Vite на хосте
Сервер должен быть поднят (`docker compose up -d` в корне репозитория).
npm ci
npm run dev          # http://localhost:5173, /api и /uploads проксируются на :3001

## Структура
- src/api/client.js - обёртка fetch, ошибки сервера -> ApiError
- src/store/auth.js - Zustand-стор сессии (token/user, login/logout, localStorage)
- src/components/RequireAuth.jsx - готов: нет токена -> /login
- src/components/RequireRole.jsx - ЗАГЛУШКА, твоя задача (нед 2, день 5)
- src/components/Layout.jsx - шапка + сайдбар; скрытие админ-пунктов - день 5
- src/pages/* - страницы с сырой семантической разметкой

## Карта задач недели 2 (grep -rn "TODO(нед 2" src)
- дни 3-4: всё стилевое оформление (CSS), состояния сетки слотов
- день 5: RequireRole, скрытие админ-пунктов, поиск/фильтры на странице комнат, сценарии

На неделе 1 клиент не трогаем. Если открыть его во время недели 1 -
бронирование вернёт 501, пока не реализован bookings/service.js: это твой
прогресс по серверу, видимый в браузере.