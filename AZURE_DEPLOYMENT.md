# Azure Deployment Guide

This project does not provision Azure resources automatically. Deployment is manual
and requires explicit GitHub environment approval.

## Required Azure Resources

- Azure App Service on Linux
- Azure Database for PostgreSQL Flexible Server
- Azure Storage Account with private blob container
- Azure Key Vault
- Azure Application Insights
- Azure Static Web Apps
- Microsoft Entra External ID or another standards-based identity provider

## Prerequisites

1. Create an Azure resource group.
2. Create a Microsoft Entra workload identity federation for GitHub Actions.
3. Grant the workflow identity permissions to deploy resources.
4. Create the GitHub `production` environment.
5. Create the secrets listed below.

## GitHub Secrets

- `AZURE_CLIENT_ID`
- `AZURE_TENANT_ID`
- `AZURE_SUBSCRIPTION_ID`
- `AZURE_RESOURCE_GROUP`
- `AZURE_RESOURCE_PREFIX`
- `AZURE_API_APP_NAME`
- `AZURE_STATIC_WEB_APPS_API_TOKEN`
- `POSTGRES_ADMIN_PASSWORD`
- `IDENTITY_ISSUER`
- `IDENTITY_AUDIENCE`
- `IDENTITY_JWKS_URI`
- `AZURE_AI_API_KEY`
- `AZURE_AI_CHAT_DEPLOYMENT`
- `AZURE_AI_ENDPOINT`
- `AZURE_SPEECH_KEY`
- `PAYMENT_WEBHOOK_SECRET`
- `WEB_ORIGIN`

The secret values must remain in GitHub Secrets or Azure Key Vault. Never put them
in Bicep parameter files or frontend environment variables.

Add a GitHub Actions repository variable named `VITE_API_BASE_URL` containing the
public API base URL, for example `https://<api-app>.azurewebsites.net/api/v1`.
The automatic Static Web Apps workflow injects this value at frontend build time.
It is a public URL, not a secret.

## Infrastructure Deployment

Run the manual `Deploy` workflow from GitHub Actions after reviewing the generated
Bicep and environment secrets.

The template creates a basic Burstable PostgreSQL server, Linux App Service plan,
private Blob Storage container, Key Vault, Application Insights and Static Web App.
Expensive or optional scale resources are not enabled automatically.

## Database Migration

After initial infrastructure is deployed, run migrations through an approved migration
job or controlled administrative shell:

```powershell
npm run db:migrate
npm run db:seed
```

Do not seed production with development credentials.

## Smoke Checks

- `https://<api-host>/api/v1/health`
- `https://<api-host>/docs`
- Frontend home, courses and login routes
- Public course API response
- Student and admin authorization denied for unauthorized users
- Webhook rejection for invalid signatures
- Private media access from an authorized account

## Rollback

1. Stop traffic or return the Static Web App to its previous deployment.
2. Redeploy the previous API artifact using the deployment workflow.
3. Restore database migrations from PostgreSQL backup if schema deployment fails.
4. Verify audit logs and payment event deduplication.
5. Restore webhook and identity settings only after validation.
