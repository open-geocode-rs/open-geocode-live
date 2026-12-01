---
title: Download packs
description: Find prebuilt OpenGeocode packs for the planet and individual regions.
tableOfContents: false
editUrl: false
prev: false
next: false
---

Download a prebuilt pack to run OpenGeocode on your own server.

| Pack | Updated | Size | Download |
| --- | --- | ---: | --- |
| **United States** | <time datetime="2026-11-22">Nov 22, 2026</time> | 8.00 GB | <a href="https://downloads.opengeocode.com/packs/2026-11-22-s11/usa.ogp" download="usa.ogp">usa.ogp</a> |
| **Planet** | | | Not published |

The USA pack uses schema 11 and holds OpenStreetMap, OpenAddresses and TIGER data.
Install a version of OpenGeocode that reads it with the [Quickstart](/docs/quickstart/#1-install-og).
The [download index](https://downloads.opengeocode.com/) has the checksum and the data attribution.

## Serve the pack

Serve it from the directory you downloaded it to.

```sh
og serve ./usa.ogp --bind 127.0.0.1:8080
```

See [Serve the API](/docs/guides/serve/) for more options.
For any other region, [build a pack](/docs/guides/build-a-pack/).
