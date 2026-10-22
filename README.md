# Resume Framework

[한국어](#한국어) · [English](#english)

## 한국어

JSON 설정 파일 하나로 이력서 웹 페이지를 만들고 정적 사이트로 배포할 수 있습니다. 생성된 페이지는 JavaScript나 외부 CDN 없이 동작합니다.

### 시작하기

Node.js 22 이상과 npm이 필요합니다.

```sh
npm install
# resume.json을 내 정보로 수정
npm run build
```

기본 설정 파일은 `resume.json`이며, 빌드 결과는 `dist/index.html`에 생성됩니다. 완성된 `dist/` 폴더를 GitHub Pages, Netlify 등 정적 호스팅에 올리세요.

다른 설정 파일로 빌드하려면:

```sh
npm run build -- --config ./examples/resume.json
```

### 설정

`resume.json`에서 `theme`, `profile.name`, `profile.headline`을 지정하세요. `locale`은 `ko`(기본값) 또는 `en`으로 설정할 수 있으며, 사용자가 입력한 본문은 자동 번역되지 않습니다. 전체 예제와 필드는 [resume.json](resume.json), 타입 정의는 [src/types.ts](src/types.ts)를 참고하세요.

사용 가능한 테마: `minimal`, `executive`, `studio`, `editorial`, `prism`, `github`.

### 개발

```sh
npm run typecheck
npm test
```

## English

Create a resume website from a single JSON configuration file and publish it as a static site. The generated page works without JavaScript or external CDNs.

### Getting started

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

### Configuration

Set `theme`, `profile.name`, and `profile.headline` in `resume.json`. Set `locale` to `ko` (default) or `en` for section labels and status text; resume content you provide is not translated automatically. See [resume.json](resume.json) for the full example and fields, and [src/types.ts](src/types.ts) for the type definitions.

Available themes: `minimal`, `executive`, `studio`, `editorial`, `prism`, and `github`.

### Development

```sh
npm run typecheck
npm test
```
