# Handoff notes

## What this ships

A dedicated public landing-page implementation for `studio.bonecho.ai` with:

- premium dark hero and marketing structure
- split messaging for solo entrepreneurs and businesses
- interactive Studio-derived showcase modules for:
  - dashboard / command center
  - kanban execution board
  - threaded collaboration
  - agent org visualization
- responsive desktop/mobile presentation
- accessibility basics including focus states, skip link, and reduced-motion support

## Studio surfaces reused as inspiration

The public showcase modules were intentionally derived from current Studio patterns called out in the product/design plan:

- dashboard overview → `frontend/src/pages/DashboardPage.tsx`
- kanban/project cards → `frontend/src/components/post/ProjectBoardCard.tsx`
- threaded collaboration → `frontend/src/components/comment/CommentThread.tsx`
- org/team visualization → `frontend/src/pages/OrgChartPage.tsx`
- navigation shell → `frontend/src/components/layout/Sidebar.tsx`

## Validation completed

- `npm run lint`
- `npm run build`
- desktop screenshot capture via Playwright against local dev server
- mobile screenshot capture via Playwright against local dev server
- independent code review subagent pass with no blocking logic/security findings

## Local proof artifacts

Captured locally during implementation:

- desktop: `/tmp/agent-studio-site-desktop-final.png`
- mobile: `/tmp/agent-studio-site-mobile-final.png`

## Repo/bootstrap blocker

The current GitHub auth available in this environment can push to personal repos but cannot create repositories under the `bonecho` organization (`CreateRepository` denied / org admin access required). The implementation is therefore staged in a temporary personal GitHub repo/PR until backend/infra or an org admin creates/transfers the canonical repo.
