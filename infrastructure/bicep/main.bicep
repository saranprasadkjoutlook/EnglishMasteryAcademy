targetScope = 'resourceGroup'

@description('Azure region for all resources')
param location string = resourceGroup().location

@minLength(3)
@maxLength(18)
@description('Unique resource name prefix')
param resourcePrefix string

@secure()
@description('PostgreSQL administrator password')
param postgresAdminPassword string

@secure()
@description('Azure OpenAI API key, or leave empty')
param azureAiApiKey string = ''

@secure()
@description('Azure AI Speech key, or leave empty')
param azureSpeechKey string = ''

@secure()
@description('Payment webhook verification secret')
param paymentWebhookSecret string = ''

@description('Microsoft Entra identity issuer')
param identityIssuer string = ''

@description('Microsoft Entra token audience')
param identityAudience string = ''

@description('Microsoft Entra JWKS URI')
param identityJwksUri string = ''

@description('Azure OpenAI endpoint')
param azureAiEndpoint string = ''

@description('Azure OpenAI chat deployment')
param azureAiChatDeployment string = ''

@description('Frontend public API origin')
param webOrigin string = ''

var uniqueSuffix = substring(uniqueString(resourceGroup().id, resourcePrefix), 0, 6)
var appName = '${resourcePrefix}-api-${uniqueSuffix}'
var planName = '${resourcePrefix}-plan-${uniqueSuffix}'
var postgresName = '${resourcePrefix}-pg-${uniqueSuffix}'
var storageName = toLower('${replace(resourcePrefix, '-', '')}${uniqueSuffix}')
var keyVaultName = '${resourcePrefix}-kv-${uniqueSuffix}'
var staticAppName = '${resourcePrefix}-web-${uniqueSuffix}'
var appInsightsName = '${resourcePrefix}-insights-${uniqueSuffix}'
var databaseName = 'mastery_academy'

resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: appInsightsName
  location: location
  kind: 'web'
  properties: {
    Application_Type: 'web'
  }
}

resource postgres 'Microsoft.DBforPostgreSQL/flexibleServers@2023-12-01-preview' = {
  name: postgresName
  location: location
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    administratorLogin: 'masteryadmin'
    administratorLoginPassword: postgresAdminPassword
    version: '16'
    storage: {
      storageSizeGB: 32
    }
    backup: {
      backupRetentionDays: 7
      geoRedundantBackup: 'Disabled'
    }
    highAvailability: {
      mode: 'Disabled'
    }
  }
}

resource postgresDatabase 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2023-12-01-preview' = {
  parent: postgres
  name: databaseName
  properties: {
    charset: 'UTF8'
    collation: 'en_US.utf8'
  }
}

resource postgresFirewallAzure 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2023-12-01-preview' = {
  parent: postgres
  name: 'AllowAzureServices'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageName
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
  properties: {
    allowBlobPublicAccess: false
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
  }
}

resource privateMediaContainer 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  name: '${storage.name}/default/private-media'
  properties: {
    publicAccess: 'None'
  }
}

resource plan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: planName
  location: location
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
  kind: 'linux'
  properties: {
    reserved: true
  }
}

resource keyVault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: keyVaultName
  location: location
  properties: {
    tenantId: subscription().tenantId
    enableRbacAuthorization: true
    enablePurgeProtection: true
    softDeleteRetentionInDays: 7
    sku: {
      family: 'A'
      name: 'standard'
    }
  }
}

resource databaseUrlSecret 'Microsoft.KeyVault/vaults/secrets@2023-07-01' = {
  parent: keyVault
  name: 'database-url'
  properties: {
    value: 'postgresql://masteryadmin:${postgresAdminPassword}@${postgresName}.postgres.database.azure.com:5432/${databaseName}?sslmode=require'
  }
}

resource aiKeySecret 'Microsoft.KeyVault/vaults/secrets@2023-07-01' = if (!empty(azureAiApiKey)) {
  parent: keyVault
  name: 'azure-ai-api-key'
  properties: {
    value: azureAiApiKey
  }
}

resource speechKeySecret 'Microsoft.KeyVault/vaults/secrets@2023-07-01' = if (!empty(azureSpeechKey)) {
  parent: keyVault
  name: 'azure-speech-key'
  properties: {
    value: azureSpeechKey
  }
}

resource paymentSecret 'Microsoft.KeyVault/vaults/secrets@2023-07-01' = if (!empty(paymentWebhookSecret)) {
  parent: keyVault
  name: 'payment-webhook-secret'
  properties: {
    value: paymentWebhookSecret
  }
}

resource storageKeySecret 'Microsoft.KeyVault/vaults/secrets@2023-07-01' = {
  parent: keyVault
  name: 'azure-storage-account-key'
  properties: {
    value: storage.listKeys().keys[0].value
  }
}

resource webApp 'Microsoft.Web/sites@2023-12-01' = {
  name: appName
  location: location
  kind: 'app,linux'
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    clientAffinityEnabled: false
    siteConfig: {
      linuxFxVersion: 'NODE|24-lts'
      alwaysOn: true
      ftpsState: 'Disabled'
      healthCheckPath: '/api/v1/health'
      appCommandLine: 'npm run start:prod --workspace apps/api'
      appSettings: [
        {
          name: 'DATABASE_URL'
          value: '@Microsoft.KeyVault(SecretUri=${databaseUrlSecret.properties.secretUri})'
        }
        {
          name: 'NODE_ENV'
          value: 'production'
        }
        {
          name: 'API_PREFIX'
          value: 'api'
        }
        {
          name: 'API_VERSION'
          value: 'v1'
        }
        {
          name: 'WEB_ORIGIN'
          value: webOrigin
        }
        {
          name: 'IDENTITY_JWKS_URI'
          value: identityJwksUri
        }
        {
          name: 'IDENTITY_ISSUER'
          value: identityIssuer
        }
        {
          name: 'IDENTITY_AUDIENCE'
          value: identityAudience
        }
        {
          name: 'AZURE_AI_ENDPOINT'
          value: azureAiEndpoint
        }
        {
          name: 'AZURE_AI_CHAT_DEPLOYMENT'
          value: azureAiChatDeployment
        }
        {
          name: 'AZURE_STORAGE_ACCOUNT_NAME'
          value: storage.name
        }
        {
          name: 'AZURE_STORAGE_PRIVATE_CONTAINER'
          value: 'private-media'
        }
        {
          name: 'AZURE_STORAGE_PRIVATE_AUDIO_CONTAINER'
          value: 'private-media'
        }
        {
          name: 'AZURE_STORAGE_ACCOUNT_KEY'
          value: '@Microsoft.KeyVault(SecretUri=${storageKeySecret.properties.secretUri})'
        }
        {
          name: 'AZURE_AI_API_KEY'
          value: !empty(azureAiApiKey) ? '@Microsoft.KeyVault(SecretUri=${aiKeySecret.properties.secretUri})' : ''
        }
        {
          name: 'AZURE_SPEECH_KEY'
          value: !empty(azureSpeechKey) ? '@Microsoft.KeyVault(SecretUri=${speechKeySecret.properties.secretUri})' : ''
        }
        {
          name: 'PAYMENT_WEBHOOK_SECRET'
          value: !empty(paymentWebhookSecret) ? '@Microsoft.KeyVault(SecretUri=${paymentSecret.properties.secretUri})' : ''
        }
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: appInsights.properties.ConnectionString
        }
      ]
    }
  }
}

var keyVaultSecretUserRoleId = '4633458b-17de-408a-b874-0445c86b69e6'

resource keyVaultSecretAccess 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(keyVault.id, webApp.id, keyVaultSecretUserRoleId)
  scope: keyVault
  properties: {
    principalId: webApp.identity.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', keyVaultSecretUserRoleId)
  }
}

resource staticApp 'Microsoft.Web/staticSites@2023-12-01' = {
  name: staticAppName
  location: location
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {}
}

output apiUrl string = 'https://${webApp.properties.defaultHostName}'
output staticWebAppName string = staticApp.name
output keyVaultName string = keyVault.name
output storageAccountName string = storage.name
