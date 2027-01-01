# ADR 0008: Consume Lu’s Design directly

## Status

Accepted by the owner. Supersedes [ADR 0006](0006-gooncave-design-tokens.md).

## Decision

Use an immutable GitHub archive of [Lu’s Design](https://github.com/lu-scot/lus-design)
and commit the npm lockfile. The package is distributed through GitHub. A fresh
build needs no checkout of a sibling repository and no GitHub credentials.
Review and test a new revision before updating the dependency.

Keep the operating system theme, the orange accent and both languages. The shared
library supplies the palette, controls, dialogs and interaction states. Keep routes,
screen layout, search, data, keyboard measurements, media playback and downloads
in the app. Video and audio use browser controls.

Keep the confirmation role and translated labels. Leave Enter to the focused
button. Concurrent questions wait their turn and dismissals never accept.
When the browser supports CloseWatcher, platform Back dismisses the active
question before navigating. History navigation cancels all remaining questions.
The add panel uses a modal sheet so the keyboard cannot reach the page behind it.

## Alternatives and consequences

Copying styles or components again would require applying fixes separately in
each app. Following the main branch would change builds without a review.
The pin requires a deliberate update, including clean installation, tests and a
comparison on narrow and wide screens in both themes. Revert the dependency
and its consumers together to roll back. No stored data or server API changes.

## Build and verification

The first migrated production build increased compressed JavaScript from
129 to 166 kB and CSS from 7 to 30 kB. JavaScript exceeded Vite’s 500 kB
uncompressed warning threshold. The agent chose to keep confirmations in
the initial bundle, pending owner confirmation. An open page can still ask
a question when a newer deployment has replaced its assets on the server.
The update watcher defers reloading while a prompt, panel or editor is in use.

Run `npm ci`, `npm test` and `npm run build` in `frontend/`. The frontend
suite checks for local copies of form controls, dialogs and theme tokens.
It also exercises file selection, keyboard dismissal, queued confirmations,
progress, radio choices, playback controls and live theme changes.
