# PostgreSQL Backend Setup Instructions

## Prerequisites
- PostgreSQL installed on your system
- Node.js and npm installed

## Database Setup

### 1. Install PostgreSQL
Download and install PostgreSQL from: https://www.postgresql.org/download/

### 2. Create Database
Open PostgreSQL command line (psql) or pgAdmin and run:

```sql
CREATE DATABASE edutalks;
```

### 3. Update Environment Variables
Edit `backend/.env` file with your PostgreSQL credentials:

```env
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/edutalks
```

Replace:
- `your_username` with your PostgreSQL username (default: `postgres`)
- `your_password` with your PostgreSQL password

## Running the Backend

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Start the Server
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The server will:
- Connect to PostgreSQL
- Create the `registrations` table automatically
- Start listening on http://localhost:5000

## API Endpoints

### POST /api/registrations
Create a new registration
```json
{
  "name": "John Doe",
  "phone": "1234567890",
  "email": "john@example.com",
  "grade": "6-10",
  "state": "Maharashtra",
  "sessionMode": "offline"
}
```

### GET /api/registrations
Get all registrations (with pagination)
- Query params: `limit` (default: 50), `offset` (default: 0)

### GET /api/registrations/:id
Get a specific registration by ID

### GET /api/registrations/mode/:sessionMode
Get registrations by session mode (online/offline)

### GET /api/health
Health check endpoint

## Database Schema

```sql
CREATE TABLE registrations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    grade VARCHAR(50) NOT NULL,
    state VARCHAR(100),
    session_mode VARCHAR(20) DEFAULT 'offline',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Troubleshooting

### Connection Error
If you see "Failed to connect to PostgreSQL":
1. Verify PostgreSQL is running
2. Check DATABASE_URL in .env file
3. Ensure database `edutalks` exists

### Port Already in Use
If port 5000 is busy, change PORT in .env file

### Email Not Sending
Update EMAIL_USER and EMAIL_PASS in .env with valid Gmail credentials
