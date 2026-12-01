---
title: Download packs
description: Download the USA geocoding pack or the world places index for offline lookups.
tableOfContents: false
editUrl: false
prev: false
next: false
---

Download a geocoding pack or the index used by the map demo.

| Dataset | Updated | Size | Download |
| --- | --- | ---: | --- |
| **United States** <span data-pack-contents="usa-pack-contents" aria-label="USA pack contents">OpenStreetMap data, extra addresses from OpenAddresses, and U.S. Census TIGER address ranges.</span> | <time datetime="2026-11-22">Nov 22, 2026</time> | 8.00 GB | <a href="https://downloads.opengeocode.com/packs/2026-11-22-s11/usa.ogp" download="usa.ogp">usa.ogp</a> |
| **World places index** <span data-pack-contents="world-places-index-contents" aria-label="World places index contents"><strong>8,163,235 records</strong>, including <strong>3,450,000 points of interest</strong>.</span> | <time datetime="2026-12-01">Dec 1, 2026</time> | 83.48 MB | <a href="https://downloads.opengeocode.com/indexes/2026-12-01-c75a0585dda4/world-places.mmap" download="world-places.mmap">world-places.mmap</a> |
| **Planet pack** | | ~30 GB | Not published |

The **world places index** (`OGPLAC12`) powers the [map demo](https://maps.opengeocode.com/) and looks up places from coordinates offline with its JavaScript decoder. The **planet pack** is the full worldwide geocoding dataset for `og serve`.

The USA pack uses schema 11.
Install a version of OpenGeocode that reads it with the [Quickstart](/docs/quickstart/#1-install-og).
The [download index](https://downloads.opengeocode.com/) has checksums, data attribution, and an offline lookup example.

## Serve the pack

Serve it from the directory you downloaded it to.

```sh
og serve ./usa.ogp --bind 127.0.0.1:8080
```

See [Serve the API](/docs/guides/serve/) for more options.
For any other region, [build a pack](/docs/guides/build-a-pack/).
