---
title: Quickstart
description: Install OpenGeocode, build and serve an Ontario Pack, and geocode your first address.
---

Build and serve an Ontario Pack, then geocode a Toronto address.

## 1. Install og

[Install `og`](/docs/installation/) for Linux, macOS, or Windows.

## 2. Build a Pack

```sh
og build --region canada/ontario
```

`og` downloads Ontario's OpenStreetMap extract and prints `Pack ready` when the build finishes.

## 3. Serve it

```sh
og serve canada-ontario
```

## 4. Query it

In a second terminal, look up the coordinates of a Toronto address.

```sh
curl 'http://127.0.0.1:8080/geocode?q=10+King+Street+Toronto'
```

The API returns the match and its coordinates as GeoJSON.

## Next steps

For better address coverage, use `--openaddresses` wherever OpenAddresses has data. See [Add data sources](/docs/guides/build-a-pack/#add-data-sources).

Run `og` without arguments for the interactive interface, or see the [API reference](/docs/api/) for more queries.
