# atLIB Web配信・リリース運用 Runbook

更新: 2026-09-29。2026-09-29の実測を現行構成の根拠とする。過去の `docs/GCP移管_対応レポート.md` は移管時の履歴であり、現在の公開経路の証明として使わない。

## 最初に読む：公開配信元

- `https://recruit.atlib.jp/` と `https://www.atlib.jp/recruit/` は、確認時点で Apache/2.4.68 (Debian) から同じHTML（変更前 Content-Length 12950、ETag一致）を配信。`https://atlib.jp/recruit/` は `https://www.atlib.jp/recruit/` へ301。
- GCP project: `atlib-corporate-site`、VM: `corporate-site-wp`、zone: `asia-northeast1-a`（2026-09-29 RUNNING）。`msp-zabbix/msp-frontend-server` は**別プロジェクト**であり接続しない。
- `sudo apache2ctl -S` 実測：本番SSL vhost `/etc/apache2/sites-enabled/production-le-ssl.conf`、`ServerName www.atlib.jp`、`ServerAlias atlib.jp recruit.atlib.jp www.recruit.atlib.jp`、`DocumentRoot /var/www/html`。`wp-test.atlib.jp` は別vhost `000-default-le-ssl.conf`。
- 採用HTML実体: `/var/www/html/recruit/index.html`。2026-09-29のnote反映後、`find` で **14295 bytes** を確認。画像: `/var/www/html/recruit/images/workstyle/atlib_note_banner_final.png`。WP File Manager上では `html/recruit/`。
- 管理バーに「WordPress staging」と表示されても、その表示だけで配信先を判定しない。今回WP File Managerでアップロードした画像が本番公開URLに表示され、SSHで本番HTML更新を確認した。ラベルの由来は未確認。
- Cloud Run `corporate-site` は存在するが、**今回の採用公開サイト更新先ではない**。各LPの配信元は個別確認する。

## 2026-09-29 noteバナー反映実績

ローカル原本 `C:\atlib\atlib-corporate-site-deploy\public\recruit\index.html` と `public\recruit\images\workstyle\atlib_note_banner_final.png` の2ファイルを、WP File Managerから画像先行→公開画像URL確認→HTML上書きの順に反映。公開採用ページでバナー表示を確認。リンク先 `https://note.com/atlib`。他LP・WordPress本体は変更しない。

## 標準：IAP SSH接続（実行成功）

Windows PowerShell:

```powershell
gcloud.cmd compute ssh corporate-site-wp `
  --project=atlib-corporate-site `
  --zone=asia-northeast1-a `
  --tunnel-through-iap
```

実測 `hostname=corporate-site-wp`、ログインユーザー `YoshihisaHagisaka`、ホーム `/home/YoshihisaHagisaka`。IAPなし直接SSHの可否は未検証。IAP SSHは管理者の接続経路であり、一般公開WebサイトにIAP認証を要求する意味ではない。

VM内での読み取り専用確認:

```bash
hostname; whoami; pwd
sudo apache2ctl -S
sudo grep -R -n -E 'DocumentRoot|ServerName|ServerAlias' /etc/apache2/sites-enabled/
sudo find /var/www -type f -path '*/recruit/index.html' -printf '%p %s bytes\n'
stat /var/www/html/recruit/index.html
stat /var/www/html/recruit/images/workstyle
```

## IAP SCP転送（コマンド準備済み、転送自体は未検証）

**別のPowerShell**で実行。公開領域へ直接上書きせず、まずSSHユーザーのホームへ転送。以下のローカルパスは今回のリリース専用コピーなので次回は対象ファイルに置き換える。

```powershell
gcloud.cmd compute scp `
  "C:\atlib\recruit-note-release\public\recruit\index.html" `
  "corporate-site-wp:~/index_upload.html" `
  --project=atlib-corporate-site `
  --zone=asia-northeast1-a `
  --tunnel-through-iap

gcloud.cmd compute scp `
  "C:\atlib\recruit-note-release\public\recruit\images\workstyle\atlib_note_banner_final.png" `
  "corporate-site-wp:~/atlib_note_banner_final.png" `
  --project=atlib-corporate-site `
  --zone=asia-northeast1-a `
  --tunnel-through-iap
```

転送後にサイズ・ハッシュ・内容・所有者/権限を確認。既存HTMLを日時付きバックアップしてから、画像→公開URLで画像検証→HTMLの順で配置。既存の所有者/権限を不用意に変えない。静的ファイル更新では通常Apache再起動不要。異常時はバックアップを戻し公開URLで復旧確認。**SCPの実転送・本番配置コマンドは未検証なので、初回はテストファイルで確認してから確定する。**

## 毎回の配信先確認・公開検証

```powershell
curl.exe -I https://recruit.atlib.jp/
curl.exe -I https://www.atlib.jp/recruit/
curl.exe -I https://www.atlib.jp/recruit/index.html
```

HTTP status、Server、ETag、Last-Modified、Locationを記録。Serverヘッダーだけで全インフラを断定しない。管理画面・実ファイル・公開URLを突合。公開後は画像GET、HTMLのリンク、PC/モバイル表示、必要ならフォームを確認する。無関係なローカル未コミットファイルを一括commit/deployしない。

## Cloud Runの今回の保留状態

旧Revision `corporate-site-00005-fbg` が100%トラフィック。noteバナー2ファイルを旧イメージにCOPYした `corporate-site:recruit-note-20260929` のCloud BuildはSUCCESS。新Revision `corporate-site-00006-xud` は `--no-traffic --tag=recruit-note-preview`、Ready=True、0%。タグURLの `/recruit/` は404、Host上書き試験もGoogle側404。**採用サイト反映のためにCloud Runのトラフィックを切り替えない。** 用途と影響を調査するまでタグ・Revisionを削除しない。

## 未確定

WP管理バーのstaging表記の由来、各LPごとの配信元、Cloud Runの現在の役割、SCP実転送、Git mainと手動反映したHTML/画像の同期。これらを確認済みとして扱わない。


---

## 2026-10-05 Corporate Web 共通セキュリティ Canonical

### 適用範囲

本項は `corporate-site-wp` の本番 Apache HTTPS VirtualHost を利用する Corporate Web の共通セキュリティ設定を記録する。

対象環境:

- GCP project: `atlib-corporate-site`
- VM: `corporate-site-wp`
- zone: `asia-northeast1-a`
- Apache config: `/etc/apache2/sites-available/production-le-ssl.conf`
- ServerName: `www.atlib.jp`
- ServerAlias: `atlib.jp`, `recruit.atlib.jp`, `www.recruit.atlib.jp`
- DocumentRoot: `/var/www/html`

同一 HTTPS vhost / DocumentRoot 配下へ配置される静的LPは、HTML個別実装ではなくApacheの共通レスポンスヘッダーを継承する。

SEO / AIO（canonical、OGP、JSON-LD、meta等）は各LPのコード側で管理する。API、CORS、認証、rate limit、入力検証等は各アプリケーション側の責務とする。

### 本番適用済み HTTP Security Headers

2026-10-05時点で以下を本番適用し、公開レスポンスで確認済み。

```apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
```

Apache `headers_module` も有効化済み。

適用時に以下を確認した。

```bash
sudo apache2ctl configtest
sudo systemctl reload apache2
systemctl is-active apache2
sudo apache2ctl -M | grep headers
```

実測結果:

- Apache config: `Syntax OK`
- Apache: `active`
- `headers_module (shared)`

### HSTS導入前のHTTPS確認

`includeSubDomains` 適用前に、把握している現存ホストについてHTTPS/TLSを実測した。

確認対象:

- `atlib.jp`
- `www.atlib.jp`
- `recruit.atlib.jp`
- `www.recruit.atlib.jp`
- `wp-test.atlib.jp`
- `apps-dev.atlib.jp`
- `apps-first.atlib.jp`
- `cashflow.atlib.jp`
- `ppap-upload.atlib.jp`
- `topology.zabbix.atlib.jp`
- `zabbix-admin.atlib.jp`
- `files.atlib.jp`
- `portal.atlib.jp`
- `sales.atlib.jp`

全対象でHTTPS接続が成立し、curl `ssl_verify_result=0` を確認した。HTTP statusは用途により200 / 301 / 302 / 401 / 403 / 404を含むが、TLS検証はいずれも正常だった。

HSTS `preload` は現時点では採用しない。

### `zabbix.atlib.jp` の整理

旧 `zabbix.atlib.jp` はSquarespace DNSのAレコードでZabbix VMの外部IP `34.85.69.73` を直接参照していた。

一方、現行FirewallではVMの80/443はGoogle Load Balancer系レンジからのみ許可されており、一般インターネットからのHTTP/HTTPSはtimeoutする構成だった。

現行Zabbix管理経路は以下。

`zabbix-admin.atlib.jp` → HTTPS Load Balancer → IAP → `zabbix-admin-bes` → `zabbix-server`

`msp-iap-urlmap` に `zabbix-admin.atlib.jp` は存在するが、`zabbix.atlib.jp` は存在しないことを確認した。

このためVMの80/443を再公開せず、不要となっていたSquarespace DNSの以下のレコードを2026-10-05に削除した。

```text
Type: A
Host: zabbix
Data: 34.85.69.73
```

削除後、`Resolve-DnsName zabbix.atlib.jp -Type A` でAレコードが返らないことを確認した。

`zabbix-admin.atlib.jp` および `topology.zabbix.atlib.jp` は削除対象ではない。

### 公開レスポンス検証

以下で共通ヘッダーの本番配信を確認済み。

- `https://www.atlib.jp/`
- `https://www.atlib.jp/infravision-partner/`
- `https://www.atlib.jp/web-development-partner/`

3ページすべてでHTTP 200と以下を確認した。

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

また `atlib.jp`、`www.atlib.jp`、`recruit.atlib.jp`、`www.recruit.atlib.jp` でもHSTSヘッダーの配信を確認済み。

### Business Web / 今後のLP

Business Webを同じ `www.atlib.jp` のApache HTTPS vhost / `/var/www/html` 配下へ公開する場合、上記HTTP Security Headersを継承する。

Business Web側ではSEO / AIOとアプリ固有セキュリティを管理し、同じ共通ヘッダーをHTMLへ重複実装しない。

ただし、配置先が同じDocumentRootであることだけを根拠に継承済みと判断せず、公開後に実レスポンスを確認する。

### 意図的に未適用の設定

以下は全サイト共通設定として現時点では適用しない。

- `Content-Security-Policy`
- `X-Frame-Options`
- HSTS `preload`

CSPはインラインJavaScript/CSS、外部サービス、各LP/Business Webへの影響を棚卸ししてから設計する。

`X-Frame-Options` はiframe/埋め込み要件を確認してから判断する。

HSTS `preload` は通常のHSTSより影響および解除コストが大きいため、別途判断する。

### バックアップ / ロールバック

HSTS導入前に以下のバックアップを作成した。

`/etc/apache2/sites-available/production-le-ssl.conf.bak-20261003-hsts`

Apache設定変更時は必ず `apache2ctl configtest` 成功後に `systemctl reload apache2` を実施する。構文エラー時はreloadしない。

障害時はバックアップまたは直前の正常設定へ復元し、`configtest` 後にreloadして公開レスポンスを再確認する。

### 運用上の重要事項

Corporate Webの共通HTTPセキュリティ設定をLPごとに再実装しない。

新規サブドメインを追加する場合、`Strict-Transport-Security: max-age=31536000; includeSubDomains` が既に運用されていることを前提とし、**公開開始時点から有効なHTTPS/TLSを必須とする**。

`Permissions-Policy` により現在 `camera`、`microphone`、`geolocation` を無効化している。将来これらのブラウザ機能を必要とするWeb機能を公開する場合は、共通ポリシーを事前に再評価する。

Apache / DNS / Load Balancerの構成変更時は、本RunbookとGit履歴を確認してから作業する。


## 2027-01-01 main と稼働イメージの統合（source reconciliation）

本番参照点: corporate-site-pr87-8ab50ca6 / sha256:8ab50ca693c39658504a5db5c41812b53c9b678d9029bbb7baa5f05418831199 (Owner確認、100%、Security Gate PASS)。[PR87本番受入](https://github.com/yoshihisahagisaka/atlib-corporate-site/pull/87#issuecomment-8275007705) と [整合確認](https://github.com/yoshihisahagisaka/atlib-corporate-site/pull/87#issuecomment-8275701728) を参照。

- PR87固定HEAD 2fe186d0ed44d33e01b0dad6e50180696f615d25 の系統を基に、[PR67本番PASS](https://github.com/yoshihisahagisaka/atlib-corporate-site/pull/67#issuecomment-7031958754) の固定source 214450dd5edfb136338e7c1166628f70d0645dc5 から欠けていたSECU:MIE暫定ページ3ファイル（実測blob一致）、受付・Slack通知コードと回帰テストを統合候補に復元する。PR75 signed mirrorなど未公開の別レーンは含めない。古いAlpine edgeのDockerfileは取り込まない。
- PR84の業務KAIZEN入口3ファイルは実測image blobとGit blobのCRLF変換後一致を確認。GitはLF正本、配信差分は実際のpreimageを基準にする。
- package.json は稼働イメージがPR67旧版、Gitが後続のテスト用scripts追加版。dependencies/devDependencies/overridesその他は同一、package-lock.json は実測差分なし。Gitのテスト登録を維持する。
- IT経営KAIZEN v44は[既存private staging契約](it-management-kaizen-service-host-release-20261123.md)を維持。Git public/it-management-kaizen/index.html は private staging入力。旧WWWの実測blob 23d60be681177d3f848be14d3e6e2b18400ab470 は旧main f90e812406eb2b799b2366dd5396c0007afd06ff と PR74 a7c14308a01da253d4842266ed3d9f94ac0bcb29 の既存Git blobに完全一致。専用ホストの資産4件がWWW publicにないことは意図した隔離であり、消去・WWWへの配備は禁止。dist/service-content/it-management-kaizen が配信先。
- Gitソースと完成imageの物理配置・改行・開発用scripts違いを区別する。mainの全体Dockerfileをそのまま本番へ再配備することは禁止。今後は稼働digestを起点とした承認済みoverlayのみ、現行公開境界・固定Security Gateを維持する。
- この追記はソース統合候補の記録。現行の抽出済みdistとの局所コンパイル照合と既存回帰の結果をPRに登録してからmain統合する。新コンテナBuild、Scan、Deploy、Traffic、IAM/Secret/DNS変更は行わない。

### Source gate 差分の判定（候補、2027-01-01）

- Owner local TypeScript emit と private staging は成功。抽出済み dist 36件と生成 dist 36件のうち34件が完全一致、欠落・追加なし。差分は `middleware/sitePublication.js.map` と `server.js.map` の2件のみ。各対応する実行JSを含む全非mapファイルは完全一致。PR79の既存契約は稼働イメージへの検証済みJSブロックのoverlayであり、古いデバッグ用source mapのmapping差分を実行コード差分と区別する。非map一致およびmapの実ファイル対応を再確認し、map差分は記録して残す（全36件のバイト一致とは表現しない）。
- `site-publication-http.test.cjs` の旧noteバナー・旧応募フォームの期待値は、PR65以降の採用リニューアル・PR86公開済みOGP・Indeed応募導線に合わせる。PR73で非公開と確認したパートナーLPは404を期待。旧APIの署名なし送信拒否・同意境界、SECU:MIE・他Host境界の検査を維持。公開HTML/実行コードの修正は行わない。
- 実行ログ `/tmp/corporate-pr88-src.8R6LLx` の成功済みコンパイル、依存関係・生成物とテスト証跡を再利用し、差分は既存HTTPテストとmap対応のみ再評価する。未確認のテスト結果をPASSとしない。最終受入はPR #88に記録する。
