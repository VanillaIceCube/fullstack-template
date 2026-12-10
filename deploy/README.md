# 🐳 FullStackTemplate deployment

[Local development](#-local-development) · [Production releases](#-production-releases) · [Verification and recovery](#-verification-and-recovery)

<a id="scope-and-ownership"></a>

## 🧭 Scope and ownership

FullStackTemplate owns the local Docker profiles and an example production configuration for adopting apps. Infrastructure owns the shared gateway, TLS and release launcher. The template has no active `env-prod` branch.

<a id="-structure"></a>

| File or folder | Purpose |
| --- | --- |
| [`.env.example`](.env.example) | Local defaults to copy into the private `deploy/.env` file. |
| [`compose.hotswap.yml`](compose.hotswap.yml) | Source mounts and live reload over HTTP. |
| [`compose.yml`](compose.yml) and [`nginx.conf`](nginx.conf) | Locally built images behind an HTTPS proxy. |
| [`production/`](production/) | Production Compose file, app policy and shared release tools. |
| [`tests/`](tests/) | Release, configuration and database integrity checks. |

## 💻 Local development

Choose hot-swap Docker for editing source or standalone HTTPS for testing built images. Run the commands below from the repository root. Both Docker profiles read `deploy/.env`, set the hosts, origins, and trusted proxy addresses, and bind the same SQLite file with `create_host_path: false`. A direct Django run reads `backend/.env` and supports its own database path. Initialize missing files before starting either profile. If the database path is a directory, inspect it before continuing.

```powershell
if (-not (Test-Path deploy/.env)) { Copy-Item deploy/.env.example deploy/.env }
if (-not (Test-Path deploy/db.sqlite3)) { New-Item -ItemType File -Path deploy/db.sqlite3 }
if (-not (Test-Path deploy/db.sqlite3 -PathType Leaf)) { throw "deploy/db.sqlite3 must be a file; inspect any directory before continuing." }
```

<a id="local-docker-with-applicationlocalhost"></a>

### Local Docker with `fullstacktemplate.localhost`

After [preparing the local files](#-local-development), start both services and migrate the database.

```powershell
docker compose --env-file deploy/.env -f deploy/compose.hotswap.yml up --build -d
docker compose --env-file deploy/.env -f deploy/compose.hotswap.yml exec -T backend python manage.py migrate
```

Open `http://fullstacktemplate.localhost:3000`; the backend is
`http://fullstacktemplate.localhost:8000`. Both ports bind to localhost. Override them
with `FULLSTACKTEMPLATE_DEV_FRONTEND_PORT` and `FULLSTACKTEMPLATE_DEV_BACKEND_PORT`
in `deploy/.env`. The frontend API URL, CSRF/CORS origins and MCP origin follow
those ports. Vite listens on its container interface with `HOST=0.0.0.0`.

This profile mounts both source trees, runs Uvicorn/Vite autoreload, forces debug
mode and trusts no forwarded proxy headers. It supplies a stable development-only
signing-key fallback when the local key is blank. Production requires its own key.
No certificate, Nginx or shared local ingress is needed.


### Standalone HTTPS and image checks

Use the [same local files](#-local-development) for HTTPS. Stop the hot-swap stack before switching profiles.

Set a nonblank private `DJANGO_SECRET_KEY` in `deploy/.env` for stable sessions.
Install `mkcert`; reuse existing certificates or create the first local pair:

```powershell
New-Item -ItemType Directory -Path certs -Force | Out-Null
mkcert -cert-file certs/origin.pem -key-file certs/origin.key "fullstacktemplate.localhost" localhost 127.0.0.1 ::1
docker compose --env-file deploy/.env -f deploy/compose.yml up --build -d
docker compose --env-file deploy/.env -f deploy/compose.yml exec -T backend python manage.py migrate
```

Open `https://fullstacktemplate.localhost`. Install your local mkcert CA if the browser
does not trust the certificate. Certificates stay in ignored `certs/`.
Compose builds the existing production Dockerfiles from this checkout using
local `:latest` image names. The frontend API build argument is blank for
same-origin requests. Production selects immutable image digests independently.

Only the proxy publishes HTTP 80 and HTTPS 443, both on localhost. Backend and
frontend publish no host ports; direct HTTP access belongs to the development
profile. The frontend shares a network with the proxy. The backend uses an
internal private proxy network and separate outbound network, trusting only the
proxy's exact address `172.30.90.2`. Bind mounts require existing files/directories
and never auto-create a SQLite directory, certificate directory or proxy file.

For a second local stack, set these app-specific values in `deploy/.env`:

```env
FULLSTACKTEMPLATE_HTTP_PORT=8080
FULLSTACKTEMPLATE_HTTPS_PORT=8443
FULLSTACKTEMPLATE_HTTPS_ORIGIN=https://fullstacktemplate.localhost:8443
```

Update `HTTPS_ORIGIN` whenever changing the HTTPS port. This origin drives HTTP
redirects, password-reset links, OAuth/MCP metadata and trusted CSRF/CORS origins.
Nginx preserves the browser's Host port and relative slash redirects.
`FULLSTACKTEMPLATE_CERTS_DIR` selects another existing certificate directory; relative
paths resolve from `deploy/`. Private subnets differ per app so all three stacks
can coexist. If another local network conflicts, review this app's subnet,
proxy/backend addresses and exact proxy trust together in Compose.

<a id="routing-and-persistence"></a>

<a id="-configuration-and-routing"></a>

### Configuration and routing

Compose sets local origins. The example selects console email. Reset messages stay in
local logs unless you explicitly configure a real backend. Keep real credentials
in ignored `.env`; never add them to `.env.example`.

Both profiles override their own URL, database and proxy settings. Direct HTTP
trusts no proxy; HTTPS trusts the exact private Nginx address. Nginx replaces
client-supplied forwarded metadata with its actual TLS scheme/client address and
clears forwarded-host headers. Routes are consistent across apps:

- `/mcp` and `/.well-known/*` reach the backend; MCP streaming is unbuffered.
- `/api/*`, `/auth/*`, `/admin/*` and Django admin/DRF static files reach the backend.
- Frontend pages and deep links reach the frontend image.

API, auth, admin, MCP and discovery responses carry `Cache-Control: no-store`.
The upstream read timeout is 120 seconds. WebSocket upgrade headers are sent only
for actual upgrade requests. Official Nginx startup expands only
`LOCAL_SERVER_NAME` and `LOCAL_HTTPS_ORIGIN`; Nginx request variables remain intact.
Production ingress, Cloudflare, certificates and trust remain Infrastructure-owned.


### Local persistence and troubleshooting

Both profiles persist SQLite at `deploy/db.sqlite3`. Never replace existing data
with an empty file. If Docker previously created a directory there, stop the
stack and inspect/back up its contents before correcting the bind. Production
uses the approved application database bind and writer checks;
review managed-database adoption before adding backend replicas.

```powershell
docker compose --env-file deploy/.env -f deploy/compose.hotswap.yml ps
docker compose --env-file deploy/.env -f deploy/compose.hotswap.yml logs --tail 100 backend frontend
docker compose --env-file deploy/.env -f deploy/compose.hotswap.yml down
```

Stop the other profile before switching; both mount the same SQLite file. Use
the matching Compose filename for every command. Recreate containers after env
changes with `up -d --force-recreate`; a restart does not reload env files.
If needed, add `127.0.0.1 fullstacktemplate.localhost` to your local hosts file.

<a id="vite-build-interface"></a>

<a id="-mcp-integration"></a>

### MCP integration

Set `DJANGO_MCP_ENABLED=1` in `deploy/.env` and recreate the backend container. The running frontend discovers the backend’s MCP profile when the page loads.

To connect ChatGPT, use a publicly reachable HTTPS origin or tunnel. Match the issuer, allowed host and CSRF origin to that URL, and use a local test database and client registration. [MCP setup](../backend/apps/mcp/README.md)

### Development dependency reproducibility

Build from the `backend/` and `frontend/` contexts. Each Dockerfile in their `docker/` subdirectories has a matching `.dockerignore` whose paths are relative to the context. Update the production and development image digests together and verify them with a disposable build. When updating uv, verify its wheel hashes for every platform in the pinned Python image. [Backend Dockerfiles](../backend/docker/) · [Frontend Dockerfiles](../frontend/docker/)

Restart the backend after changing `uv.lock`. The development container runs `uv run --locked` against `/opt/venv`, outside the source mount. Development uses Uvicorn. Production selects Uvicorn when MCP is enabled and Gunicorn when it is disabled.

After changing `package-lock.json`, refresh the development stack’s `frontend_node_modules` volume and restart Vite:

```powershell
docker compose --env-file deploy/.env -f deploy/compose.hotswap.yml exec -T frontend npm ci
docker compose --env-file deploy/.env -f deploy/compose.hotswap.yml restart frontend
```

If the frontend is stopped, use `run --rm --no-deps frontend npm ci` with the same Compose options, then start it. Keep the volume private to this checkout.

## 🚀 Production releases

Public issue reporting uses Clerk Kent. Configure its repository variables and secret before enabling it in a release. [Feedback deployment](../docs/FEEDBACK.md#production-release)

For a first launch, follow the [production setup and promotion order](../docs/SETUP.md#production-setup-for-an-adopter). Each app supplies its own domain and networks. Infrastructure maintains the shared launcher. [Shared release guide](https://github.com/VanillaIceCube/infrastructure/blob/main/deploy/README.md)

### Release sequence

The [deployment workflow](../.github/workflows/ci-deploy.yml) uploads the app’s Compose file, configuration and environment into a private incoming directory for each attempt. Infrastructure promotes the shared gateway separately and verifies the reviewed source, the executing workflow, and the identities of the original and retrying actors. [Gateway promotion policy](https://github.com/VanillaIceCube/infrastructure/blob/main/gateway/README.md#operations)

```mermaid
flowchart TD
    promote["Owner promotes reviewed source to env-prod"] --> build["Verify shared files against Infrastructure main, build images and record digests"]
    build --> upload["Verify the SSH host key and upload the private bundle"]
    upload --> preflight["Validate the bundle, host and networks, then pull images by digest"]
    preflight --> backup["Stop the worker and web services, then verify the database and container backup"]
    backup --> migrate["Run Django deployment checks and migrations"]
    migrate --> start{"Do both services start and pass network and readiness checks?"}
    start -->|Yes| worker{"Does the enabled host worker start, or is triage disabled?"}
    worker -->|Yes| accept["Accept the release"]
    worker -->|No| stop
    start -->|No| stop["Disarm the worker, stop both web services and fail the release"]
```

The launcher checks the backend directly and exercises the public routes. A failed startup or exhausted readiness check takes this app offline. The gateway and other apps continue serving.

### GitHub Deployment records

The template includes a caller for Infrastructure's reusable deployment reporting workflow. Once a derived app configures and authorizes production, its **Deployments → production** page links each promotion outcome to the exact Actions attempt and built image digests. The reporter uses the `app` value in [app.json](production/app.json) for image names and records. [Deployment reporting and recovery](https://github.com/VanillaIceCube/infrastructure/blob/main/deploy/README.md#github-deployment-records)

### Host preparation and activation

Get the host operator’s approval for the destination, account privileges, keys and provisioning. Check these items before the first promotion.

1. **Host access.** Verify the SSH host key fingerprint independently. Use a dedicated Ed25519 client key named `<slug>-actions`. Authorize its public key for the approved deployment account, disable forwarding and interactive terminals, and test noninteractive login. A key on a shared root account still grants host-wide command access. Confirm the client fingerprint, store the private key only in the app’s `DEPLOY_SSH_KEY` Actions secret and remove temporary copies. Leave existing keys intact.
2. **Storage and locks.** Check Docker, Python 3, GHCR pull access and free space for new images, the worker environment and backups. Give the deployment identity a private absolute `DEPLOY_PATH` and `incoming/` directory (0700). Under `/var/lib/jude-deploy-locks` (0700), preserve the shared `maintenance.lock` and provision `<app>.lock` using the `app` value from the manifest (both 0600).
3. **Database.** Check `$DEPLOY_PATH/db.sqlite3` and `$DEPLOY_PATH/sqlite/db.sqlite3`. Preserve existing data and journals. Stop if both databases exist. For a fresh app with neither path present, initialize a private database at the first path as the deployment user. Run [`VACUUM`](https://www.sqlite.org/lang_vacuum.html) on the new database, verify its size is nonzero and check that `PRAGMA integrity_check` returns `ok`. A zero-byte file fails preflight. The launcher backs up the first database and moves it to the second path before migration.
4. **Networks.** Provision both external networks declared in [production Compose](production/compose.yml). Compare subnets with the live host. The example ingress subnet is already in use on the shared host. Keep egress separate from the gateway. Check the [gateway prerequisites](https://github.com/VanillaIceCube/infrastructure/blob/main/gateway/README.md#host-preparation) and [worker prerequisites](#production-feedback-worker) before activation.
5. **Repository settings.** Fill in the [Actions inputs](#production-configuration) below. Generate a new Django signing key. For Resend, verify the sender domain and use an app-specific sending-only key restricted to that domain. Confirm the sender and backend together. The workflow uses its job token to publish to GHCR. Check that the host can pull both images by digest during activation.

The workflow executes this command on the host with its unique incoming bundle.

```sh
python3 "$DEPLOY_PATH/incoming/$RELEASE_ID/release.py" \
  --root "$DEPLOY_PATH" --bundle "$DEPLOY_PATH/incoming/$RELEASE_ID"
```

### Production configuration

Set the services, domain, networks, database and readiness probes in [app.json](production/app.json). [compose.yml](production/compose.yml) defines the containers. The release workflow resolves Infrastructure's `main` once per check and compares the launcher, workers, builder, tests and rendered workflow with that revision. Add app-specific Actions inputs under `workflow.extra_env`.

Gateway preflight requires every network in `gateway.networks` and rejects unknown attachments. Include the app’s own routes and permitted companion networks in `gateway.allowed_networks`. An approved companion network may be absent.

| GitHub Actions input | Values |
| --- | --- |
| Connection variables | `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH` and the independently verified SSH host key fingerprint in `DEPLOY_HOST_FINGERPRINT`. `DEPLOY_PORT` defaults to `22`. |
| Required secrets | `DEPLOY_SSH_KEY`, `DJANGO_SECRET_KEY` and `DJANGO_EMAIL_HOST_KEY`. |
| Required email variables | `DJANGO_DEFAULT_FROM_EMAIL` and `DJANGO_EMAIL_BACKEND`. Select `anymail.backends.resend.EmailBackend` or `django.core.mail.backends.smtp.EmailBackend`. |
| Optional SMTP variables | `DJANGO_EMAIL_HOST` (`smtp.resend.com`), `DJANGO_EMAIL_PORT` (`587`), `DJANGO_EMAIL_USE_TLS` (enabled) and `DJANGO_EMAIL_HOST_USER` (`resend`). |
| Email timeout | `DJANGO_EMAIL_TIMEOUT` defaults to 10 seconds for both SMTP and the Resend API. |

Production disables debug, sets explicit hosts and origins, mounts the private SQLite directory at `/data` and builds the frontend with an empty `VITE_API_BASE_URL` for same-origin requests. Serve `/`, `/auth/`, `/admin/` and `/api/` at the domain root. The bundle builder rejects overrides of fixed settings. Keep the release bundle private. Its raw env file preserves dollar signs, hashes and quotes in single-line values.

Template domain: `app.example.com`; Compose services: `backend` / `frontend`;
container/image names: `fullstacktemplate-backend` / `fullstacktemplate-frontend`.
Its example networks are `fullstacktemplate-ingress` and
`fullstacktemplate_default`. Review real domain, networks and exact proxy trust
before activation. The disabled production policy does not set an MCP issuer or
trusted-peer override. The gateway must overwrite forwarded scheme/client data
and pass the canonical Host within a reviewed restricted backend boundary;
Django ignores forwarded host metadata.

### Production MCP

MCP is disabled in the template production profile. A derived app must choose its own public origin, trusted gateway peer, credentials, readiness checks, and authorization scopes before enabling it. Client registration, owner consent, and plugin installation are separate from a launch. See the [app MCP guide](../backend/apps/mcp/README.md).

### Production feedback worker

The first release with directory-backed SQLite moves the existing database to `$DEPLOY_PATH/sqlite/db.sqlite3` after stopping writers and verifying its backup. Production settings point Django to `/data/db.sqlite3` inside the web container. The host worker opens the same directory and journals.

Before enabling triage, provision the deployment identity’s systemd user manager with login linger, read/write access to SQLite and access to the locked Python dependencies. The launcher prepares a host virtual environment from the reviewed backend image, stops the previous worker before backup, and starts the selected version after the web readiness checks pass. Keep the active release and its environment available across restarts. [Host worker setup](https://github.com/VanillaIceCube/infrastructure/blob/main/deploy/README.md#host-feedback-worker) · [Feedback configuration](../docs/FEEDBACK.md#automatic-triage)

## 🧪 Verification and recovery

<a id="non-deploying-repository-validation"></a>

<a id="-repository-validation"></a>

<a id="-checks"></a>

### Local checks

The repository validator renders all profiles with synthetic env values and rejects
public local bindings, backend exposure, automatic SQLite bind-path creation,
mismatched exact proxy trust and inconsistent HTTPS origins. It never starts
application containers or reads private local env/database/certificate contents.
See [workflow checks and validation](../docs/SETUP.md#shared-validator-commands).

### Release checks

After Infrastructure changes shared release files on `main`, run `python3 deploy/production/build_bundle.py --check-parity --sync` and review the diff. CI checks the copies and stops on drift.

From the repository root, verify the shared files and run the release tests using a disposable Linux Docker environment.

```sh
python3 deploy/production/build_bundle.py --check-parity
python3 -m unittest discover -s deploy/tests -v
```

For a derived app with an authorized production target, confirm the deployed image digests, direct backend response, public HTML and authenticated API boundary against [`app.json`](production/app.json). Use the declared public probes for the app’s enabled profile. Record the reviewed source and observed readiness in the deployment run.

### Verify the origin before DNS

After gateway promotion, set `hostname` to the approved public name and `origin_ca` to the trusted [origin CA](https://developers.cloudflare.com/ssl/origin-configuration/origin-ca/) certificate file on the host. Run this on the host to send the real hostname for TLS and HTTP directly to the local gateway.

```sh
curl --resolve "$hostname:443:127.0.0.1" --cacert "$origin_ca" -i "https://$hostname/"
```

Verify the certificate covers the hostname. Check the active Nginx `server_name` and correlate the request with the expected upstream in the gateway logs. A default site can return 200 for the wrong app. A 502 can occur while the new containers are absent, so confirm the upstream name independently before publishing DNS. After launch, a 502 fails readiness.

### First release checks

- Confirm Django deployment checks and migrations succeeded. Check `/` for the new app’s HTML and `/api/notifications/` for an unauthenticated JSON 401 at the origin and public edge. Verify the direct backend probe, sign in and exercise an app-specific request. Recheck the existing sites and [gateway topology](https://github.com/VanillaIceCube/infrastructure/blob/main/gateway/README.md#checks).
- If posting is enabled, check the signed-in response from `/api/feedback/public/config/` for the right repository. With permission, submit a public test through the app. Check the returned issue URL and find the same issue on the Feedback Board. With triage enabled, check `systemctl --user status jude-<app>-feedback.service` as the deployment identity. Verify the saved triage result and the issue’s Type, Priority, Domain and Size. [Recover a stalled submission](../docs/FEEDBACK.md#run-and-recover-the-worker)
- Record the release evidence and free space. Retain the current and previous healthy images per service when available. Keep private backups, database snapshots and the active worker environment under their own retention policy. Recheck health after [image rotation](https://github.com/VanillaIceCube/agent-hub/blob/main/.agents/skills/deploy-judeverse-issues/SKILL.md#rotate-images-and-close-tickets).

### Recovery after a failed release

The private `$DEPLOY_PATH/incoming/$RELEASE_ID/before-migration/` directory holds the verified database, loadable container archives and their runtime settings. Each retry keeps its own copy. Infrastructure documents archive retention and manual recovery. A failed deployment leaves the database in place. Preserve any reported SQLite journal and its writer container for the database owner. Check for writes accepted since the backup before any manual restore. [Backup and recovery procedure](https://github.com/VanillaIceCube/infrastructure/blob/main/deploy/README.md#pre-migration-backup)

<a id="-further-reading"></a>
<a id="-reference"></a>

### Related guides

- [Backend configuration](../backend/README.md).
- [Frontend development](../frontend/README.md).
