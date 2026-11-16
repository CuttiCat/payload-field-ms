import type { CollectionConfig } from "payload"
import { durationField } from "@cutticat/payload-field-ms"

/** List view for the duration cell: one value and a chip list. */
export const Samples: CollectionConfig = {
  slug: "samples",
  admin: {
    defaultColumns: ["id", "durationMs", "durationsMs"],
  },
  fields: [
    durationField({ name: "durationMs", label: "Duration" }),
    durationField({ name: "durationsMs", label: "Durations", hasMany: true }),
  ],
}
