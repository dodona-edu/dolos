# Run Dolos CLI with Docker

The latest Dolos version comes pre-installed in a [Docker container image](https://github.com/dodona-edu/dolos/pkgs/container/dolos-cli)
that is available from GitHub's container registry.
Use the following command to pull the image:

```shell
docker pull ghcr.io/dodona-edu/dolos-cli:latest
```

## Run Dolos CLI in Docker

The image runs the `dolos` command, so the arguments after the image name are the arguments of Dolos.
See the section on [Running Dolos](./running) to learn more about the available CLI arguments.

Running Dolos from the Docker container requires some additional arguments:

- `-v "$PWD:/dolos"` gives Dolos access to your current directory. Dolos cannot see files outside this directory, so give the paths of the files relative to it.
- `--init` assures that the container can be stopped with Control-C.
- `--rm` removes the container when Dolos stops.

Here is, for example, a containerized version of the command from the [Running Dolos](./running) tutorial:

```shell
docker run --rm --init -v "$PWD:/dolos" ghcr.io/dodona-edu/dolos-cli run *.js
```

## Explore the results in your browser

The web app of Dolos needs some more arguments in a container:

- `-p 3000:3000` makes the web app available on port 3000 of your computer.
- `-H 0.0.0.0` lets Dolos accept connections from outside the container.
- `--no-open` keeps Dolos from opening a browser, because the container has none.

```shell
docker run --rm --init -p 3000:3000 -v "$PWD:/dolos" ghcr.io/dodona-edu/dolos-cli run -f web -H 0.0.0.0 --no-open *.js
```

Then visit <http://localhost:3000> in your browser.
Dolos writes the report to a new directory in your current directory, and you can open it again later with `dolos serve`:

```shell
docker run --rm --init -p 3000:3000 -v "$PWD:/dolos" ghcr.io/dodona-edu/dolos-cli serve -H 0.0.0.0 --no-open dolos-report-20261130T091943248Z-simple-dataset/
```

::: tip
The container runs Dolos as the user with id 1000, the first user on most Linux systems.
If your user has another id, Dolos may not be allowed to write the report in your directory.
Add `--user "$(id -u):$(id -g)"` to the `docker run` command to run Dolos as your own user.
:::
