"use client"

import { DefaultCell } from "@payloadcms/ui"
import type { DefaultCellComponentProps, NumberFieldClient } from "payload"
import type { FC } from "react"
import { textsOf } from "../internal/durations.js"

/**
 * List-view cell of {@link durationField}: Payload's default cell with the stored durations in
 * the input's format, joined with a comma. Links, row selection, and the empty state stay
 * Payload's.
 *
 * @param props - Payload cell props.
 * @returns The cell.
 */
export const DurationCell: FC<DefaultCellComponentProps<NumberFieldClient>> = props => (
  <DefaultCell {...props} cellData={textsOf(props.cellData).join(", ")} />
)
