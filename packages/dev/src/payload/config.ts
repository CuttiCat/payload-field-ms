import { sqliteAdapter } from "@payloadcms/db-sqlite"
import { translations as supportedLanguages } from "@payloadcms/translations/all"
import { buildConfig } from "payload"
import { payloadDatabaseFile, payloadTypesFile, srcDir } from "@/lib/paths"
import { Samples, Users } from "./collections/index"
import { Durations } from "./globals/index"

const devUser = {
  email: "dev@local.test",
  password: "devdevdev",
} as const

const secret = "payload-field-ms-dev-secret-value"

export default buildConfig({
  secret,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: srcDir,
    },
  },
  typescript: {
    outputFile: payloadTypesFile,
  },
  i18n: {
    supportedLanguages,
  },
  graphQL: {
    disable: true,
  },
  db: sqliteAdapter({
    client: { url: `file:${payloadDatabaseFile}` },
    push: true,
  }),
  collections: [Users, Samples],
  globals: [Durations],
  onInit: async payload => {
    const existing = await payload.find({ collection: "users", limit: 1 })

    if (existing.totalDocs > 0) return

    await payload.create({
      collection: "users",
      data: devUser,
    })
  },
})
