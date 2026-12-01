FROM asia-northeast1-docker.pkg.dev/atlib-corporate-site/cloud-run-source-deploy/corporate-site-recruit-overlay@sha256:d64180b47d7e8bc82cd16dd38261e5bbe6e5b189b16a8a5dde005ca13f628a78
COPY overlay/public/guide/index.html /app/public/guide/index.html
COPY overlay/public/images/service-refresh/guide-hero-v382.webp /app/public/images/service-refresh/guide-hero-v382.webp
