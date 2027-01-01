# Accessibility and launch verification

Target WCAG 2.2 AA for the public gallery. This is an incremental review, not a declaration of full conformance. Keep the existing editorial design, BG/EN routes and theme tokens.

## Initial accessibility review

2027-01-01: read-only desktop accessibility-tree inspection of the public homepage, gallery, one two-photo item and Contact. Gallery filters, localized navigation and labeled controls were present. Opening the existing lightbox focused its close button; Escape closed it and returned focus to the image trigger. The public inquiry service was disabled, so live sending was not exercised. Only two actual gallery items were present at the time.

Code review found a manually trapped mobile overlay whose surrounding page remained available to assistive technology; the mobile trigger could reference a missing menu; closing on desktop resize was not handled. Sticky header height could also obscure anchor targets. Contact field borders reused very subtle decorative rules.

### Changes in the first accessibility PR

- Use a native modal dialog for mobile navigation, as for the image viewer. Escape, explicit close and route changes close it; resizing to desktop closes the modal and returns focus to a visible navigation link. The dialog scrolls on short screens and its open state prevents background scrolling. The trigger controls a stable dialog ID; links inside have current-page/location semantics.
- Add a default visible keyboard-focus indicator, but retain specialized component focus styles. Account for the measured sticky header (including wrapped promotions) when scrolling; allow the header to scroll away in short/zoomed viewports (up to 480px tall).
- Give language links meaningful accessible names in their own languages; show the current language with an underline, and enlarge language/theme/menu hit areas.
- Use a separate control-border token rather than darkening the decorative rules. Based on the actual RGB values, enabled Contact field borders contrast at 4.16:1 (light) and 3.67:1 (dark) against their field backgrounds, versus 1.15:1 and 1.63:1 before. Both exceed the 3:1 non-text contrast target for a visible control boundary. Disabled controls are not included. Text and control contrast have regression tests.
- Clearly indicate required fields; keep form feedback outside the busy fieldset so status updates can be announced. Do not change validation, abuse prevention or delivery.

## Manual acceptance

Before merging/releasing, exercise the preview and real content (320/375/768px and desktop, both locales, light/dark, keyboard and touch, zoom to 200% and 400%/320px reflow as applicable).

- Tab to the skip link and activate it; focus moves to main and is not hidden by header. Repeat with an active promotion and wrapped text; keyboard focus must stay visible.
- Mobile menu: open with keyboard, verify visible close-button focus, Tab/Shift+Tab cannot reach page content behind the dialog, Escape and close restore focus, navigate to each page and switch language, resize with menu open, scroll menu in short landscape viewport. Background must be inert to screen readers, not only clicks. Confirm all controls remain reachable.
- Gallery: keyboard filters, grid/index toggle, 13+ and 25+ eligible items for pagination, range announcements, current page, Back/Forward, direct filtered URL and both language switches.
- Detail: image thumbnails, dialog, keyboard arrows, Escape and focus restoration; read titles and photo descriptions with a screen reader. Test VoiceOver/Safari as well as a Chromium browser where possible.
- Contact: with approved test-mode preview credentials only, verify label association, visible required labels, keyboard order, focus, inline validation, Turnstile loading/expiry and success/error feedback; never send to real customers. Test general/item inquiry and long messages.
- Review landmarks, heading hierarchy, text resizing, contrast, overflow, reduced motion, link/control names and alt text. Run an automated axe/Lighthouse check on representative pages where available; automated scans do not replace manual checks.

## Dependencies between launch work

CWV: measure production/preview mobile and desktop on home, gallery, representative detail and Contact. Focus on observed loading/layout/interaction bottlenecks (including the asynchronously inserted optional promotion when enabled; external fonts; photo candidate sizes; and third-party script only on the enabled inquiry form). Keep discussion and verification in [PERFORMANCE.md](PERFORMANCE.md); do not introduce monitoring services without approval.

Content SEO: review real localized Sanity content and image descriptions using [SEO.md](SEO.md). On the public site reviewed above, the Blue Bar Stud Earrings detail had a meta title describing red earrings, and the homepage contained sample hero/story text. Correct editorial values in Studio with the owner rather than creating fake product facts or publishing silently. Review localized image alt support before adding any backward-compatible CMS fields.

References: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum), [Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
