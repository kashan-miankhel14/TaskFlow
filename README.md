# TaskFlow – Team Task Manager

## Overview

**Live URLs**
- Frontend: https://frontend-service-736535881844.us-central1.run.app
- Backend: https://backend-service-736535881844.us-central1.run.app

TaskFlow is a full‑stack web application that lets users register, create teams, add members, and manage tasks within those teams. It is built with:

- **Backend**: Node.js, Express, Sequelize (PostgreSQL with SQLite fallback), PassportJS for authentication.
- **Frontend**: React, Vite, Tailwind CSS (modern glassmorphism UI).
- **Database**: PostgreSQL (production) / SQLite (development).

The project is organized as a monorepo with separate `backend/` and `frontend/` folders.

---

## Prerequisites

- **Node.js** (v20 or later) – includes `npm`.
- **Git** – to clone the repository.
- **Docker** (optional) – for running PostgreSQL locally.
- **Google Cloud SDK** (`gcloud`) – for deployment to GCP.

---

## Getting Started (Local Development)

1. **Clone the repository**
   ```bash
   git clone <repo‑url>
   cd TaskFlow
   ```

2. **Install dependencies** (both workspaces)
   ```bash
   npm install
   # Install backend dependencies
   cd backend && npm install && cd ..
   # Install frontend dependencies
   cd frontend && npm install && cd ..
   ```

3. **Configure the database**
   - Development uses SQLite automatically (`backend/config/db.js`).
   - To use PostgreSQL locally, set an environment variable:
     ```bash
     export DATABASE_URL=postgres://user:password@localhost:5432/taskflow
     ```
     Ensure the database exists:
     ```bash
     createdb taskflow
     ```

4. **Run the development servers** (concurrently)
   ```bash
   npm run dev
   ```
   - Backend API will be available at `http://localhost:5000/api`.
   - Frontend dev server runs on `http://localhost:5173`.

5. **Open the app**
   Visit `http://localhost:5173` in your browser. You can register a new account, create teams, and start managing tasks.

---

## Testing the API

A quick sanity check can be performed with `curl`:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"Secret123"}'
```
The response should include a success message and set an HTTP‑only session cookie.

---

## Deployment to Google Cloud Platform (App Engine)

### Prerequisites
- Google Cloud SDK (`gcloud`) installed and authenticated
- A Google Cloud project created
- Cloud SQL PostgreSQL instance created (see step 1 below)

### Step 1: Set up Cloud SQL PostgreSQL
1. Go to Google Cloud Console > SQL > Create Instance
2. Choose PostgreSQL
3. Configure instance:
   - Instance ID: `taskflow-instance`
   - Region: `us-central1` (or your preferred region)
   - Database version: PostgreSQL 14+
4. Set root password (save it securely)
5. Create a database named `taskflow`
6. Create a user for the application:
   ```sql
   CREATE USER taskflow_user WITH PASSWORD 'your-secure-password';
   GRANT ALL PRIVILEGES ON DATABASE taskflow TO taskflow_user;
   ```
7. Enable connections from App Engine (in Cloud SQL > Connections > Networking)
8. Note the **Instance Connection Name**: `project-id:region:instance-id`

### Step 2: Enable Required APIs
```bash
gcloud services enable appengine.googleapis.com \
  cloudbuild.googleapis.com \
  sqladmin.googleapis.com
```

### Step 3: Configure Environment Variables
Copy the example file and fill in your values:
```bash
cp backend/.env.production.example backend/.env.production
```

Edit `backend/.env.production` with:
```
DATABASE_URL=postgres://taskflow_user:your-password@/project-id:us-central1:taskflow-instance?sslmode=require
SESSION_SECRET=generate-a-strong-random-string-here
FRONTEND_URL=https://your-project-id.appspot.com
NODE_ENV=production
```

Generate a secure SESSION_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 4: Deploy with Cloud Build
```bash
# Set your project
gcloud config set project your-project-id

# Deploy (this will build frontend and deploy both to App Engine)
gcloud builds submit --config cloudbuild.yaml \
  --substitutions=_DATABASE_URL="postgres://taskflow_user:your-password@/project-id:us-central1:taskflow-instance?sslmode=require",_SESSION_SECRET="your-session-secret",_FRONTEND_URL="https://your-project-id.appspot.com"
```

### Step 5: Access the Deployed App
After deployment completes, visit: `https://your-project-id.appspot.com`

### Alternative: Manual Deployment (for testing)
```bash
# Build frontend
cd frontend
npm install
npm run build
cd ..

# Deploy to App Engine
gcloud app deploy
```

### Troubleshooting
- If Cloud SQL connection fails, check that App Engine is authorized to connect
- Ensure the database user has proper permissions
- Check App Engine logs: `gcloud app logs tail -s default`

---

## Project Structure
```
TaskFlow/
├─ backend/            # Express API
│  ├─ models/        # Sequelize models (User, Team, Member, Task)
│  ├─ routes/        # auth, teams, tasks
│  ├─ middleware/    # auth guard, request validation
│  ├─ config/        # DB config
│  └─ server.js
├─ frontend/          # React + Vite
│  ├─ src/           # Components, pages, context
│  ├─ public/        # index.html
│  └─ tailwind.config.js
├─ README.md          # *You are reading this file*
└─ package.json       # Root script to run both workspaces concurrently
```

---

## License

MIT License – feel free to fork, modify, and deploy.

---

## Contact

For questions or contributions, open an issue or submit a PR on the repository.
