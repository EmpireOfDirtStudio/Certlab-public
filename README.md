# CertGuard

Single-purpose B2B compliance and expiration tracking SaaS—launching with independent **Med Spas** and engineered on one shared core (~80% reusable) to expand across Tier 2 verticals.

## Folder Layout

```text
certguard/
├── app/            # Shared core app (desktop PWA + mobile web)
├── storefronts/    # Niche presets, vocabulary & landing copy (med-spa first)
├── docs/           # Executive presentation deck & concept briefs
├── README.md
└── .gitignore
```

## Branches

* `main` — stable, demo-ready branch (merge via Pull Request)
* `dev` — active integration branch
* `feat/medspa-mvp` — current V1 build branch

## Remotes

* `origin` — Private GitHub repo (`https://github.com/EmpireOfDirtStudio/certguard.git`)
* `bookie` — Shared self-hosted repo (`https://git.bookielounge.online/Porterivxx/CertGuard.git`)

### Quick Sync Commands

```bash
# Push a branch to GitHub
git push origin dev

# Push a branch to Bookie's Git server
git push bookie dev

# Pull updates from Bookie's Git server
git pull bookie dev
```

## Documentation & Deck

* **Training & Quick-Start Guide:** `docs/training-guide.md` — full walkthrough of every functional screen, accessibility mode, and demo flow.
* **Executive Deck:** Open `docs/certguard-executive-deck.html` in Chrome or Edge for the full 10-slide widescreen deck (works offline with the bundled cover photo).
