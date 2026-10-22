# Resume Framework

[한국어](README.md)

Create a resume website from a single JSON configuration file and publish it as a static site. The generated page works without JavaScript or external CDNs.

## Getting started

Requires Node.js 22 or later and npm.

```sh
npm install
# Edit resume.json with your information
npm run build
```

The default configuration is `resume.json`, and the build writes `dist/index.html`. Publish the generated `dist/` directory to a static host such as GitHub Pages or Netlify.

To build from another configuration file:

```sh
npm run build -- --config ./examples/resume.json
```

## Configuration

Set `theme`, `profile.name`, and `profile.headline` in `resume.json`. Set `locale` to `ko` (default) or `en` for section labels and status text; resume content you provide is not translated automatically. See [resume.json](resume.json) for the full example and fields, and [src/types.ts](src/types.ts) for the type definitions.

Available themes: `minimal`, `executive`, `studio`, `editorial`, `prism`, and `github`.

## Development

```sh
npm run typecheck
npm test
```
