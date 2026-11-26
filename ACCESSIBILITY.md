# Universal Accessibility Blueprint (WCAG / Minerva Principles)

UHDG treats accessibility not as an afterthought or an external "overlay widget," but as a core architectural requirement. This document maps specific user needs to native, zero-bloat technical implementations—serving both as a public commitment and as a direct specification for AI-assisted development.

## Accessibility-by-Architecture Matrix

| User Need / Condition | Architectural & Technical Implementation | UI / UX Rule |
| :--- | :--- | :--- |
| **Blindness & Severe Visual Impairment** | Strict semantic HTML5 (`<main>`, `<nav>`, `<article>`, `<button>`), logical heading hierarchy (`H1`–`H3`), descriptive `alt` attributes, and ARIA live regions (`aria-live="polite"`) for dynamic data updates. | Full compatibility with screen readers (VoiceOver, TalkBack, NVDA) and refreshable **Braille displays** via clean DOM structure. |
| **Low Vision & Photosensitivity** | Relative typography units (`rem`, `em`) supporting up to 200%+ zoom without horizontal scroll; native support for OS dark mode and high-contrast themes via `@media (prefers-color-scheme)` and `@media (prefers-contrast)`. | No hardcoded pixel font sizes; no blinding pure-white backgrounds (`#FFFFFF`) when dark mode is requested by the OS. |
| **Color Blindness (Daltonism)** | Information is never conveyed by color alone. Status indicators (e.g., valid vs. expired medical certificate) pair color with explicit icons, patterns, and text labels. | Minimum contrast ratio of 4.5:1 for standard text and 3:1 for large text/UI components (WCAG AA/AAA). |
| **Deafness & Hearing Impairment** | Visual-first feedback for all system states; mandatory text transcripts or captions for any multimedia content. | No audio-only alerts or alarms without an accompanying visual or haptic notification. |
| **Motor & Dexterity Impairments** | Full keyboard navigability (`tabindex` order, visible `:focus-visible` outlines); generous touch targets (minimum `44x44px`) with adequate spacing. | No hover-only menus, no strict time limits on form completion, and single-tap alternatives to complex multi-touch gestures. |
| **Cognitive Load & Emergency Stress** | Progressive disclosure: critical emergency data (blood type, allergies, active therapies) is surfaced immediately in plain language; secondary technical details remain collapsed. | Short sentences, predictable layout across views, and consistent placement of primary actions. |

## Why No "Accessibility Overlays"?
Third-party accessibility toolbars often conflict with native assistive technologies and introduce external tracking scripts—violating UHDG's Zero-Knowledge and Privacy-by-Design principles. Relying on clean, standards-compliant code ensures the user's own OS and assistive tools remain in full control.
