import type { TokenException } from "@workspace/ui/themes"
import type { TokenUse } from "./scan"

export const UPDATE_EVENT = "ds-tokens/update"
export const REQUEST_EVENT = "ds-tokens/request"
/** Sent by the panel with a code token (`--primary`) to outline the parts that use it, or null to clear. */
export const HIGHLIGHT_EVENT = "ds-tokens/highlight"

export interface TokensPayload {
  theme: string
  themeLabel: string
  title: string
  uses: TokenUse[]
  exceptions: TokenException[]
}
