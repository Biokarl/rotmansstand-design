# Rotmans Stand — Withdraw

Страница вывода средств (USDT) с интеграцией API.

## Запуск

```bash
npm install
npm run dev
```

Приложение доступно по адресу [http://localhost:3000](http://localhost:3000). Страница вывода: [http://localhost:3000/withdraw](http://localhost:3000/withdraw).

## Тесты

```bash
npm run test        # Unit-тесты (Vitest)
npm run test:e2e    # E2E-тесты (Playwright)
```

## API

Используются эндпоинты:

- `POST /v1/withdrawals` — создание заявки на вывод
- `GET /v1/withdrawals/{id}` — получение заявки по ID

По умолчанию используется встроенный mock API (Next.js API routes). Для работы с внешним API задайте переменную окружения:

```
NEXT_PUBLIC_API_URL=https://your-api.example.com
```

## Ключевые решения

### Архитектура

- **Next.js 14 App Router** + TypeScript
- **Zustand** — состояние формы и результат (idle/loading/success/error)
- **API client** — fetch с retry при сетевых ошибках (до 3 попыток, экспоненциальная задержка)

### Idempotency

- Каждый POST-запрос отправляется с заголовком `Idempotency-Key` (UUID)
- При 409 возвращается понятное сообщение: «Заявка с таким idempotency_key уже существует»

### Устойчивость UI

- Защита от двойного submit: флаг `isSubmitting` и проверка `status !== 'loading'`
- Состояния: idle → loading → success/error
- Retry при сетевых ошибках без потери введённых данных (formData не сбрасывается)

### Optional

- **Восстановление заявки после reload** — последняя успешная заявка сохраняется в sessionStorage на 5 минут
- **Мемоизация** — `React.memo` для WithdrawResult, `useCallback` для обработчиков, селекторы Zustand
- **E2E-тест** — Playwright, полный flow submit

### Безопасность

- Без `dangerouslySetInnerHTML` и небезопасного рендера HTML
- Access token не хранится в localStorage

### Auth (прод-подход)

Текущая реализация — mock без полноценной аутентификации. В продакшене рекомендуется:

1. **httpOnly cookies** — access token в cookie с флагом `httpOnly`, недоступен из JavaScript
2. **Refresh token** — короткоживущий access token + refresh token для обновления
3. **OAuth 2.0 / OIDC** — делегирование аутентификации провайдеру (Auth0, Keycloak и т.п.)
4. **Server-side session** — сессия на сервере, в cookie только session ID

Токен передаётся в заголовке `Authorization: Bearer <token>` при каждом запросе. Получение токена — через отдельный auth flow (login, OAuth callback и т.д.).

## Структура проекта

```
app/
  withdraw/page.tsx     # Страница вывода
  api/v1/withdrawals/   # Mock API
components/withdraw/
  WithdrawForm.tsx      # Форма
  WithdrawResult.tsx    # Результат после успеха
lib/api/
  client.ts             # API client с retry
  withdrawals.ts        # createWithdrawal
stores/
  withdrawStore.ts      # Zustand store
```
