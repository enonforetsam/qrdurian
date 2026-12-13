---
version: alpha
name: QR Durian Studio
description: A browser-based QR designer for people making signs, labels and digital artwork.
colors:
  background: "#eef4ea"
  surface: "#fffefa"
  on-surface: "#15342e"
  muted: "#51655e"
  primary: "#0c654c"
  on-primary: "#ffffff"
  success: "#155b41"
  warning: "#864412"
  header: "#0a4036"
  durian: "#ffda50"
typography:
  headline-lg: {fontFamily: Urbanist, fontSize: 26px, fontWeight: 830, lineHeight: 1.15}
  body-md: {fontFamily: Open Sans, fontSize: 16px, fontWeight: 400, lineHeight: 1.5}
  label-sm: {fontFamily: Urbanist, fontSize: 14px, fontWeight: 700, lineHeight: 1.25}
rounded: {control: 10px, panel: 18px}
spacing: {base: 4px, controls: 8px, group: 16px, section: 24px}
---
# QR Durian Studio

## Overview

The editor makes scan-ready artwork with a Malaysian identity. Tropika frames the QR with a smiling durian, hibiscus, leaves and rays of sunlight. Bunga and Malam offer floral and night scenes. Keep the original Orchard frame available to existing projects. Switching looks immediately redraws the artwork and checks its contents. The earlier editor, the repository’s print templates and the look gallery inform the workspace, production formats and thumbnail picker.

## Colors

The default Durian palette pairs a deep forest header with a warm yellow Export button, ivory controls and a mint workspace. Use two tones of the active palette for content icons and reserve green for a successful scan. Add a check to selected controls so the state remains clear without color.

The header theme picker offers Durian, Lagoon, Roselle, Iris, Linen and Midnight. The interface reads `data-ui` from the root, and its miniature previews share the palettes in `themes.css`. Keep the browser preference separate from `data-theme` and the artwork colors. It stays out of shared links, project history and exports. Check contrast on the light and dark surfaces whenever a token changes.

## Typography

Use Urbanist for controls, headings and the wordmark. Use Open Sans for editable fields and instructions. Additional typefaces belong to the artwork.

## Layout

On phones, put the live artboard above a scrollable panel that meets the bottom navigation. Keep the look gallery within reach from any section. Show the active input above the tools. At 1100 px, move the same controls to a left column and the look picker under the canvas. Keep preview, export and scan checks on one layout function.

## Elevation

Give the artboard a fine white edge and a soft contact shadow against a quiet, dotted mint background. Use borders for the rest of the hierarchy.

## Shapes

Round controls by 10 px. Use larger corners on dialogs and an almost square frame for the printed artwork. Preserve the margin around the QR.

## Components

Use labelled icon tiles, actual buttons and native dialogs. Render the gallery and dock with the print layout and an illustrative QR symbol, independent of the project’s contents. Flag invalid content beside its inputs. Scan results must identify the affected code. Preserve the user’s text and uploaded logo across look changes.

## Motion

Keep interface feedback near 180 ms. Repaint pointer input on animation frames, debounce expensive QR generation, and honor reduced motion.

## Accessibility

Aim for 44 px interactive targets. Provide focus rings and names for icon buttons. Describe progress and failed saves in words. Check at 390 and 1440 px and navigate by keyboard.

## Do’s and don’ts

Keep QR content on the device. Distinguish named projects from the recoverable draft. Show a warning before users share sensitive content. Keep the live preview free of editor controls in exported files.

## Studio tools

Keep the quick strip fast with 24 compact thumbnails. The full gallery contains 108 searchable designs. Each collection adds 14 illustrations using the shared canvas and SVG painters. Category filtering and searching leave the open design untouched until someone chooses a template.

The Tools dialog groups local design actions, QR utilities and optional connected services. Its tiles use the theme’s existing text, accent and surface colors. On compact screens the grid uses two columns and detail tools stack the canvas above the controls. Back returns to the hub. Escape closes the active dialog. The workspace remains visible behind the dialog.

Preserve the QR card and its margin. Decorations may be hidden. Layer order governs drawing, hit testing and exports. Previews inside the frame and layer tools hold edits until Apply. Brand-kit palettes use local image samples. Recent items, drafts, favorites and version history stay private to the browser. Keep network actions explicit, especially when sending QR content to a team workspace.
