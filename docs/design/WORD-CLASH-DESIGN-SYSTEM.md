# Word Clash Design System

**Status:** Authoritative visual specification  
**Product overview:** `references/product-overview.webp`  
**Frontend styling:** Tailwind CSS  
**Scope:** Phase 1 pass-and-play experience and shared application UI

This document defines shared visual rules. Individual screen images are the authoritative visual specifications for their respective screens; the product overview provides context only. Implementations should reproduce the applicable screen reference as closely as the product's actual requirements allow. Do not independently redesign screens.

## 1. Design principles

- **One product, two themes:** Light and dark mode share the same component design, hierarchy, spacing, and accent identity. Dark mode is not a separate redesign.
- **Light is the default:** Use the light theme for first-time users unless an existing product decision says otherwise.
- **Mobile-first:** The supplied mobile screens are the primary layout references. Adapt deliberately for larger viewports rather than simply stretching a phone layout.
- **Gameplay clarity:** The current word, letter tiles, timer, turn instruction, word input, and submit action must be immediately understandable.
- **Consistent components:** Buttons, cards, inputs, player rows, score rows, badges, and navigation should look and behave consistently across screens.
- **Restrained decoration:** Use the reference's soft decorative shapes, subtle surfaces, and limited celebratory confetti only where appropriate. Avoid visual noise, excessive gradients, glow effects, and pure-black backgrounds.
- **Accessible interaction:** Preserve readable contrast, visible focus, clear disabled/loading states, and usable touch targets.

## 2. Screen references and authority

Reference images are stored directly in `docs/design/references/` using a flat directory structure.

**Authority order**
1. **Individual screen reference:** authoritative visual specification for that screen. It takes precedence over the product overview.
2. **This design-system document:** shared rules for colours, typography, spacing, components, themes, accessibility and responsive behaviour.
3. **Product overview:** general product context only. It must not override or reinterpret an available individual screen reference.

Before implementing or materially changing a screen, check the registry below and inspect its individual image if its status is Available. Do not rely on the filename alone.

| Screen | Reference file | Status |
|---|---|---|
| Home | `references/home-light-dark.webp` | Available |
| Game Setup | `references/game-setup-light-dark.webp` | Available |
| Player Setup | `references/player-setup-light-dark.webp` | Available |
| Gameplay | `references/gameplay-light-dark.webp` | Available |
| Round Result | `references/round-result-light-dark.webp` | Available |
| Match Result | `references/match-result-light-dark.webp` | Available |
| Settings | `references/settings-light-dark.webp` | Available |
| Gameplay | `references/gameplay-leave-match-light-dark.webp` | Available |
| Online Create Room | `references/online-create-room-light-dark.webp` | Available |
| Online Join Room | `references/online-join-room-light-dark.webp` | Available |
| Online Lobby (Host) | `references/online-lobby-light-dark.webp` | Available |
| Online Lobby (Guest) | `references/online-lobby-guest-light-dark.webp` | Available |
| Online Hub | `references/online-hub-light-dark.webp` | Available |
| Online Match Starting | `references/online-match-starting-light-dark.webp` | Available |

The overview image is `references/product-overview.webp`. Use it only for overall product context and for screens that do not yet have an individual reference. Once an individual reference becomes available, use that image as the screen's visual source of truth.

The screen references show representative content and layout. Do not treat sample names, scores, round counts, player counts, or words in images as authoritative game rules. Follow product requirements and the game engine for behaviour and data.

The supplied references are mobile designs. They do not define every desktop layout. Adapt the same design system responsively; do not claim an unprovided desktop screenshot exists.

## 3. Visual identity

### 3.1 Colour roles

The screenshot establishes these visual roles. Use semantic tokens rather than scattering literal colour values through components.

| Token role | Light theme | Dark theme | Intended use |
|---|---|---|---|
| `background` | White / very pale cool grey | Deep navy | App/page background |
| `surface` | White | Slightly lighter navy | Cards, panels, input surfaces |
| `surface-muted` | Soft cool grey / lavender tint | Muted navy | Secondary panels, selected containers |
| `text` | Very dark navy / near-black | Near-white | Main text |
| `text-muted` | Cool grey | Muted blue-grey | Supporting text, captions |
| `border` | Pale cool grey | Subtle blue-grey | Dividers, outlines, inputs |
| `primary` | Vivid indigo-purple | Same indigo-purple family | Primary buttons, selected controls, links |
| `primary-hover` | Slightly deeper/brighter indigo | Adjusted indigo for contrast | Hover/pressed states |
| `accent` | Bright lime green | Same lime-green family | Gameplay Submit action and key positive emphasis |
| `success` | Green | Accessible green | Ready/valid/success states |
| `warning` | Amber/yellow | Accessible amber | Warning states |
| `danger` | Red | Accessible red | Destructive actions/errors |

The reference image is the authority for visual appearance. It does not provide reliably readable exact hexadecimal values. Do not invent claims that a particular hex value was specified by the reference. If the repository already has tokens, inspect and reconcile them. Otherwise establish a small, coherent palette, check contrast, and document the chosen values in the implementation.

### 3.2 Colour usage rules

- Indigo-purple is the principal action colour.
- Lime is a deliberate accent, especially for the gameplay Submit action; do not turn every button green.
- Keep the same semantic colour roles in both themes.
- Do not use colour alone to communicate readiness, errors, elimination, or success; pair it with text, icons, or another cue.
- Avoid pure black page backgrounds in dark mode.
- Do not add unrelated accent colours or gradients without a clear product need.

## 4. Typography

The reference uses a bold, compact sans-serif hierarchy with strong screen titles and readable supporting text.

Use the existing project font if one is already established. Otherwise choose a clean, highly legible sans-serif and document it; do not add a font dependency without a reason.

Recommended semantic hierarchy:

- **Screen title:** Bold, prominent, compact; e.g. “Play a Game”, “Add Players”, “Settings”.
- **Section label:** Semibold, smaller than the screen title.
- **Body:** Regular, comfortable reading size.
- **Supporting text/caption:** Smaller and muted, but still legible.
- **Game letters and timer:** Strong weight and high contrast; these are gameplay-critical information.

Use a consistent type scale. Avoid arbitrary per-screen font sizes and excessive uppercase text.

## 5. Layout, spacing, and shape

- Use a consistent spacing scale and align content to shared page gutters.
- Prefer compact, well-separated groups over dense, edge-to-edge controls.
- Cards and controls use rounded corners consistent with the reference; use a small set of radii rather than arbitrary values.
- Use subtle borders and restrained shadows to distinguish surfaces.
- Primary actions should be prominent and generally span the available content width on mobile, as shown in the reference.
- Keep bottom actions reachable and avoid content being hidden behind device safe areas.
- Respect mobile safe-area insets where the application runs in a device shell.
- Do not force desktop layouts into narrow viewports or mobile layouts into oversized desktop columns.

## 6. Shared component patterns

Build or reuse shared components where they genuinely reduce duplication. Keep component APIs small and aligned with actual use cases.

### Buttons
- **Primary:** Filled indigo-purple, high contrast, rounded, clear action label.
- **Secondary:** Light surface with a subtle border in light mode; corresponding outlined/muted surface in dark mode.
- **Gameplay submit:** Lime accent, visually prominent and distinct from ordinary primary navigation actions.
- Provide hover, pressed, focus-visible, disabled, and loading states.

### Cards and rows
- Use consistent surface, border, radius, and internal spacing.
- Player rows should align avatar, player name, and trailing status/action.
- Score rows should align rank, avatar, name, points/status.
- Avoid creating a different card style for every screen.

### Inputs and selectors
- Inputs must have clear labels or accessible names, visible boundaries, readable placeholders, and focus states.
- Round, turn-time, and player-count selectors should make the selected value unmistakable.
- Do not use placeholder text as the only label.

### Game-specific elements
- Letter tiles should be consistent in size, alignment, border/radius, and typography.
- The countdown should be visually prominent and readable; colour changes must not be the only indication of urgency.
- Player avatars and turn/ready/eliminated indicators should be consistent across gameplay and result screens.
- Word history should remain readable without competing with the current turn.

### Navigation and settings
- Use consistent back/navigation affordances.
- The Appearance setting must expose the theme choice clearly.
- Settings rows should have consistent icon placement, labels, trailing values/toggles, and separators.

## 7. Theme behaviour

The application must support light and dark themes throughout all screens, not only gameplay.

- Light theme is the default.
- Users can change appearance from Settings.
- Theme preference persists across navigation and application restarts.
- A theme change applies globally without requiring a page reload.
- Use semantic theme tokens/CSS variables so components do not each implement their own theme logic.
- Respect the system preference only as an initial preference if the product's existing implementation supports it; an explicit saved user choice takes precedence.
- Ensure text, icons, borders, cards, inputs, overlays, buttons, focus rings, and status indicators are theme-aware.
- Avoid hardcoded light-only or dark-only colours in component markup.

## 8. Responsive behaviour

- Start with the mobile reference and implement the narrow layout first.
- At larger widths, use available space intentionally: constrain content width, introduce columns or side panels only where they improve the experience, and maintain the same hierarchy.
- Keep gameplay-critical content visible and prioritised.
- Prevent horizontal overflow, clipped controls, and awkward wrapping.
- Test at a narrow phone width, a typical phone width, tablet width, and desktop width.
- Do not invent a desktop screen that contradicts the mobile design. The desktop layout is an adaptation of the same design system until a specific desktop reference is supplied.

## 9. Tailwind CSS implementation standards

Tailwind CSS is the required styling approach for `apps/web`.

- Use the Tailwind version and configuration already installed in the repository. Do not upgrade or reconfigure Tailwind as part of an ordinary feature task.
- Prefer Tailwind utility classes for layout, spacing, typography, borders, radii, shadows, and responsive behaviour.
- Use semantic CSS variables/design tokens for theme-dependent colours and surfaces, then expose them to Tailwind using the project's existing Tailwind setup.
- Use the project's established dark-mode strategy consistently. Do not mix `dark:` variants, custom theme classes, and ad hoc state checks without a deliberate documented reason.
- Avoid arbitrary values when an existing token or utility expresses the design.
- Do not use inline styles for values that belong in the design system.
- Extract a shared component or utility only when it has repeated use or a clear semantic purpose.
- Keep class lists readable; use the project's existing class-merging utility if one exists. Do not add a new dependency just to compose classes.
- Do not create a parallel CSS framework or introduce component-library styling that conflicts with this reference.

## 10. Frontend implementation checklist

Before implementing a screen:
- [ ] Read this document.
- [ ] Inspect the individual screen reference when its status is Available; otherwise consult the product overview and shared rules.
- [ ] Inspect existing pages, shared components, tokens, and theme implementation.
- [ ] Confirm the requested feature's behaviour from product requirements; do not infer game rules from sample screenshot content.

Before declaring a screen complete:
- [ ] Compare the rendered screen with the reference.
- [ ] Check light and dark themes.
- [ ] Check mobile and larger responsive widths.
- [ ] Check focus, hover, pressed, disabled, loading, empty, and error states where relevant.
- [ ] Check keyboard and screen-reader accessibility for interactive controls.
- [ ] Check that no unrelated screens or shared styles regressed.
- [ ] Report any intentional visual deviations and why they were necessary.

## 11. Handling missing or conflicting references

- If a screen has a direct reference, follow it.
- If a screen has no direct reference, reuse the closest established screen and shared components.
- If a product requirement conflicts with a visual detail in the screenshot, preserve the required behaviour and adapt the presentation minimally. Explain the conflict rather than silently changing product behaviour.
- If a requested change would materially redesign an established screen, ask for approval before doing so.
- Do not fabricate missing visual specifications or claim pixel-perfect compliance without comparing the rendered result.
