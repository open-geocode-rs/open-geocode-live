---
title: Serve the API
description: Run the OpenGeocode HTTP API from a pack, choose the bind address, check health and readiness, and deploy it on a VM or a scale-to-zero platform.
---

Start the API with the name of a pack in your og home directory, or pass a path to a pack on disk.

```sh
og serve canada-ontario
```

When the server starts, it prints the pack path and the address it's listening on.
By default, the API is at [http://127.0.0.1:8080](http://127.0.0.1:8080) and accepts connections from this machine only.

## `--bind`

To listen on another address or port, use `--bind`.

```sh
og serve canada-ontario --bind 0.0.0.0:8080
```

## Endpoints

og serves `/geocode`, `/places`, `/autocomplete` and `/reverse` for geocoding, `/jobs` for CSV files, `/healthz` and `/readyz` for health, `/version` for the build and pack it is serving, and `/openapi.json` for its contract.
See the [API reference](/docs/api/) for every endpoint and parameter.

Single lookups are GET and stateless, so they cache well behind a CDN.
`/geocode`, `/places` and `/reverse` also take a batch of up to 1,000 lookups as a JSON array, sent as `QUERY` or `POST`.
Responses are compressed with zstd or gzip when the client's `Accept-Encoding` allows it.

## Health checks

Use `/healthz` as a load balancer's liveness check and `/readyz` as its readiness check.
The server opens the pack before it starts listening, so during startup a probe may fail to connect or have its connection reset.
Once the server is listening with the pack open, `/readyz` returns HTTP `200`.
Both endpoints return an empty body.

## Deploying

To deploy og, copy the binary and the pack.
There is no database to provision or migrate.

The pack is memory-mapped, not loaded, so the server starts quickly and the operating system's page cache holds the parts that get used.
Because start-up is cheap, og runs on scale-to-zero platforms such as Cloud Run or Fly Machines, and costs next to nothing between batches.

To update, build a new pack, swap the file and restart.
On `SIGTERM` og finishes the requests in flight before it exits, so a rolling restart drops nothing.

## Docker

An image for `linux/amd64` and `linux/arm64` is published to the GitHub Container Registry, tagged `latest` and `sha-<commit>`, whenever CI passes on `main`.
Mount a pack at `/packs/pack`.

```sh
docker run -p 8080:8080 -v ~/.local/share/open-geocode/packs/canada-ontario:/packs/pack:ro ghcr.io/open-geocode-rs/open-geocode
```

:::tip[Performance]
On the Netherlands benchmark, og served every address in the country at 100 requests a second within 1 GiB of memory, page cache included.
The two open-source geocoders in the [benchmark](/docs/benchmarks/) needed 4 GiB and 8 GiB for the same load.
:::
