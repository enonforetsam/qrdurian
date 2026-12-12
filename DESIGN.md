---
version: alpha
name: QR Durian Studio
description: A browser-based QR designer for people making signs, labels and digital artwork.
colors:
  background: "#f5f6f2"
  surface: "#ffffff"
  on-surface: "#172d24"
  muted: "#586760"
  primary: "#14553d"
  on-primary: "#ffffff"
  success: "#176944"
  warning: "#894209"
  durian: "#ffda55"
typography:
  headline-lg: {fontFamily: Urbanist, fontSize: 24px, fontWeight: 780, lineHeight: 1.15}
  body-md: {fontFamily: Open Sans, fontSize: 16px, fontWeight: 400, lineHeight: 1.5}
  label-sm: {fontFamily: Urbanist, fontSize: 14px, fontWeight: 700, lineHeight: 1.25}
rounded: {control: 10px, panel: 18px}
spacing: {base: 4px, controls: 8px, group: 16px, section: 24px}
---
# QR Durian Studio

## Overview

The editor makes scan-ready artwork with a Malaysian identity. The signature Orchard look frames a working QR with original durian, seed and leaf illustrations. Switching looks immediately redraws the artwork and checks its contents. The earlier editor, the repository’s print templates and the look gallery inform the workspace, production formats and thumbnail picker.

## Colors

Keep forest green for actions, white for panels and pale mint for active controls. Reserve saturated color for the work itself. The editor stays readable when the artboard switches from light to dark.

## Typography

Use Urbanist for controls, headings and the wordmark. Use Open Sans for editable fields and instructions. Additional typefaces belong to the artwork.

## Layout

On phones, put the live artboard above a scrollable panel and keep navigation in reach. Show the active input above the tools. At 1100 px, move the same controls to a left column and the look picker under the canvas. Keep preview, export and scan checks on one layout function.

## Elevation

Use a soft shadow beneath the artwork and floating controls. Use borders for the rest of the hierarchy.

## Shapes

Round controls by 10 px. Use larger corners on dialogs and an almost square frame for the printed artwork. Preserve the margin around the QR.

## Components

Use labelled icon tiles, actual buttons and native dialogs. Flag invalid content beside its inputs. Scan results must identify the affected code. Preserve the user’s text and uploaded logo across look changes.

## Motion

Keep interface feedback near 180 ms. Repaint pointer input on animation frames, debounce expensive QR generation, and honor reduced motion.

## Accessibility

Aim for 44 px interactive targets. Provide focus rings and names for icon buttons. Describe progress and failed saves in words. Check at 390 and 1440 px and navigate by keyboard.

## Do’s and don’ts

Keep QR content on the device. Distinguish named projects from the recoverable draft. Show a warning before users share sensitive content. Keep the live preview free of editor controls in exported files.
