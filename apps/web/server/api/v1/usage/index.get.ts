import { V1_PERMISSIONS } from '#shared/schemas/v1'

export default defineApiKeyHandler((_event, { services }) => services.usageApi.get(), {
  permission: V1_PERMISSIONS.readUsage
})
