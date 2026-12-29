param(
    [Parameter(Mandatory=$true)]
    [string]$ProjectId,
    [string]$Region = "northamerica-northeast1",
    [string]$ServiceName = "venture-os"
)

Write-Host "Deploying $ServiceName to Google Cloud Run (Project: $ProjectId, Region: $Region)..."
gcloud config set project $ProjectId
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
gcloud run deploy $ServiceName `
    --source . `
    --region $Region `
    --platform managed `
    --allow-unauthenticated `
    --port 8080
