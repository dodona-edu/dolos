# Self-hosting the Dolos web app

If you do not want to use our free to use instance ([dolos.ugent.be/server](https://dolos.ugent.be/server)),
it is also possible to host your own instance.

## Hosting with Docker Compose

[Docker](https://www.docker.com/) is a containerization technology that allows you to run our service without the hassle of installing the different dependencies and services yourself.
The file `docker-compose.yml` runs each part of Dolos in its own container:

- `proxy`: a [Caddy](https://caddyserver.com/) reverse proxy. It is the only service that is reachable from outside. It serves the frontend and the API on one host name, and gets an HTTPS certificate for that host name.
- `web`: the frontend, as static files.
- `api`: the API server.
- `worker`: the job worker. It starts a container of the Dolos CLI for each analysis.
- `cli`: the image of the Dolos CLI. This service only pulls the image and checks that it runs. It stops after the check.
- `db`: the MariaDB database.

The database and the stored datasets and reports are in the named volumes `dolos-db-data` and `dolos-api-storage`.
The certificates of the proxy are in the volume `dolos-proxy-data`.

### On a server

You need a server with a domain name, for example `dolos.example.com`.
Ports 80 and 443 of the server must be reachable from the internet: Caddy uses them to get a certificate from [Let's Encrypt](https://letsencrypt.org/).

1. Install [Git](https://git-scm.com/downloads), [Docker Engine](https://docs.docker.com/engine/install/) and [Docker Compose](https://docs.docker.com/compose/install/).
2. Clone the repository with Git and enter the new directory:
   ```sh
   git clone https://github.com/dodona-edu/dolos.git
   cd dolos/
   ```
3. Create the configuration file from the template: `cp .env.example .env`.
4. Edit `.env`:
   - Set `DOLOS_PROTOCOL=https` and set `DOLOS_HOST` to the domain name of the server.
   - Set `DATABASE_PASSWORD` to the output of `openssl rand -hex 32`.
   - Set `SECRET_KEY_BASE` to the output of `openssl rand -hex 64`.
5. Run `docker compose pull` to get the images.
6. Run `docker compose up --detach` to start the services.

Dolos is now available on `https://dolos.example.com`.

The web and API images use the release in `DOLOS_VERSION`. The worker always uses the latest CLI image. To update Dolos, change `DOLOS_VERSION` in `.env`, then run `docker compose pull` and `docker compose up --detach` again.

### On your own computer

Keep `DOLOS_PROTOCOL=http` and `DOLOS_HOST=localhost` in `.env`, and set the two secrets as described above.
Then run `docker compose pull` and `docker compose up`.
Dolos is now available on <http://localhost>. Port 80 must be free.

::: warning

The Dolos web app launches a new docker container for each analysis.
For this reason, **we mount the docker socket** (`/var/run/docker.sock`) in the worker container.

This grants the worker full control over your docker instance.

:::

### Configuration

All configuration is in the `.env` file:

- `DOLOS_VERSION`: the release of the web and API images, for example `3.0.0`.
- `DOLOS_PROTOCOL`: `https` on a server, `http` on your own computer.
- `DOLOS_HOST`: the host name of Dolos in the browser.
- `DATABASE_USER` and `DATABASE_PASSWORD`: the user of the database.
- `SECRET_KEY_BASE`: the secret of the API server.
- `DOCKER_SOCKET`: the Docker socket on the host. For a rootless Docker setup, use `${XDG_RUNTIME_DIR}/docker.sock`.

The worker and the CLI containers exchange files through the directory `/tmp/dolos` on the host.

### Build the images yourself

Run `docker compose build` to build the images from your clone of the repository instead of pulling them.
The build needs [BuildKit](https://docs.docker.com/build/buildkit/), which `docker compose` uses by default when the Docker Buildx plugin is installed.

## Upgrade from Dolos 2

::: danger
The upgrade to Dolos 3 deletes all reports and uploaded datasets of Dolos 2 from your server.
The web app of Dolos 3 cannot open these reports, see [changes in Dolos 3](/about/dolos-3).
:::

The setup of Dolos 2 used other variables (`WEB_PROTOCOL`, `FRONTEND_*`, `API_*` and `DATABASE_ROOT_PASSWORD`).
To upgrade, pull the new version of the repository and create `.env` again from `.env.example`.
The volumes keep their names.

The API deletes the old reports when it starts for the first time after the upgrade.

## Hosting without Docker Compose

You can also run the images in another setup.
The worker of the API starts a container of the image `ghcr.io/dodona-edu/dolos-cli:latest` for each analysis, so the worker needs access to a Docker daemon that has this image.

The Docker image of the frontend reads the URL of the API from `VITE_API_URL` when the container starts.
Set it to an empty value to call the API on the same host name as the frontend, on the paths `/reports`, `/datasets` and `/rails`.
Without `VITE_API_URL`, the frontend calls the API on `http://localhost:3000`.
When you build the frontend yourself, set `VITE_API_URL` to the URL of the API, and `VITE_MODE` to `server`.

The API server and the worker read these environment variables:

- `DOLOS_API_URL`: the full URL where the API is hosted, for example `https://dolos.example.com`.
- `DOLOS_API_FRONT_END_URL`: the full URL where the frontend is hosted, for example `https://dolos.example.com/`.
- `DOLOS_API_DATABASE_HOST`, `DOLOS_API_DATABASE_USERNAME` and `DOLOS_API_DATABASE_PASSWORD`: the host name, user name and password of the database server (MariaDB or MySQL).
- `SECRET_KEY_BASE`: the secret of the API server.

::: info

When hosting the Dolos API **on a subdirectory** (for example: `/api/`) using Docker behind a reverse proxy (**nginx**, **apache**, **haproxy**), there is currently a bug where Rails is generating incorrect URL's not respecting this subdirectory.

See [issue#1523](https://github.com/dodona-edu/dolos/issues/1523) on GitHub for more information and possible workarounds.

:::
