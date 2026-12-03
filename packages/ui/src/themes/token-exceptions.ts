// Agreed exceptions, component by component: a place where a component deliberately does not use the token Figma
// maps to (a literal value, a different token, a state Figma does not define). Each one is agreed with the design
// owner before it is added here, and the Storybook Tokens panel shows them under the component they belong to.
//
// Add one by the component's Storybook title (the story's `title`, for example "Components/Actions/Button"):
//
//   "Components/Actions/Button": [
//     { what: "Pressed state darkens the fill by 8%", token: "--primary", why: "Figma has no pressed state yet", agreedOn: "2026-11-07" },
//   ],

export interface TokenException {
  /** What differs from Figma, in plain words. */
  what: string
  /** The code token or CSS property involved, if there is one. */
  token?: string
  /** The Figma variable it would otherwise use, if there is one. */
  figma?: string
  /** Why it is allowed. */
  why: string
  /** The date it was agreed, YYYY-MM-DD. */
  agreedOn: string
}

/** Exceptions that hold for every component, shown in each component's Tokens panel. */
export const GLOBAL_TOKEN_EXCEPTIONS: TokenException[] = [
  {
    what: "Body text line height is 140% instead of Figma's 160%",
    token: "--font-body-line-height",
    figma: "Figma body text styles (body/*), line height 160%",
    why: "160% read too loose inside components; lowered as a flat rule for every theme. Figma not yet updated",
    agreedOn: "2026-12-02",
  },
]

/** Keyed by the component's Storybook title. */
export const TOKEN_EXCEPTIONS: Record<string, TokenException[]> = {
  "Components/Selects/Radio": [
    {
      what: "The radio circle stays fully round instead of taking the button radius",
      token: "--radius-button",
      figma: "radius/button",
      why: "A radio is a circle by definition; a rounded square would read as a checkbox",
      agreedOn: "2026-11-07",
    },
  ],
}

export const exceptionsFor = (title: string): TokenException[] => [...GLOBAL_TOKEN_EXCEPTIONS, ...(TOKEN_EXCEPTIONS[title] ?? [])]
