import type { GlobalConfig } from "payload"
import { durationField } from "@cutticat/payload-field-ms"

/** Duration inputs: one value and a chip list, with and without negatives. */
export const Durations: GlobalConfig = {
  slug: "durations",
  fields: [
    durationField({ name: "durationMs", label: "Duration", required: true }),
    durationField({ name: "offsetMs", label: "Offset", min: null }),
    durationField({ name: "durationsMs", label: "Durations", hasMany: true, maxRows: 3 }),
    durationField({ name: "offsetsMs", label: "Offsets", hasMany: true, min: null }),
    durationField({ name: "fixedMs", label: "Fixed", admin: { readOnly: true } }),
  ],
}
