# PR #82 — v3.8.2 release decision

Status: accepted Staging candidate; Production promotion pending.

- Scope: guide HTML, page-specific CSS, hero WebP; 31 request rows, original destinations and JSON-LD preserved. Other pages, API, Node binary and npm dependencies unchanged.
- Authority: v3.7 ledger HEAD `5382eece00ce46002e06d805fdfa2d3512779212`; approved v3.7 Production `corporate-site-00070-kic`. Historical v3.7 manifest retained. Successor recipes and exact hashes: `scripts/production-overlay/v382/manifest.json`.
- v3.8 initial build `0ea06c4b-168a-4328-b7e6-c0b376836b8f`: 3 scan findings, not promoted. v3.8.1 pinned BusyBox/OpenSSL families (6 packages), OS scope and application inventory PASS, scan zero. v3.8.2 hero-only delta 2 files, OS/runtime unchanged, scan zero. Final Staging `corporate-site-staging-00048-sov`, digest `asia-northeast1-docker.pkg.dev/atlib-corporate-site/cloud-run-source-deploy/corporate-site-recruit-overlay@sha256:09f17b72a92e906d7a0770f0103659de1abea02d080b000e306e2ca8340311e4`.
- Owner final design acceptance; guide regression 16/16; HTTP headers 8/8; existing traffic preserved. Browser: 19 PASS, 2 contact cases PASS_WITH_TURNSTILE_DEFERRED (existing approved Staging exception); guide 7 widths PASS. Mobile Lighthouse 85/89/85, median 85, minimum gate 70 PASS. Evidence: `evidence-v382-20261202-012742-304` (Windows).
- Cloud Shell evidence: `~/corporate-guide-v38-20261201150305`, `~/corporate-guide-v381-20261201154041`, `~/corporate-guide-v382-20261201160309`.
- Promote immutable final image only. Existing v3.7 retained for emergency rollback; it has the identified OS package versions, so rollback is temporary and requires remediation. Production contact smoke and release ledger completion pending. Full-source rebuild/merge remains outside this release.
