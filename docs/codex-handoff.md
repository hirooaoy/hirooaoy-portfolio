# Codex Handoff

Last updated: 2026-03-22

## Current Snapshot

This repo is the source of truth for continuing work from another machine.

Latest in-progress product/content changes:

- Added a new case study route at `/adobe-acrobat-redesign`
- Split Adobe Acrobat into two homepage entries:
  - `Adobe Acrobat • AI artifacts`
  - `Adobe Acrobat • Redesign`
- Added a comparison-slider thumbnail component for the Adobe Acrobat redesign card
- Added direct `href` values for homepage project cards
- Swapped Stampbook from video thumbnail treatment to a static image thumbnail
- Renamed the Adobe Acrobat case-study title to `Adobe Acrobat • AI artifacts`
- Added new public assets for the Acrobat redesign and Stampbook

## Main Files

- `app/page.tsx`
- `app/adobe-acrobat/page.tsx`
- `app/adobe-acrobat-redesign/page.tsx`
- `app/components/project-comparison-thumbnail.tsx`

## Validation Status

Verified on 2026-03-22:

- `npm run build` passes
- `npm run lint` does not pass yet

Current lint issues are not caused only by this handoff snapshot. They include:

- `app/components/glitch-title.tsx`
  - `react-hooks/set-state-in-effect`
- `app/page.tsx`
  - `react-hooks/set-state-in-effect`
  - a few `react/no-unescaped-entities`
  - a few unused-variable warnings
- Several case-study pages still have `react/no-unescaped-entities`

## Resume Checklist

On another computer:

1. `git clone` the repo, or `git pull` if it already exists
2. `npm install`
3. `npm run dev`
4. Open `/adobe-acrobat-redesign` and the home page to review the latest snapshot
5. If using Codex, ask it to read this file before making changes

## Suggested Next Work

- Clean up the existing lint issues
- QA the new comparison thumbnail on mobile and desktop
- Review whether the homepage spacing and copy should be tightened further
- Decide whether Stampbook should keep the static thumbnail or regain motion
