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
npm run build -- --config ./my-resume.json
```

## Configuration

Set `theme`, `profile.name`, and `profile.headline` in `resume.json`. Set `locale` to `ko` (default) or `en` for section labels and status text; resume content you provide is not translated automatically. Resume sections appear in the order they are written in JSON. See [resume.json](resume.json) for the full example and fields, and [src/types.ts](src/types.ts) for the type definitions.

## Themes

Set `theme` in `resume.json` to one of the names below and run `npm run build` again.

| Theme | Layout |
| --- | --- |
| `swiss` | Bold typography and red section numbers on a black-and-white page |
| `letterpress` | A traditional CV with a centered header and serif headings |
| `ledger` | A charcoal background with dates in a separate column beside each entry. Prints on white |
| `minimal` | A single column with subtle dividers |
| `executive` | A navy sidebar for the profile and contact details |
| `studio` | A career timeline and project cards |
| `editorial` | A warm paper background with section headings in the left margin |
| `prism` | A dark geometric header with teal accents |
| `github` | A GitHub-style profile sidebar and project list |

## Development

```sh
npm run lint
npm run lint:fix
npm run typecheck
npm test
```
