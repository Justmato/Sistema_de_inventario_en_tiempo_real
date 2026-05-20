# InventarioPro

Sistema avanzado de control de inventario en tiempo real para almacenes y negocios.

## Stack tecnológico

| Capa | Tecnología |
|------|------------|
| Backend | Node.js + NestJS |
| Frontend | React + Vite + TailwindCSS |
| Base de datos | PostgreSQL |
| Cache | Redis |
| Tiempo real | Socket.io |

## Funcionalidades

- Entradas, salidas, transferencias y ajustes de inventario
- Escaneo QR / código de barras con cámara
- Alertas automáticas de stock bajo y agotado
- Historial completo de movimientos con filtros avanzados
- Kardex automático por producto
- Multiusuario con roles (admin, gerente, operador, consulta)
- Auditoría de todos los cambios
- Control de lotes y fechas de vencimiento
- Múltiples almacenes
- Dashboard analítico en tiempo real
- Exportación PDF y Excel
- Autenticación JWT

## Requisitos

- Node.js 18+
- Docker y Docker Compose (para PostgreSQL y Redis)

## Inicio rápido

### 1. Infraestructura

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
npm install
npm run seed
npm run start:dev
```

API disponible en: http://localhost:3000/api  
Documentación Swagger: http://localhost:3000/api/docs

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App disponible en: http://localhost:5173

## Credenciales de demo

| Rol | Email | Contraseña |
|-----|-------|------------|
| Administrador | admin@inventariopro.com | Admin123! |
| Gerente | gerente@inventariopro.com | Gerente123! |
| Operador | operador@inventariopro.com | Operador123! |

## Estructura del proyecto

```
├── backend/          # API NestJS
│   └── src/
│       ├── auth/     # JWT y login
│       ├── products/ # Catálogo de productos
│       ├── warehouses/
│       ├── movements/ # Entradas/salidas/transferencias
│       ├── kardex/   # Kardex automático
│       ├── alerts/   # Alertas de stock
│       ├── lots/     # Control de lotes
│       ├── audit/    # Auditoría
│       ├── dashboard/
│       ├── export/   # PDF y Excel
│       └── realtime/ # WebSocket
├── frontend/         # App React
│   └── src/
│       ├── pages/
│       ├── components/
│       └── hooks/
└── docker-compose.yml
```

## Variables de entorno

Copia `backend/.env.example` a `backend/.env` y ajusta según tu entorno.

## Roles y permisos

- **admin**: Acceso total, gestión de usuarios y auditoría
- **manager**: Productos, almacenes, movimientos, reportes
- **operator**: Movimientos y escáner
- **viewer**: Solo consulta y exportación

## Licencia

Software de demostración — InventarioPro © 2026
