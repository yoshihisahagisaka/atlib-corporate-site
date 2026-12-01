FROM asia-northeast1-docker.pkg.dev/atlib-corporate-site/cloud-run-source-deploy/corporate-site-recruit-overlay@sha256:f6c78808fcbc36dabaf6e3b43892e5c2e9b47dd4db16edc143462741d03095ed
COPY overlay/public/guide/index.html /app/public/guide/index.html
COPY overlay/public/css/service-guide-v38.css /app/public/css/service-guide-v38.css
