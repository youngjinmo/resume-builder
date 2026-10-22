# Resume Framework

JSON 파일 하나로 만드는 개발자 이력서. TypeScript와 Node.js로 HTML/CSS를 생성하며, 생성된 사이트에는 JavaScript나 외부 CDN이 필요하지 않습니다.

## 시작하기

Node.js 22 이상과 npm이 필요합니다.

```sh
npm install
# resume.json을 내 정보로 수정
npm run build
```

`dist/index.html`을 브라우저로 열면 완성된 이력서가 표시됩니다. `dist/` 전체를 GitHub Pages, Netlify 또는 일반 정적 호스팅에 업로드할 수 있습니다. 하위 경로에서도 상대 경로로 CSS와 이미지를 불러옵니다. 자동 배포는 제공하지 않습니다.

다른 JSON으로 빌드하려면:

```sh
npm run build -- --config ./examples/resume.json
```

기본 입력은 명령어를 실행한 폴더의 `resume.json`, 출력은 같은 폴더의 `dist/`입니다. 빌드 성공 시 기존 출력은 교체되므로 `dist/`에는 직접 작성한 파일을 보관하지 마세요. 입력 검증 실패 시 기존 출력은 보존됩니다.

## 테마

JSON의 `theme`를 변경한 뒤 다시 빌드하세요.

| 값 | 스타일 |
| --- | --- |
| `minimal` | 흰 배경, 차콜 텍스트, 넓은 여백의 단일 열 |
| `executive` | 네이비 사이드바와 본문을 분리한 두 열 |
| `studio` | 밝은 회색, 청록색 포인트, 경력 타임라인과 프로젝트 카드 |
| `editorial` | 따뜻한 종이색과 구리색 포인트, 세리프 이름, 여백 있는 편집형 섹션 |
| `prism` | 짙은 잉크색 헤더와 청록색 포인트, 기하학 장식과 밝은 본문 패널 |
| `github` | 흰 프로필 사이드바, README 스타일 소개, 저장소 목록을 닮은 프로젝트 카드 |

예를 들어 `resume.json`의 테마를 다음처럼 선택합니다. `github`, `editorial` 등 다른 테마를 사용하려면 `theme` 값만 바꾸세요.

```json
{
  "theme": "prism",
  "profile": {
    "name": "홍길동",
    "headline": "Product Designer"
  }
}
```

모든 테마는 작은 화면에서 단일 열로 표시됩니다. 시스템 글꼴을 사용합니다. `editorial`, `prism`, `github`에는 기본적인 인쇄용 색상·단일 열 스타일이 포함되며, PDF 생성 기능은 제공하지 않습니다.

## 설정

최소 설정:

```json
{
  "theme": "minimal",
  "profile": {
    "name": "홍길동",
    "headline": "Backend Developer"
  }
}
```

`theme`, `profile.name`, `profile.headline`은 필수입니다. `locale`은 `ko`(기본값) 또는 `en`이며 섹션 제목과 진행 중 표기를 결정합니다. 사용자가 입력한 본문을 자동 번역하지 않습니다.

전체 예제는 [resume.json](resume.json), 타입 정의는 [src/types.ts](src/types.ts)를 참고하세요. 선택 항목은 생략할 수 있으며, 빈 배열의 섹션은 출력하지 않습니다. 섹션 순서는 아래 순서로 고정하고 내부 항목은 배열 순서로 표시합니다. 원하는 최신순으로 직접 정렬하세요.

| 항목 | 필드 |
| --- | --- |
| `meta` | `title`, `description`: 페이지 제목과 검색 설명 |
| `profile` | `name`, `headline`, `email`, `location`, `photo`, `links` |
| `summary` | 소개 문자열. 줄바꿈 지원 |
| `experience` | `company`, `role`, `startDate`, `endDate`, `description`, `highlights`, `technologies` |
| `projects` | `name`, `role`, `startDate`, `endDate`, `description`, `highlights`, `technologies`, `links` |
| `skills` | `category`, `items`: 분야명과 기술 문자열 배열 |
| `education` | `institution`, `degree`, `field`, `startDate`, `endDate` |
| `certifications` | `name`, `issuer`, `date`, `url` |
| `awards` | `name`, `issuer`, `date`, `description` |
| `languages` | `name`, `level` |
| `openSource` | `name`, `description`, `url` |
| `publications` / `talks` | `title`, `date`, `url`, `description` |

배열에 항목을 추가할 때 필수값은 경력의 `company`·`role`·`startDate`, 프로젝트의 `name`, 기술의 `category`·`items`, 학력의 `institution`, 자격증·수상·언어·오픈소스의 `name`, 글·발표의 `title`입니다. 나머지 필드는 선택 사항입니다.

`links`는 `{"label": "GitHub", "url": "https://github.com/example"}` 형태의 배열입니다. `highlights`, `technologies`, `items`는 문자열 배열입니다. 날짜는 `YYYY-MM` 형식을 사용하며 종료일을 생략하면 기간이 있는 항목은 진행 중으로 표시됩니다.

본문은 일반 텍스트입니다. Markdown과 HTML은 해석하지 않습니다. 링크에는 HTTP·HTTPS 주소를 사용하세요. 이메일은 `profile.email`에 입력하면 이메일 링크로 표시됩니다.

### 사진

설정 파일 옆에 `assets/` 폴더를 만들고 사진을 넣습니다.

```text
resume.json
assets/
  profile.jpg
```

`profile.photo`에 `assets/profile.jpg`를 입력하세요. 이미지가 출력 폴더로 복사됩니다. 절대 경로, 상위 폴더 접근, assets 밖을 가리키는 심볼릭 링크는 허용하지 않습니다. 사진은 선택 사항이며 JPG, JPEG, PNG, GIF, WebP, AVIF 확장자를 지원합니다.

### 오류 처리

잘못된 필드는 `experience[0].company`와 같이 위치를 포함한 오류로 알려줍니다. JSON 문법 오류, 지원하지 않는 테마, 잘못된 타입·날짜·URL 또는 읽을 수 없는 사진이 있으면 실패 코드로 종료합니다.

이력서는 공개되는 정적 페이지입니다. 예제는 모두 가상 정보이며 실제로 공개할 연락처와 내용으로 교체하세요.

## 개발

```sh
npm run typecheck
npm test
```

`src/validate.ts`는 입력 검증, `src/render.ts`는 페이지 렌더링, `src/build.ts`는 파일 생성, `src/cli.ts`는 명령어 처리를 담당합니다. `theme/`에는 공통 스타일과 테마별 스타일이 분리되어 있습니다. `minimal.ts`는 기본 단일 열, `executive.ts`는 사이드바, `studio.ts`는 타임라인, `editorial.ts`는 종이색 편집형 레이아웃, `prism.ts`는 어두운 헤더와 밝은 패널, `github.ts`는 밝은 프로필 레일과 README 스타일 소개를 정의합니다. `.build/`는 TypeScript 컴파일 결과이고 `dist/`는 배포할 사이트입니다.
