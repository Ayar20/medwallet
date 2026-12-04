---
name: MedWallet
description: An offline-first health wallet for coverage, funding, and point-of-care care access.
colors:
  green: "rgb(var(--color-green))"
  green-dark: "rgb(var(--color-green-dark))"
  green-subtle: "rgb(var(--color-green-subtle))"
  bronze: "rgb(var(--color-bronze))"
  bronze-subtle: "rgb(var(--color-bronze-subtle))"
  ink: "rgb(var(--color-white))"
  ink-muted: "rgb(var(--color-white-muted))"
  ink-subtle: "rgb(var(--color-white-subtle))"
  canvas: "rgb(var(--color-black-rich))"
  surface: "rgb(var(--color-black-card))"
  surface-raised: "rgb(var(--color-black-elevated))"
  rule: "rgb(var(--color-black-border))"
typography:
  display:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "10px"
  2xl: "12px"
  3xl: "14px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "#ffffff"
    rounded: "{rounded.xl}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.green-dark}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  record-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "20px"
---

# Design System: MedWallet

## Overview

**Creative North Star: "The Clinic Treatment Folio"**

MedWallet presents coverage, member identity, funding, and care activity as one legible record. The interface borrows the useful qualities of a clinic folio: clear fields, ordered information, visible status, and ruled divisions. It is an operating tool first; decoration never competes with the next care or settlement action.

The same semantic color tokens serve both themes. Light mode uses a cool, pale record surface for everyday visibility; dark mode remaps those tokens to deep green-black surfaces while retaining readable text and status contrast. The system preserves the MedWallet name and logo.

**Key Characteristics:**
- Record-like hierarchy, explicit labels, and clear status
- Semantic green for care and confirmation; bronze for secondary emphasis
- Cool, light-first surfaces with a complete dark counterpart
- Compact system typography and ruled separation

## Colors

The palette pairs operational green and restrained bronze with cool neutral surfaces; theme changes remap shared semantic tokens rather than changing component meaning.

### Primary
- **Clinic green** (`{colors.green}`): Primary actions, active navigation, links, and confirmed care states.
- **Deep clinic green** (`{colors.green-dark}`): Hover and pressed treatment for primary actions.
- **Green wash** (`{colors.green-subtle}`): Low-emphasis confirmation and supporting status surfaces.

### Secondary
- **Bronze** (`{colors.bronze}`): Secondary emphasis for monetary, policy, and sponsorship details.
- **Bronze wash** (`{colors.bronze-subtle}`): Supporting bronze status surfaces.

### Neutral
- **Record ink** (`{colors.ink}`): Primary text and data.
- **Muted ink** (`{colors.ink-muted}`): Supporting descriptions and secondary labels.
- **Quiet ink** (`{colors.ink-subtle}`): Tertiary labels and low-priority metadata.
- **Record ground** (`{colors.canvas}`): App background.
- **Paper surface** (`{colors.surface}`): Cards, forms, and primary content regions.
- **Raised surface** (`{colors.surface-raised}`): Inputs and nested content that need a subtle distinction.
- **Rule** (`{colors.rule}`): Dividers, field borders, and record boundaries.

**The Status-Meaning Rule.** Green and bronze communicate state or function; do not use them as arbitrary decoration.

## Typography

- **Display font:** System UI stack (`system-ui`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, sans-serif)
- **Body font:** Same system UI stack
- **Label/mono font:** System UI for labels; monospace only for identifiers, codes, and measured values.

**Character:** Neutral, compact, and familiar across devices. Use weight and size to distinguish record fields, not display-font theatrics or excessive tracking.

### Hierarchy
- **Display** (700, 30px, 1.2 line-height): Main page heading and the most important coverage figure.
- **Headline** (700, 24px, 1.25 line-height): Page titles and major task headings.
- **Title** (600–700, 14px, 1.4 line-height): Section headings, member names, and key record values.
- **Body** (400, 12–14px, 1.5 line-height): Instructions, explanations, and supporting content.
- **Label** (600, 10–12px, 1.4 line-height, often uppercase): Field names, statuses, and compact metadata.

**The Data-Needs-Mono Rule.** Reserve monospace for codes, amounts, dates, and other values whose fixed-width alignment aids scanning.

## Layout

Use a responsive, centered work area with a clear page heading followed by task-specific sections. At desktop widths, related record details may share a two-column layout; at narrow widths, stack them in reading order without horizontal scrolling. Separate sections with whitespace and thin rules. Keep related fields close, and give the page heading more room above than below.

Common spacing follows the 4px base scale, with 8px for tight groups, 16px for control and content padding, and 24px between larger sections. Interactive controls use a 48px minimum tap target.

## Elevation & Depth

Depth is structural, not atmospheric: use surface tone and one-pixel rules to group records. Shadows are restrained and short, primarily clarifying an interactive or raised surface; avoid ambient glow and decorative blur.

### Shadow Vocabulary
- **Low surface** (`0 2px 7px rgb(23 48 38 / 0.08), 0 1px 2px rgb(23 48 38 / 0.05)`): Light-theme cards and raised controls.
- **Dark low surface** (`0 2px 8px rgb(0 0 0 / 0.22), 0 1px 2px rgb(0 0 0 / 0.14)`): Equivalent subtle separation in dark mode.

**The Rule-Before-Shadow Rule.** Prefer a visible divider or tonal surface change; add a shadow only when the surface needs extra separation.

## Shapes

Use compact, softly rounded corners: 6px for fields and compact controls, 8–10px for regular surfaces and buttons, and 12–14px only where a larger grouping needs it. Pair surfaces with fine neutral borders. Avoid pill silhouettes except for compact status chips.

## Components

### Buttons
- **Shape:** Compact rounded corners (typically 6–10px).
- **Primary:** Clinic-green fill, white text, comfortable horizontal padding, and a clear action label.
- **Hover / Focus:** Darken the green on hover; show the shared 2px keyboard focus outline with offset.
- **Secondary:** Neutral raised surface with a fine rule; preserve clear text contrast.

### Chips
- **Style:** Short label on a low-emphasis semantic tint with a fine border.
- **State:** Use green for active/confirmed states and bronze for policy or secondary states; pair color with text.

### Cards / Containers
- **Corner Style:** 10px for standard record surfaces.
- **Background:** Paper surface on the app canvas; raised surface for nested controls or details.
- **Shadow Strategy:** Low and structural; see Elevation & Depth.
- **Border:** Fine neutral rule, with stronger semantic treatment only when state requires it.
- **Internal Padding:** 16–24px depending on the amount and density of content.

### Inputs / Fields
- **Style:** Paper surface, neutral rule, compact 6px corners, and readable placeholder text.
- **Focus:** Green border and a visible focus ring.
- **Error / Disabled:** Keep the existing explicit state treatment; never rely on color alone.

### Navigation
- **Style:** Compact system text and clear icon labels, on the same semantic surfaces as content.
- **State:** Mark the active destination with green text and a ruled or tinted treatment.
- **Mobile:** Preserve the same destinations and labels in the compact navigation pattern.

### Member SmartCard
The member record is a functional identity surface, not a decorative bank card. Keep enrollee identity and ID beside its QR code, and keep the rotating offline code and renewal timer legible and distinct. Preserve QR and TOTP behavior across themes.

## Do's and Don'ts

### Do:
- **Do** use the shared semantic tokens so light and dark modes retain the same meaning.
- **Do** use rules, labels, and alignment to make coverage and settlement data easy to scan.
- **Do** keep color contrast and a visible keyboard focus state on every interactive control.
- **Do** retain the MedWallet logo and established product terminology.

### Don't:
- **Don't** use glow, glass, or gradient effects as substitutes for hierarchy.
- **Don't** build a page from repeated equal-weight icon-and-copy cards when a ruled list or record is clearer.
- **Don't** use monospace as a decorative voice or put unlabelled color in place of status text.
