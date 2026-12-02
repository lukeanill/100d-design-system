import { useEffect } from "react"
import { addons } from "storybook/preview-api"
import { exceptionsFor, getPreset } from "@workspace/ui/themes"
import { scanTokens } from "./scan"
import { HIGHLIGHT_EVENT, REQUEST_EVENT, UPDATE_EVENT, type TokensPayload } from "./events"

/** Everything a story renders: its own wrapper, plus popups the component opens into the page body. */
function roots(): Element[] {
  const wrapper = document.querySelector("[data-ds-tokens-root]")
  // the wrapper is the story frame, not the component: read what is inside it
  const inside = wrapper ? Array.from(wrapper.children).filter((el) => !el.hasAttribute("data-ds-skip")) : []
  const portals = Array.from(document.body.children).filter(
    (el) => el.tagName === "DIV" && !/^(storybook|sb-)/.test(el.id) && !/(^|\s)sb-/.test(el.className) && !el.contains(wrapper),
  )
  return [...inside, ...portals]
}

/**
 * Renders nothing. After the story renders, and whenever it changes, it reads which design tokens the component
 * uses and sends the list to the Tokens panel.
 */
const OVERLAY_ID = "sb-ds-token-highlight"

/** Outlines the given elements on top of the preview without touching the component's own styles. */
function drawHighlight(elements: Element[]) {
  let layer = document.getElementById(OVERLAY_ID)
  if (!layer) {
    layer = document.createElement("div")
    layer.id = OVERLAY_ID
    layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647"
    document.body.appendChild(layer)
  }
  layer.replaceChildren(
    ...elements.map((el) => {
      const r = el.getBoundingClientRect()
      const box = document.createElement("div")
      box.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;outline:2px solid #ff2d95;outline-offset:1px;background:rgba(255,45,149,.12);border-radius:3px`
      return box
    }),
  )
}
const clearHighlight = () => document.getElementById(OVERLAY_ID)?.remove()

export function TokenReporter({ themeId, title, storyId }: { themeId: string; title: string; storyId: string }) {
  useEffect(() => {
    const found = new Map<string, Set<Element>>()
    const channel = addons.getChannel()
    const theme = getPreset(themeId)
    if (!theme) return
    const send = () => {
      found.clear()
      const payload: TokensPayload = {
        theme: theme.id,
        themeLabel: theme.label,
        title,
        uses: scanTokens(roots(), theme, found),
        exceptions: exceptionsFor(title),
      }
      channel.emit(UPDATE_EVENT, payload)
    }
    let timer: ReturnType<typeof setTimeout>
    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(send, 300)
    }
    schedule()
    const observer = new MutationObserver((records) => {
      // the highlight layer is ours: drawing it must not trigger a re-read
      if (records.every((r) => (r.target as Element).closest?.(`#${OVERLAY_ID}`) || (r.target as Element).id === OVERLAY_ID)) return
      schedule()
    })
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "data-state"] })
    const onHighlight = (token: string | null) => {
      const els = token ? [...(found.get(token) ?? [])].filter((el) => el.isConnected) : []
      if (els.length) drawHighlight(els)
      else clearHighlight()
    }
    channel.on(REQUEST_EVENT, send)
    channel.on(HIGHLIGHT_EVENT, onHighlight)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      channel.off(REQUEST_EVENT, send)
      channel.off(HIGHLIGHT_EVENT, onHighlight)
      clearHighlight()
    }
  }, [themeId, title, storyId])
  return null
}
