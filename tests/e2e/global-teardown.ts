import { cleanupE2EData } from "./helpers/e2e-utils"

export default async function globalTeardown() {
  await cleanupE2EData()
}
