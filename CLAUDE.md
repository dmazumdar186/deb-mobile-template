# {{APP_SLUG}} — Per-App Instructions

This app is scaffolded from `C:\Users\deban\dev\mobile-apps\_template\` (version: see `.template-version`).

This `CLAUDE.md` is a placeholder. After Phase 1 ships locally, run `/init` inside this repo to regenerate it from the real code (per Nick Saraev's transcript chapter 11 + the `directives/mobile_apps/app_design.md` directive).

## Workspace anchors

- **Workspace root**: `c:\Users\deban\OneDrive\Documents\AntiGravity Project Space`
- **Directives**: `directives/mobile_apps/`
- **Skill**: `/mobile-app`
- **App spec**: `APP_SPEC.md` in this repo — produced by the design directive before Phase 1

## Workflow gate

Always run `/mobile-app preflight` before adding features. Preflight checks Node, EAS, Apple/Play enrollment status, and required `.env` keys.
