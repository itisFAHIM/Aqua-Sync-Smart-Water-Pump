<div align="center">

# AquaSync

### Smart water-pump monitoring platform

AquaSync brings a product experience, device ownership, and pump telemetry together in one platform. The web app is built with Next.js, the backend provides an Express API and Socket.IO, and a Node.js simulator currently generates sample telemetry for active devices stored in Supabase.

[Features](#features) · [Architecture](#system-architecture) · [Telemetry](#telemetry-and-graphs) · [Quick start](#quick-start) · [Project layout](#project-structure)

</div>

> **Project status:** AquaSync is under active development. The backend currently exposes a health endpoint and runs a simulated telemetry loop. The documented purchase, activation, and device APIs are part of the planned API contract; they should not be assumed to be implemented backend routes. The Flutter `mobile/` directory is reserved and currently empty. Telemetry described below is simulated, not a connection to physical pump hardware.

## Contents

- [Features](#features)
- [System architecture](#system-architecture)
- [Telemetry and graphs](#telemetry-and-graphs)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Database setup and schema alignment](#database-setup-and-schema-alignment)
- [Development commands](#development-commands)
- [API and real-time interface](#api-and-real-time-interface)
- [Security notes](#security-notes)
- [Roadmap](#roadmap)
- [Contributing](#contributing)

## Features

- **Product storefront:** product, comparison, technology, checkout, and support areas in the Next.js web app.
- **Device digital-twin model:** a device record is intended to connect a pump identity to its product and owner.
- **Owner portal:** a web portal area intended for monitoring owned devices.
- **Telemetry simulation:** the server periodically simulates water level, motor status, electrical readings, and a health score for active, owner-linked devices.
- **Live updates:** the simulator emits telemetry over Socket.IO as `telemetry:update` after a successful database insert.
- **Supabase integration:** Supabase provides the database and is used by the web and server packages.
- **Operational endpoint:** the backend health endpoint reports service status, uptime, and a timestamp.

## System architecture

The diagram shows the current development architecture and the intended product journey. The simulator is the current telemetry source; physical-device ingestion and the mobile app are future work.

```mermaid
flowchart LR
    visitor[Customer / device owner] --> web[Next.js web app]
    web -->|Auth and data access| sb[(Supabase Auth and PostgreSQL)]
    web <-->|Socket.IO connection| api[Node.js / Express server]
    api --> health[REST health endpoint]
    api --> sim[Telemetry simulator]
    sim -->|Read active, owned devices| sb
    sim -->|Write telemetry and motor events| sb
    sim -->|telemetry:update| api
    sb -->|Persist device and telemetry data| portal[Owner monitoring experience]
    physical[Physical pump hardware - future] -. future telemetry source .-> api
    mobile[Flutter app - reserved] -. future client .-> api
```

### Device and telemetry lifecycle

```mermaid
sequenceDiagram
    participant Owner
    participant Web as Next.js web app
    participant DB as Supabase
    participant Sim as Simulator
    participant Socket as Socket.IO
    Owner->>Web: Sign in and open device portal
    Web->>DB: Read authorized device data
    Sim->>DB: Find active devices with an owner
    loop Every 5 seconds
        Sim->>Sim: Update simulated pump state
        Sim->>DB: Insert telemetry sample
        Sim->>DB: Insert motor event if status changed
        Sim->>Socket: Emit telemetry:update
        Socket-->>Web: Deliver real-time sample
    end
```

**Important:** this illustrates the data path implemented by the simulator and Socket.IO server. Client-side authorization, realtime subscription behavior, and purchase/activation workflows should be verified against the current app before treating them as production-ready. Never rely on a diagram as a substitute for server-side authorization or Supabase Row Level Security (RLS).

## Telemetry and graphs

The simulator is configured to tick every **5 seconds** for each active device that has an owner. It varies several measurements to provide sample data for development and dashboard visualization.

| Metric | Simulator behavior | Unit / example |
| --- | --- | --- |
| Water level | Starts at 57%; falls while the motor is off and rises while on; simulated thresholds are 20% and 95% | Percent (%) |
| Motor status | `ON` or `OFF`; an event is recorded when the state changes | State |
| Voltage | Generated around 220–223 | Volts (V) |
| Current | Zero while off; simulated around 4–6 while on | Amperes (A) |
| Power | Zero while off; simulated around 0.8–1.5 while on | Kilowatts (kW) |
| Energy | Simulated per tick | Kilowatt-hours (kWh) |
| Health score | Simulated score, generally 88–100 while running and 100 while stopped | Score (0–100) |
| Mode and error | Mode is currently `AUTO`; error code is currently `null` | State / code |

The following charts are **illustrative only**. They demonstrate useful dashboard views; values are not live project measurements and are not guarantees of pump performance.

```mermaid
xychart-beta
    title "Illustrative water-level trend (simulated)"
    x-axis [0s, 5s, 10s, 15s, 20s, 25s, 30s]
    y-axis "Water level (%)" 0 --> 100
    line [57, 56, 55, 54, 53, 52, 51]
```

```mermaid
xychart-beta
    title "Illustrative motor power (simulated)"
    x-axis [0s, 5s, 10s, 15s, 20s, 25s, 30s]
    y-axis "Power (kW)" 0 --> 2
    bar [0, 0, 0, 0, 0, 0, 0]
```

The graphs above use an example interval in which the motor remains off. The simulator switches it on at its low-water threshold, so a full-cycle chart can include both zero and non-zero power. The web package includes Recharts for building interactive charts from actual telemetry query results.

### Retention and event behavior

- The simulator checks for eligible devices on each tick and drops in-memory state when devices are no longer active or owner-linked.
- It attempts to keep the newest **500 telemetry rows per device**, running cleanup after every **20 successful ticks**.
- A motor event is attempted when the motor changes state. The simulator labels the change as triggered by a low- or high-water threshold.
- Database write errors are logged by the simulator; a failed telemetry insert prevents that tick's realtime update from being emitted.

These policies are development-simulator behavior, not a production data-retention, alerting, or reliability guarantee.

## Technology stack

| Area | Technologies |
| --- | --- |
| Web | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Recharts |
| Server | Node.js, Express 5, Socket.IO 4 (CommonJS) |
| Data and authentication | Supabase JS client, Supabase Auth, PostgreSQL |
| Mobile | Flutter planned; `mobile/` is currently empty |

## Project structure

```text
.
├── web/                  # Next.js App Router frontend
│   ├── app/              # Pages and route handlers
│   ├── components/       # Shared UI
│   ├── lib/              # Supabase helpers and shared utilities
│   └── public/           # Static assets
├── server/               # Express API, Socket.IO, and simulator
│   └── src/
│       ├── config/        # Supabase configuration
│       ├── routes/        # Express routes (including health)
│       ├── simulator/     # Simulated device telemetry engine
│       ├── socket/        # Socket.IO setup
│       ├── app.js         # Express app
│       └── server.js      # HTTP server entry point
├── docs/                 # API, architecture, database, proposal, and UI docs
├── mobile/               # Reserved for the future Flutter app
├── database-schema.sql   # Database schema draft / starting point
└── project-plan.md        # Project plan
```

## Quick start

### Prerequisites

- Node.js and npm (use a current Node.js LTS release).
- A Supabase project with the required database tables and policies.
- Two terminals: one for the backend and one for the frontend.

### 1. Configure Supabase

Create a Supabase project and configure the required environment variables for both packages. Review [Database setup and schema alignment](#database-setup-and-schema-alignment) before running the simulator: the checked-in SQL is not currently aligned with all of the simulator's database fields.

### 2. Start the backend

```bash
cd server
npm install
cp .env.example .env
```

Set the values in `server/.env`, then start the server:

```bash
npm run dev
```

The server defaults to `http://localhost:5000`. Check `http://localhost:5000/api/health` for service status. On startup, the server also starts the telemetry simulator. It will log that there are no eligible devices until Supabase contains active devices with owners.

### 3. Start the web app

In a second terminal:

```bash
cd web
npm install
```

Create `web/.env.local` with the public Supabase URL and anon key (see [Environment variables](#environment-variables)), then run:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

### `server/.env`

Use `server/.env.example` as the template.

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Express/Socket.IO port; defaults to `5000` |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | Supabase anon/public key used by the server client |

### `web/.env.local`

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL exposed to the browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key exposed to the browser |

Only use public/anon Supabase keys in client-side configuration, with appropriate RLS policies enabled. Never put a Supabase service-role key or other secret in a `NEXT_PUBLIC_*` variable. Do not commit `.env` or `.env.local` files.

## Database setup and schema alignment

The repository includes [`database-schema.sql`](database-schema.sql) as a starting schema for profiles, products, orders, devices, activations, telemetry, events, alerts, maintenance requests, and notifications. Review it carefully and apply it through the Supabase SQL Editor only after validating it against the current code and your project's security requirements.

> **Schema mismatch to resolve before simulator use:** the current schema defines telemetry columns such as `water_level_percent`, `voltage`, `power_kw`, and `timestamp`, while `server/src/simulator/engine.js` inserts `device_id`, `water_level_percent`, `voltage_v`, `current_a`, `power_kw`, `energy_kwh`, `motor_status`, `mode`, `health_score`, and `error_code`. The simulator's motor-event insert also uses `device_id`, `old_status`, `new_status`, and `reason`, which do not match the `motor_events` definition in the checked-in SQL. Reconcile the migrations and code so the actual Supabase schema supports the fields the simulator reads and writes before expecting successful samples.

Also confirm that:

- The simulator can read `devices` fields `id`, `device_uuid`, `activation_status`, `owner_id`, `installation_location`, and `created_at`.
- Active devices use `activation_status = 'ACTIVE'` and have a non-null `owner_id` to be simulated.
- Appropriate indexes, retention policies, and RLS policies are designed for your deployment. Do not treat the sample schema as a security-hardened production migration.

## Development commands

Run commands from the package directory indicated.

| Command | Description |
| --- | --- |
| `cd web && npm run dev` | Start the frontend development server |
| `cd web && npm run build` | Create a production frontend build |
| `cd web && npm run start` | Serve the built frontend |
| `cd web && npm run lint` | Run ESLint |
| `cd server && npm run dev` | Start the backend with nodemon |
| `cd server && npm start` | Start the backend with Node.js |

There is no automated test suite configured at this time. Validate changes with lint/build, backend startup checks, and manual checks of the affected flows.

## API and real-time interface

### Implemented backend endpoint

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Returns service name, success status, process uptime, and current timestamp |
| `GET` | `/` | Returns a basic backend-running status message |

The docs also list `POST /auth/register`, `POST /orders/simulate-purchase`, `POST /devices/activate`, `GET /devices/:uuid/telemetry/latest`, and `POST /admin/trigger-fault` as an API contract, but those routes are not mounted by the current Express app. Treat them as planned until implementation and authentication are confirmed.

### Socket.IO telemetry

The simulator emits the event `telemetry:update` after a successful telemetry insert. The payload includes `device_uuid` plus the telemetry fields written for that sample. The current server accepts Socket.IO connections, but production client authorization and device-scoped access controls must be implemented and verified before exposing sensitive device data.

## Security notes

- Keep environment files out of version control; provide secrets through your deployment platform's secret manager.
- Enforce Supabase RLS and ownership checks for every user-facing read or write. A client-side filter alone is not authorization.
- Do not expose service-role keys, activation codes, or privileged credentials in browser bundles, logs, screenshots, or README examples.
- Restrict CORS and Socket.IO origins to trusted domains before deployment; the current Socket.IO server configuration allows any origin.
- Add authentication, rate limiting, input validation, and authorization to any new API routes, especially administrative and device activation endpoints.
- Simulated telemetry is not suitable for safety-critical control or operating real pump hardware.

## Roadmap

- Align and version database migrations with the simulator's read/write model.
- Implement and secure the documented purchase, activation, and device telemetry endpoints.
- Complete owner authorization and device-scoped realtime subscriptions.
- Add real hardware ingestion, alert workflows, and production monitoring.
- Build the planned Flutter mobile client.
- Add automated tests for simulator behavior, API authorization, and telemetry presentation.

## Contributing

1. Check the existing project docs and repository guidance before changing a package.
2. Keep changes scoped to `web/`, `server/`, `docs/`, or `mobile/` as appropriate.
3. Run relevant lint/build commands and describe manual validation in your pull request.
4. Include screenshots for user-interface changes and link related issues when available.
5. Never include secrets, real activation codes, or personal telemetry data in commits or examples.

For more detail, see [`docs/architecture/system-architecture.md`](docs/architecture/system-architecture.md), [`docs/api/endpoint-list.md`](docs/api/endpoint-list.md), and [`project-plan.md`](project-plan.md).
