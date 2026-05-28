#!/usr/bin/env pwsh
# Deploy TaskFlow full‑stack app to Google Cloud Run
# Prerequisites: Docker, gcloud SDK (authenticated), Artifact Registry repo 'taskflow-repo' created.

# Variables – adjust as needed
$project = "taskflow-497711"
$region = "us-central1"
$repo = "taskflow-repo"
$registry = "us-central1-docker.pkg.dev/$project/$repo"

# ---------- Backend ----------
Write-Host "Building backend Docker image..."
Push-Location "C:/Users/Admin/Desktop/TaskFlow/backend"
# Build image
docker build -t backend .
# Tag for Artifact Registry
docker tag backend "$registry/backend:latest"
# Push image
docker push "$registry/backend:latest"
Pop-Location

# ---------- Frontend ----------
Write-Host "Building frontend Docker image..."
Push-Location "C:/Users/Admin/Desktop/TaskFlow/frontend"
# Install dependencies & build static assets
npm install
npm run build
# Build Docker image (Dockerfile expects built files in /dist)
docker build -t frontend .
# Tag for Artifact Registry
docker tag frontend "$registry/frontend:latest"
# Push image
docker push "$registry/frontend:latest"
Pop-Location

# ---------- Deploy to Cloud Run ----------
Write-Host "Deploying backend to Cloud Run..."
gcloud run deploy backend-service \
    --image "$registry/backend:latest" \
    --platform managed \
    --region $region \
    --allow-unauthenticated \
    --project $project

Write-Host "Deploying frontend to Cloud Run..."
gcloud run deploy frontend-service \
    --image "$registry/frontend:latest" \
    --platform managed \
    --region $region \
    --allow-unauthenticated \
    --project $project

Write-Host "Deployment complete. Visit the URLs shown above."
