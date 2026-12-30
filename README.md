# LinkUV

[**Open LinkUV**](https://0x0dc.github.io/linkuv/) · [Download 0.1.0](https://github.com/0x0DC/linkuv/releases/tag/v0.1.0) · [Source code](https://github.com/0x0DC/linkuv) · [Project page](https://orbitadc.it/progetti/linkuv/) · [UV Suite](https://orbitadc.it/progetti/uv-suite/)

Look inside a web address before sharing it. Select individual campaign fields to leave out of a copy. The original remains editable. LinkUV never visits the address.

![LinkUV showing a search, its campaign parameters and a copy preview](docs/preview.png)

## Try it

1. Open the example and select `utm_source`. The copy still has the search, medium and fragment. Select `utm_medium` as well. Choose **Restore** to undo.
2. Open **Examples** and try the address with duplicate fields or a simulated signature.
3. Paste your own HTTP or HTTPS address without private details. Choose **Inspect** or press Ctrl/Command + Enter. Review the parsed host and original components. Only **Copy URL** writes to your clipboard. **Clear** drops the page state.

Choose IT or EN in the header to change languages. The interface starts in Italian for Italian browsers and in English otherwise.

## Build and run

Use Node.js 24 and npm. This project has no runtime dependencies.

```sh
npm ci
npm test
npm run build
npm run preview
```

Open the loopback address printed by Vite. You can also double-click `dist/LinkUV.html` without running a server. The standalone build contains its script, styles and icon. For web hosting, use the whole `dist/` directory, with relative asset paths.

For browser tests install Google Chrome and run `npx playwright install firefox webkit`, then `npm run test:e2e` after the production build. Playwright starts an isolated preview on port 4714. The tests use synthetic addresses and a simulated clipboard.

## How editing works

The browser's [URL parser](https://url.spec.whatwg.org/) supplies the host. The path, explicit port, fragment and parameter text come from the original string. [Serializing URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URL/searchParams) can change how a query is encoded, so LinkUV drops selected raw fields by index. It keeps repeated fields, order, empty values, escaped bytes and fragments intact.

Only exact lowercase occurrences of six [campaign parameters](https://support.google.com/analytics/answer/10917952?hl=en) with an equals sign can be selected. They are `utm_source`, `utm_medium`, `utm_campaign`, `utm_id`, `utm_term` and `utm_content`. A copy with no remaining fields drops the question mark. The inspector handles up to 16,384 UTF-16 units and 200 query fields.

Ambiguous queries and suspected signed addresses cannot be edited. The signature check is a heuristic. Custom tokens can go unrecognized. Removing parameters may affect the destination, attribution or access. LinkUV makes no judgment about a site's safety.

## UV Suite by Orbita DC

[TextUV](https://github.com/0x0DC/textuv-inspector) · [TabUV](https://github.com/0x0DC/tabuv) · [LinkUV](https://github.com/0x0DC/linkuv) · [FileUV](https://github.com/0x0DC/fileuv) · [PhotoUV](https://github.com/0x0DC/photouv)

The UV Suite menu opens the other apps in new tabs without passing your input or results. Each tool works independently. [Privacy](PRIVACY.md) · [MIT license](LICENSE)
