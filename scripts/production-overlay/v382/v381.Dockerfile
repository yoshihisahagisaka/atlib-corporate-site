FROM asia-northeast1-docker.pkg.dev/atlib-corporate-site/cloud-run-source-deploy/corporate-site-recruit-overlay@sha256:2ea0fed9c7b060cfe92060a7c2616a825e71b2ca9829cf8c4f30cd3faa79f339

RUN apk add --no-cache --upgrade     busybox=1.37.0-r32     busybox-binsh=1.37.0-r32     ssl_client=1.37.0-r32     openssl=3.5.9-r2     libcrypto3=3.5.9-r2     libssl3=3.5.9-r2
