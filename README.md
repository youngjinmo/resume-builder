# Resume Framework

[English](README_EN.md)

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
npm run build -- --config ./my-resume.json
```

### 설정

`resume.json`에서 `theme`, `profile.name`, `profile.headline`을 지정하세요. `locale`은 `ko`(기본값) 또는 `en`으로 설정할 수 있으며, 사용자가 입력한 본문은 자동 번역되지 않습니다. 프로필을 제외한 이력서 섹션은 JSON에 작성한 순서대로 표시됩니다. 전체 예제와 필드는 [resume.json](resume.json), 타입 정의는 [src/types.ts](src/types.ts)를 참고하세요.

### 테마

`resume.json`의 `theme` 값을 아래 이름 중 하나로 바꾼 뒤 `npm run build`를 다시 실행하세요.

| 테마 | 특징 |
| --- | --- |
| `swiss` | 굵은 이름과 붉은 섹션 번호가 눈에 띄는 흑백 레이아웃 |
| `letterpress` | 명조체 제목과 가운데 정렬한 머리말을 갖춘 정통 이력서 |
| `ledger` | 짙은 회녹색 바탕에 기간과 경력을 나란히 배치한 연대기형 이력서. 인쇄 시 흰 배경으로 전환 |
| `minimal` | 얇은 구분선을 사용한 간결한 한 단 구성 |
| `executive` | 짙은 남색 사이드바에 프로필과 연락처를 배치한 두 단 구성 |
| `studio` | 경력 타임라인과 프로젝트 카드 |
| `editorial` | 따뜻한 종이색 바탕과 왼쪽 여백의 섹션 제목 |
| `prism` | 기하학 무늬가 있는 짙은 머리말과 청록색 강조 |
| `github` | GitHub 프로필을 닮은 사이드바와 프로젝트 목록 |

### 개발

```sh
npm run lint
npm run lint:fix
npm run typecheck
npm test
```
