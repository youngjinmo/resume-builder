import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderResume, themeStyles } from '../.build/src/render.js';
import { validateResume } from '../.build/src/validate.js';

const themes = ['minimal', 'executive', 'studio', 'editorial', 'prism', 'github', 'swiss', 'letterpress', 'ledger'];

const minimalResume = (overrides = {}) =>
  validateResume({
    theme: 'minimal',
    profile: { name: '홍길동', headline: 'Backend Developer' },
    ...overrides,
  });

describe('renderResume', () => {
  it('주어진 이름과 직무가 있는 이력서를 렌더링하면 프로필 내용을 HTML에 표시한다', () => {
    const html = renderResume(minimalResume());

    assert.match(html, /홍길동/);
    assert.match(html, /Backend Developer/);
    assert.match(html, /<!doctype html>/i);
  });

  it('주어진 HTML 문자가 포함된 프로필을 렌더링하면 본문을 이스케이프한다', () => {
    const html = renderResume(
      minimalResume({
        profile: { name: '<script>alert("x")</script>', headline: 'R&D <Platform>' },
        summary: 'Build safely & simply',
      }),
    );

    assert.match(html, /&lt;script&gt;alert\(&quot;x&quot;\)&lt;\/script&gt;/);
    assert.match(html, /R&amp;D &lt;Platform&gt;/);
    assert.match(html, /Build safely &amp; simply/);
    assert.doesNotMatch(html, /<script>alert\("x"\)<\/script>/);
  });

  it('주어진 특수 문자가 포함된 사진 경로를 렌더링하면 URL 경로 세그먼트를 인코딩한다', () => {
    const html = renderResume(
      minimalResume({
        profile: {
          name: '홍길동',
          headline: 'Backend Developer',
          photo: 'assets/profile #1?.jpg',
        },
      }),
    );

    assert.ok(html.includes('src="assets/profile%20%231%3F.jpg"'));
    assert.equal(html.includes('src="assets/profile #1?.jpg"'), false);
  });

  it('주어진 공개 프로필 이미지가 있는 이력서를 모든 테마로 렌더링하면 이미지 URL을 표시한다', () => {
    const url = 'https://images.example.com/profile.jpg?size=400&name=Hong';

    for (const theme of themes) {
      const html = renderResume(
        validateResume({
          theme,
          profile: {
            name: '홍길동',
            headline: '개발자',
            image: { url, visibility: 'y' },
          },
        }),
      );

      assert.ok(html.includes(`src="${url.replaceAll('&', '&amp;')}"`), `${theme} 테마에 프로필 이미지가 표시되어야 함`);
      assert.match(html, /<img class="profile-photo"[^>]*alt="홍길동">/);
    }
  });

  it('주어진 숨김 프로필 이미지와 기존 사진 경로를 렌더링하면 이미지를 표시하지 않는다', () => {
    for (const theme of themes) {
      const html = renderResume(
        validateResume({
          theme,
          profile: {
            name: '홍길동',
            headline: '개발자',
            image: { url: 'https://images.example.com/profile.jpg', visibility: 'n' },
            photo: 'assets/fallback.jpg',
          },
        }),
      );

      assert.doesNotMatch(html, /class="profile-photo"/);
      assert.doesNotMatch(html, /images\.example\.com|assets\/fallback\.jpg/);
    }
  });

  it('주어진 모든 선택 섹션이 비어 있으면 렌더링 결과에서 섹션 제목을 생략한다', () => {
    const html = renderResume(
      minimalResume({
        experience: [],
        projects: [],
        skills: [],
        education: [],
        certifications: [],
        awards: [],
        languages: [],
        openSource: [],
        publications: [],
        speech: [],
      }),
    );

    for (const heading of ['경력', '프로젝트', '기술', '학력', '자격증', '수상', '언어']) {
      assert.equal(html.includes(heading), false, `빈 섹션 제목이 표시됨: ${heading}`);
    }
  });

  it('모든 테마를 스타일 함수에 전달하면 각 테마 클래스가 포함된 서로 다른 CSS를 반환한다', () => {
    const styles = themes.map((theme) => themeStyles(theme));

    assert.ok(styles.every((css) => css.length > 0));
    assert.equal(new Set(styles).size, themes.length);
    for (const [index, theme] of themes.entries()) {
      assert.ok(styles[index].includes(`.resume-layout--${theme}`));
    }
  });

  it('주어진 새 테마의 스타일을 확인하면 인쇄용 CSS를 포함한다', () => {
    for (const theme of ['swiss', 'letterpress', 'ledger']) {
      assert.match(themeStyles(theme), /@media print/);
    }
  });

  it('주어진 각 테마의 이력서를 렌더링하면 선택한 테마와 레이아웃 클래스를 HTML에 반영한다', () => {
    for (const theme of themes) {
      const html = renderResume(
        validateResume({
          theme,
          profile: { name: '홍길동', headline: 'Backend Developer' },
        }),
      );

      assert.match(html, new RegExp(`data-theme=["']${theme}["']`));
      assert.ok(html.includes(`resume-layout--${theme}`));
      assert.match(html, new RegExp(`<meta name="color-scheme" content="${theme === 'ledger' ? 'dark' : 'light'}">`));
    }
  });

  it('주어진 영어 이력서에서 종료일이 없는 경력을 렌더링하면 영어 진행 중 표기를 표시한다', () => {
    const resume = validateResume({
      theme: 'minimal',
      locale: 'en',
      profile: { name: 'Alex Kim', headline: 'Backend Developer' },
      experience: [
        {
          company: 'Example Labs',
          role: 'Engineer',
          startDate: '2024-01',
        },
      ],
    });

    const html = renderResume(resume);

    assert.match(html, /Present/);
    assert.doesNotMatch(html, /재직 중/);
  });

  it('주어진 YYYY 형식 발표 날짜를 렌더링하면 연도만 표시한다', () => {
    const html = renderResume(
      minimalResume({ speech: [{ title: '연간 발표', date: '2024' }] }),
    );

    assert.match(html, /<time datetime="2024">2024<\/time>/);
  });

  it('주어진 전체 예제 이력서를 렌더링하면 모든 섹션의 대표 정보와 소개 본문을 표시한다', async () => {
    const example = {
      "theme": "minimal",
      "locale": "ko",
      "meta": {
        "title": "김서윤 | Backend Engineer",
        "description": "복잡한 문제를 명료한 서비스로 만드는 백엔드 개발자 김서윤의 이력서"
      },
      "profile": {
        "name": "김서윤",
        "headline": "Backend Engineer",
        "email": "seoyun@example.com",
        "location": "서울, 대한민국",
        "links": [
          { "label": "GitHub", "url": "https://github.com/example" },
          { "label": "기술 블로그", "url": "https://example.com/blog" }
        ]
      },
      "summary": "복잡한 문제를 명료한 서비스로 만듭니다.\n5년간 커머스와 데이터 플랫폼을 개발하며 안정적인 시스템과 함께 성장하는 팀을 만들어 왔습니다. 제품의 맥락을 이해하고, 측정 가능한 개선을 쌓아가는 일을 좋아합니다.",
      "experience": [
        {
          "company": "노스스타 랩스",
          "role": "Senior Backend Engineer",
          "startDate": "2023-03",
          "description": "판매자와 고객을 연결하는 커머스 플랫폼의 주문·결제 시스템을 개발합니다.",
          "highlights": ["주문 처리 구조를 개선해 API 응답 시간을 42% 단축", "이벤트 기반 정산 파이프라인 도입으로 일일 수작업 2시간 절감", "설계 리뷰와 페어 프로그래밍을 통해 팀의 지식 공유 문화 구축"],
          "technologies": ["TypeScript", "Node.js", "PostgreSQL", "AWS"]
        },
        {
          "company": "모노 데이터",
          "role": "Backend Engineer",
          "startDate": "2021-01",
          "endDate": "2023-02",
          "description": "여러 서비스의 데이터를 한곳에서 분석하는 SaaS 제품을 개발했습니다.",
          "highlights": ["데이터 수집 작업의 재시도 및 모니터링 체계 구축", "조회 패턴 분석과 인덱스 개선으로 주요 대시보드 로딩 시간 60% 단축"],
          "technologies": ["Python", "FastAPI", "Redis", "Docker"]
        }
      ],
      "projects": [
        {
          "name": "Atlas · 서비스 상태 모니터링",
          "role": "설계 및 개발",
          "startDate": "2024-02",
          "endDate": "2024-06",
          "description": "소규모 팀을 위한 서비스 상태 모니터링 도구. 장애를 빠르게 파악하고 대응 과정을 기록합니다.",
          "highlights": ["상태 확인, 알림, 장애 타임라인을 하나의 워크플로로 연결"],
          "technologies": ["TypeScript", "SQLite", "Docker"],
          "links": [{ "label": "Source code", "url": "https://github.com/example/atlas" }]
        }
      ],
      "skills": [
        { "category": "Languages", "items": ["TypeScript", "JavaScript", "Python", "SQL"] },
        { "category": "Backend & Data", "items": ["Node.js", "PostgreSQL", "Redis", "REST API"] },
        { "category": "Infrastructure", "items": ["AWS", "Docker", "GitHub Actions"] }
      ],
      "education": [{ "institution": "한빛대학교", "degree": "학사", "field": "컴퓨터공학", "startDate": "2016-03", "endDate": "2020-02" }],
      "certifications": [{ "name": "AWS Certified Solutions Architect – Associate", "issuer": "Amazon Web Services", "date": "2024-05", "url": "https://example.com/certificate" }],
      "awards": [{ "name": "오픈소스 해커톤 우수상", "issuer": "한빛 개발자 커뮤니티", "date": "2023-11", "description": "지역 커뮤니티를 위한 공공데이터 검색 서비스 개발" }],
      "languages": [{ "name": "한국어", "level": "모국어" }, { "name": "영어", "level": "업무 커뮤니케이션 가능" }],
      "openSource": [{ "name": "Query Kit", "description": "쿼리 빌더의 오류 메시지 개선 및 한국어 문서 기여", "url": "https://github.com/example/query-kit" }],
      "publications": [{ "title": "작은 팀의 이벤트 기반 아키텍처", "date": "2024-08", "description": "서비스의 성장에 맞춰 점진적으로 이벤트를 도입한 경험", "url": "https://example.com/blog/events" }],
      "speech": [{ "title": "측정에서 시작하는 API 성능 개선", "date": "2024-09", "description": "Backend Meetup · 서울", "url": "https://example.com/talks/performance" }]
    };
    const html = renderResume(validateResume(example));
    const expectedContent = [
      '복잡한 문제를 명료한 서비스로 만듭니다.',
      '노스스타 랩스',
      '주문 처리 구조를 개선해 API 응답 시간을 42% 단축',
      'TypeScript',
      'Atlas · 서비스 상태 모니터링',
      '한빛대학교',
      'AWS Certified Solutions Architect – Associate',
      '오픈소스 해커톤 우수상',
      '한국어',
      'Query Kit',
      '작은 팀의 이벤트 기반 아키텍처',
      '측정에서 시작하는 API 성능 개선',
    ];

    for (const content of expectedContent) {
      assert.ok(html.includes(content), `예제 콘텐츠가 렌더링되지 않음: ${content}`);
    }
  });
});
