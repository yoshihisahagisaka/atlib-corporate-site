# Reuse the serving corporate image; do not rebuild the rest of the site.
ARG BASE_IMAGE
FROM ${BASE_IMAGE} AS checked
USER root
RUN node -e 'const fs=require("node:fs"),crypto=require("node:crypto"),a=require("node:assert/strict"); const root="/app/public/business-web/"; for (const [name,sha] of Object.entries({"self-check/index.html":"4b717a9cc201ca756b1161ddbf6319b6a7c9bbd20a07b9c22b44d20c34162ae6","self-check/self-check.js":"fb363ad6edc61e12e3370882e1aa80a282fc189c018248a4eaf561156721735b","self-check/self-check.css":"62de896ea91394128e47ea22b59446f3046008e610f8715dc90e0a4cf7ebec9f","assets/gyomu-kaizen-logo.png":"84cb055c64fc53d8c311ee3dec3e1f52c30fa29af3407ae78b2ab64b5150e48f"})) a.equal(crypto.createHash("sha256").update(fs.readFileSync(root+name)).digest("hex"),sha,"STOP: baseline mismatch "+name); console.log("BUSINESS_GUIDE_BASE=PASS");'
COPY public/business-web/self-check/index.html public/business-web/self-check/self-check.js public/business-web/self-check/self-check.css /overlay-out/
RUN chmod 0644 /overlay-out/* && node --check /overlay-out/self-check.js

FROM ${BASE_IMAGE}
ARG BASE_IMAGE
ARG SOURCE_REVISION
LABEL org.opencontainers.image.revision=$SOURCE_REVISION com.atlib.overlay.base=$BASE_IMAGE
COPY --from=checked /overlay-out/index.html /overlay-out/self-check.js /overlay-out/self-check.css /app/public/business-web/self-check/
RUN node --check /app/public/business-web/self-check/self-check.js && node -e 'const fs=require("node:fs"); for(const file of ["index.html","self-check.js","self-check.css"]) fs.accessSync("/app/public/business-web/self-check/"+file,fs.constants.R_OK);'
