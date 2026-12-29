---
version: alpha
name: Capy
description: BI portfolio, project case studies, Capy Toolbox and Saved Places.
colors:
  primary: "#3B82F6"
  canvas: "#09090B"
  card: "#18181B"
  elevated: "#27272A"
  hover: "#3F3F46"
  ink: "#FAFAFA"
  secondary: "#A1A1AA"
  muted: "#71717A"
  soft: "#60A5FA"
  border: "#FFFFFF14"
  strong: "#FFFFFF24"
  light:
    primary: "#245ACB"
    canvas: "#F6F7F9"
    card: "#FFFFFF"
    elevated: "#E9EDF4"
    hover: "#DCE3ED"
    ink: "#172033"
    secondary: "#526174"
    muted: "#526174"
    soft: "#1D4ED8"
    border: "#DDE3ED"
    strong: "#C3CBD8"
typography:
  body:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: -0.02em
  button:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  places-title:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.05em
rounded:
  control: 10px
  card: 18px
  pill: 9999px
spacing:
  inline: 8px
  inset: 24px
  grid: 40px
  section: 96px
  section-wide: 128px
motion:
  card-hover:
    duration: 200ms
  reveal:
    duration: 550ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
components:
  button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.card}"
---
# Capy

## Overview

Show the business question, measured outcome and the owner's contribution first. Keep portfolio, project details, Toolbox and Saved Places part of one product. Use the existing hierarchy when reproducing a screen. The tokens describe the baseline at 892e34c.

## Colors

Dark is the default. In Light, substitute each matching light role, including the deeper action blue. Use white foreground on primary in Light. Keep blue for actions, focus, selected controls and evidence labels. Use the neutral accent surface for secondary interactions. Dark borders use white at 8% and 14% opacity. Preserve the light About layout and the saved theme before paint.

## Typography

Use Inter. Preserve the local overrides for hero type, uppercase labels and long body copy. Saved Places uses 36px titles on narrow screens and the places-title token from 768px. Retain Vietnamese diacritics and allow wrapping.

## Layout

Center the main sections within 1152px. Use section-wide padding from 768px. Keep the fixed grid visible through the main surface. Preserve the narrower 672px search measure and 24px side insets. At 640px the Toolbox dialog changes from an inset mobile panel to a centered panel. Hide the section rail below 768px.

## Elevation & Depth

Use restrained borders on neutral surfaces. Apply deep shadow on hover and elevated overlays. Project and Toolbox showcase cards share a subtle upper highlight and blue border on interaction. Keep navigation translucent.

## Shapes

Use the card radius on showcase panels, control radius on ordinary buttons and full rounding on pills and icon controls.

## Motion & Micro-interaction

Reveal portfolio sections except Hero once, moving 16px upward at full opacity. Keep the content readable before hydration. Prefer transforms for direct feedback and disable nonessential motion when reduced motion is requested.

## Voice & Content Strategy

Lead with evidence, label demo data, retain the approved copy and avoid unverified metrics. Give errors a next action.

## Components

Use existing Button variants, neutral Badge tags, outcome-led Cards, navigation with theme switch, Radix detail dialogs and the multi-line PromptBox. Retain PIN, history chips, pending, empty, failure and active carousel states. In generated layouts, compose approved components only. Preserve user edits across partial updates, label price units and provide keyboard alternatives to dragging.

## Do's and Don'ts

Keep focus visible, announce status changes and restore focus after dialogs. Test text contrast at 4.5:1 for normal sizes and 3:1 for large text. Flag baseline failures separately for review. Avoid emoji controls, opaque page backgrounds, invented colors, excessive gradients and unapproved changes to copy or flows.
