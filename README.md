# GPU Rental Frontend MVP

Учебный frontend MVP для децентрализованного маркетплейса аренды GPU под ML-задачи. Приложение показывает демонстрационный flow: лендинг, подключение кошелька, marketplace, AI-рекомендер, создание job, локальная история jobs, детали/logs/result и mock-финализация.

## Stack

- React 18 + TypeScript + Vite
- TailwindCSS
- React Router
- TanStack Query
- wagmi + viem
- RainbowKit

## Run locally

```bash
npm install
npm run dev
```

По умолчанию frontend обращается к backend API на `http://localhost:8000`.

## Environment

Создайте `.env` по примеру `.env.example`.

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
```

## MVP limitations

- Booking и confirm completion используют mock blockchain adapter в `src/features/blockchain/blockchainService.ts`.
- AI-рекомендер работает локально на frontend и использует `GET /listings`; backend `POST /recommendations` запланирован позже.
- Artifact upload не реализует реальный IPFS: в MVP можно ввести handles вручную или выбрать файл, чтобы получить demo handle.
- Из-за отсутствия `GET /jobs` frontend хранит recent jobs в `localStorage`.
- `DELETE /jobs/{id}` используется как текущая операция финализации job.

## Future integration plan

- Заменить mock booking на viem/wagmi contract calls.
- Добавить contract ABI и события escrow/booking/finalization.
- Подключить реальный artifact upload в IPFS.
- Заменить локальный recommender на backend `POST /recommendations`.
- Расширить provider dashboard: активные аренды, доходы, reputation, stake.
