---
name: Finit
description: A bilingual worksheet for tracing finite automata.
colors:
  background: "#f7f9fc"
  foreground: "#142642"
  surface: "#ffffff"
  paper: "#fbfdff"
  muted: "#edf2f8"
  border: "#d2dce9"
  input: "#94a6bc"
  secondary: "#50637c"
  accent: "#184fd6"
  highlight: "#e3edff"
  grid: "#e1eaf6"
  danger: "#b6283e"
  background-dark: "#101823"
  foreground-dark: "#ecf3ff"
  surface-dark: "#182333"
  paper-dark: "#121e2e"
  muted-dark: "#253448"
  border-dark: "#34465f"
  input-dark: "#7587a1"
  secondary-dark: "#afc1da"
  accent-dark: "#90b9ff"
  highlight-dark: "#213e6c"
  grid-dark: "#203048"
  danger-dark: "#ff99ac"
typography:
  display:
    fontFamily: '"Source Serif 4 Variable", "Noto Sans Bengali Variable", serif'
    fontSize: "clamp(2.25rem, 4.4vw, 3.75rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: '"Source Serif 4 Variable", "Noto Sans Bengali Variable", serif'
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.1111111111
    letterSpacing: "-0.025em"
  title:
    fontFamily: '"Geist Variable", "Noto Sans Bengali Variable", sans-serif'
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: '"Geist Variable", "Noto Sans Bengali Variable", sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: '"Geist Variable", "Noto Sans Bengali Variable", sans-serif'
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4285714286
  symbol:
    fontFamily: '"Geist Mono Variable", "Noto Sans Bengali Variable", monospace'
    fontSize: "1.5rem"
    lineHeight: 1.3333333333
  display-bn:
    fontFamily: '"Source Serif 4 Variable", "Noto Sans Bengali Variable", serif'
    fontSize: "clamp(2.25rem, 4.4vw, 3.75rem)"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "normal"
rounded:
  md: "0.375rem"
  lg: "0.5rem"
  sheet: "12px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.25rem"
  xxl: "1.5rem"
  inset: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.background}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: "2.5rem"
    padding: "0 1rem"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: "2.5rem"
    padding: "0 1rem"
  button-outline-hover:
    backgroundColor: "{colors.muted}"
  button-ghost:
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: "2.5rem"
  button-ghost-hover:
    backgroundColor: "{colors.muted}"
  input-string:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "2.5rem"
    padding: "0.25rem 0.75rem"
  navigation:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    typography: "{typography.label}"
    height: "4rem"
  example-selected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.accent}"
    rounded: "{rounded.md}"
    height: "2.25rem"
    padding: "0 0.75rem"
  sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.sheet}"
  symbol-current:
    backgroundColor: "{colors.highlight}"
    textColor: "{colors.accent}"
    rounded: "{rounded.md}"
    size: "3rem"
  state-active:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.background}"
    size: "3.5rem"
---

# Design System: Finit

## Overview

**Creative North Star: "The Graph Paper Worksheet"**

Finit reads like a worked exercise. A serif heading introduces the problem. The graph sits on squared paper, with the explanation and controls close enough to follow a single step.

Students can move between English and Bangla or switch themes without relearning the diagram. The same arrow, circle and double circle carry meaning throughout.

**Key Characteristics:**

- Graph paper confined to diagrams
- One blue accent connecting each step
- Short explanations alongside mathematical notation

## Colors

### Primary

Cobalt marks the main action, keyboard focus, selected controls and the current step. Use the pale highlight behind the current input symbol. Dark mode uses a lighter blue against deep navy.

**The Playback Rule.** Update the symbol, traversed arrow and active state together. Keep the accepting ring visible inside the blue fill.

### Secondary

Crimson marks rejected strings and errors. Pair it with a written reason.

### Neutral

Use navy for headings and slate for explanations and inactive arrows. White sheets sit on a cool grey page. Paper and grid belong to the diagram. Use muted fills for grouped controls and status rows, fine borders for dividers and the stronger input stroke for fields. Each dark token replaces the matching light role.

## Typography

Use Source Serif 4 for lesson headings and state names, Geist for controls and prose, and Geist Mono for strings. Set table figures with tabular spacing and render formal expressions with KaTeX.

The simulator headline grows from 30px to 36px at 640px. Explanations can span up to 68ch. The example symbols grow from 20px to 24px at the same breakpoint.

**The Bangla Rule.** Put Noto Sans Bengali first for Bangla body text. Give page headings normal tracking and a line height of 1.35.

## Layout

Center the page within 72rem. Side margins start at 1rem and grow to 2rem at 640px. Use 8px gaps between controls and 16–32px padding around groups.

At 1024px, place playback in a 23rem column or the editor in a 21rem column beside the diagram. Below that width, stack the diagram first. Keep simulator input below the graph and status.

## Elevation & Depth

A faint shadow lifts the sheet. Flat dividers separate its sections. A smaller shadow marks the selected example, and a translucent ring emphasizes active states.

## Shapes

Use 12px corners for sheets, 8px for grouped controls and 6px for fields, buttons and symbol tiles. Draw states as circles on a 24px grid. An incoming arrow marks the start and an inner circle marks acceptance.

## Components

- **Buttons** use solid blue for Play and Run, outlines for adjacent actions and transparent backgrounds for utilities. On hover, soften the blue or fill quiet controls with muted grey. Halve opacity when disabled.
- **Fields** use a blue caret and a visible focus ring. Keep symbol input monospaced and show validation text below the field.
- **Navigation** underlines the current page in blue. Below 640px, hide the current link and keep the other destination, language and theme accessible.
- **Example selector** places a raised selection on a muted strip. Switching strings resets playback to the start.
- **Diagram** doubles the traversed stroke from 1.5 to 3 units. The worked example draws the path over 320ms when motion preferences allow it.

## Do's and Don'ts

- **Do** explain the result in words and preserve the state markings.
- **Do** give keyboard focus a visible blue outline.
- **Don't** use the accepting ring to indicate the current state.
- **Don't** loop diagram motion while playback is idle.
