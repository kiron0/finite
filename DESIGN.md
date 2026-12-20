---
name: Finite
description: A bilingual finite automata simulator with a live input path.
colors:
  background: "#fafafa"
  foreground: "#171717"
  surface: "#ffffff"
  muted: "#f0f0f2"
  border: "#e4e4e7"
  input: "#d6d6db"
  secondary: "#5d5d65"
  accent: "oklch(0.52 0.09 214)"
  highlight: "#e3f4f6"
  inverse: "#ffffff"
  danger: "#bb3038"
  background-dark: "#141415"
  foreground-dark: "#ededed"
  surface-dark: "#19191b"
  muted-dark: "#252527"
  border-dark: "#323235"
  input-dark: "#414146"
  secondary-dark: "#afafb6"
  accent-dark: "oklch(0.78 0.1 205)"
  highlight-dark: "#193339"
  inverse-dark: "#0c1a1d"
  danger-dark: "#ff929b"
typography:
  display:
    fontFamily: 'var(--font-onest, "Onest"), var(--font-bengali, "Kalpurush"), sans-serif'
    fontSize: "clamp(2.5rem, 4.25vw, 3.625rem)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.015em"
  headline:
    fontFamily: 'var(--font-onest, "Onest"), var(--font-bengali, "Kalpurush"), sans-serif'
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.1111111111
    letterSpacing: "-0.025em"
  title:
    fontFamily: 'var(--font-onest, "Onest"), var(--font-bengali, "Kalpurush"), sans-serif'
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: 'var(--font-onest, "Onest"), var(--font-bengali, "Kalpurush"), sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: 'var(--font-onest, "Onest"), var(--font-bengali, "Kalpurush"), sans-serif'
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4285714286
  symbol:
    fontFamily: 'var(--font-geist-mono, "Geist Mono"), var(--font-bengali, "Kalpurush"), monospace'
    fontSize: "0.875rem"
    lineHeight: 1.3333333333
  display-bn:
    fontFamily: 'var(--font-onest, "Onest"), var(--font-bengali, "Kalpurush"), sans-serif'
    fontSize: "clamp(2.5rem, 4.25vw, 3.625rem)"
    fontWeight: 500
    lineHeight: 1.32
    letterSpacing: "normal"
rounded:
  md: "0.375rem"
  lg: "0.5rem"
  sheet: "16px"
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
    textColor: "{colors.inverse}"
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
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "2.5rem"
    padding: "0.25rem 0.75rem"
  navigation:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    typography: "{typography.label}"
    height: "3.5rem"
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
    size: "2rem"
  state-active:
    backgroundColor: "{colors.highlight}"
    textColor: "{colors.accent}"
    size: "3.5rem"
---

# Finite

## Overview

The homepage pairs a short introduction with a working DFA. Show the input path first, then the two-state diagram, a comparison of machine types, a practice problem and links to the tools. The simulator opens on the input path with the result below playback. Machine opens the desktop editor on the left. Analysis reveals the input tape, transition table and checks on the right. Both use a plain canvas.

## Colors

Teal identifies the current step and primary actions. Reserve red for a rejection or an error, and explain the result in text. Keep the inner circle visible in accepting states. The arrow entering a state from outside marks the start.

## Typography

Use Onest for display text and interface copy, Geist Mono for symbols and Kalpurush for Bangla. Bengali headings use normal tracking and a line height of 1.32.

## Layout

Limit the homepage to 69rem. At 1024px the simulator uses a 56px toolbar and two collapsible panels around a flexible canvas. Controls stay at the bottom of the viewport. On tablets Edit and Analysis open beside the diagram. On phones Edit and Analysis open as swipeable bottom drawers over the full-height workspace.

## Components

- **Machine** shows all transitions. Dragging changes the saved positions.
- **Input path** shows the visits and edges taken by the input. Each consumed symbol moves one column. Epsilon transitions stay in the same column. The active edge fades in over 200ms unless reduced motion is enabled.
- **Playback** starts at the completed path. Run replays from the initial state. Stepping and seeking update the drawing, tape and explanation together.
