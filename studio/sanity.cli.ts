import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '7moce2gk',
    dataset: 'production',
  },
  /**
   * Normal Studio builds keep auto-updates enabled. The isolated CI check
   * bundles the locked runtime without changing the deployment default.
   * Learn more at https://www.sanity.io/docs/cli#auto-updates
   */
  deployment: {autoUpdates: process.env.PURLA_STUDIO_CHECK_BUILD !== '1'},
})
