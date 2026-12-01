---
title: What is OpenGeocode?
description: OpenGeocode (open-geocode, or og) is a free, open-source, self-hosted address geocoder in pure Rust. It answers forward, autocomplete, reverse and batch queries from one file built from open data.
---

OpenGeocode (open-geocode, or og for short) is a fast, lightweight geocoding engine written in pure Rust, built to be easy to self-host.

It answers forward, autocomplete, reverse and batch queries from one memory-mapped file, a **pack**, which holds a region's records together with their text and spatial indexes.

A pack is built from [OpenStreetMap](https://www.openstreetmap.org/), with [OpenAddresses](https://openaddresses.io/) added for more address points, and covers anything from a city to the whole planet.
Build one with `og build` or [download a ready-made one](/docs/guides/download-packs/), then serve it with `og serve`.

```sh
og build --region canada/ontario   # build a pack from OpenStreetMap
og serve canada-ontario            # serve its HTTP API on port 8080
og                                 # or do both from the interactive interface
```

There is no PostgreSQL or Elasticsearch to keep running, and an update is a new file swapped in.

## What's inside

- [`/geocode`](/docs/api/operations/geocode/) turns an address into coordinates, from free-form text or from fields already split apart.
- [`/places`](/docs/api/operations/places/) finds a landmark, shop or town by name, or a place by its stable id.
- [`/autocomplete`](/docs/api/operations/autocomplete/) suggests addresses as someone types.
- [`/reverse`](/docs/api/operations/reverse/) finds the nearest address to a point, with its locality, region and country.
  Pass `layer=` to get only the nearest street, or only the town the point lies in.
- For batches, send up to 1,000 lookups in one request to `/geocode`, `/places` or `/reverse`, upload a CSV to [`/jobs`](/docs/api/operations/create/), or geocode a whole CSV offline with [`open-geocode geocode batch`](/docs/guides/batch-csv/).
- og also answers supported Google, Mapbox, HERE and Precisely requests from your pack. See [Compatibility](/docs/compatibility/).
- Run `og` to pick a region, build it, search it and geocode CSV files from the terminal.

New to og?
The [Quickstart](/docs/quickstart/) builds a pack for Ontario and sends your first query in a few minutes.

## What is geocoding?

Geocoding turns an address written as text, such as `10 King Street, Toronto`, into coordinates on a map.
Reverse geocoding goes the other way, from a point, such as one from a phone's GPS, to the address at that spot.

A geocoder needs data that says where every address is, and a search engine that finds the right one from messy input.
Commercial geocoding APIs own both, and charge per lookup.
Other open-source geocoders use open data, but need a database or search cluster to run.

og builds from OpenStreetMap, and can add OpenAddresses for more address points and U.S. TIGER data for address ranges and Census geography.
The [USA pack](/docs/guides/download-packs/) includes all three.
[Benchmarks](/docs/benchmarks/) compares og with both kinds of geocoder.

## Design goals

- **Speed.** On 16 vCPUs and 64 GiB, og answered a Netherlands forward query in 0.72 ms at the median, against 2.0 ms and 4.7 ms for the two open-source geocoders in the benchmark, and reached about 6× their peak forward throughput.
  On 1 vCPU and 1 GiB, og sustained 100 forward requests per second.
  See [Benchmarks](/docs/benchmarks/).
- **One file.** A pack holds the records, their text index and their spatial index.
  To deploy og, copy the binary and the pack.
  Ontario's pack is 324 MB.
- **Fast builds.** Ontario's 2 million addresses build in about a minute on a 24-core machine.
  The whole planet builds in under 3 hours on a 32 GB desktop.
- **Accuracy.** [MESSY STREETS](https://arxiv.org/abs/2609.01612) is a benchmark of real addresses copied verbatim from the web.
  og answers all of them, 94.4% with a full answer rather than a fallback area, and its first answer lands within about 20 km of the target 93.9% of the time.
- **Privacy.** og runs on your own hardware.
  No address leaves your network, and there is no per-lookup fee.
- **Scale to zero.** The pack is memory-mapped, not loaded, so a server starts quickly.
  og runs on platforms such as Cloud Run or Fly Machines and costs next to nothing between batches.

## How it works

- A semi-Markov CRF labels the parts of an address.
  og trains it on every build, from the addresses that pack serves.
- A Tantivy text index and FST dictionaries find candidates.
  Levenshtein automata tolerate typos, and Unicode transliteration matches across scripts.
- For reverse lookups, Hilbert-packed R-trees find nearby records, and point-in-polygon tests on real admin boundaries name their locality, region and country.
- Every forward answer carries an accuracy tier (`rooftop`, `interpolated`, `street`, `centroid` or `approximate`) and a score.
  A calibrated pack also returns a `confidence` between 0 and 1.
  See [Responses](/docs/responses/).
