# ------------------------------------------------------------
# Deploy TaskFlow full‑stack app to Google Cloud Run (Windows)
# ------------------------------------------------------------

# Prerequisites:
#   • Docker Desktop running
#   • gcloud SDK authenticated (gcloud auth login)
#   • Artifact Registry repo 'taskflow-repo' already created
# ------------------------------------------------------------

# ---- Configuration (edit if needed) ----
$project = "taskflow-497711"
$region  = "us-central1"
$repo    = "taskflow-repo"
$registry = "us-central1-docker.pkg.dev/$project/$repo"

# ---- Build & push backend image ----
Write-Host "`n=== Building backend Docker image ==="
Push-Location "C:\Users\Admin\Desktop\TaskFlow\backend"
docker build -t backend .                     # build
docker tag backend "$registry/backend:latest" # tag for Artifact Registry
docker push "$registry/backend:latest"       # push
Pop-Location

# ---- Build & push frontend image (Vite) ----
Write-Host "`n=== Building frontend Docker image ==="
Push-Location "C:\Users\Admin\Desktop\TaskFlow\frontend"
npm install
npm run build                                 # creates ./dist
docker build -t frontend .                    # Dockerfile expects /dist
docker tag frontend "$registry/frontend:latest"
docker push "$registry/frontend:latest"
Pop-Location

# ---- Deploy backend to Cloud Run ----
Write-Host "`n=== Deploying backend to Cloud Run ==="
gcloud run deploy backend-service `
    --image "$registry/backend:latest" `
    --platform managed `
    --region $region `
    --allow-unauthenticated `
    --project $project

# ---- Deploy frontend to Cloud Run ----
Write-Host "`n=== Deploying frontend to Cloud Run ==="
gcloud run deploy frontend-service `
    --image "$registry/frontend:latest" `
    --platform managed `
    --region $region `
    --allow-unauthenticated `
    --project $project

Write-Host "`n=== Deployment complete ==="
Write-Host "Visit the URLs that Cloud Run prints above."
