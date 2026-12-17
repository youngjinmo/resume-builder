import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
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
        talks: [],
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

  it('주어진 전체 예제 이력서를 렌더링하면 모든 섹션의 대표 정보와 소개 본문을 표시한다', async () => {
    const examplePath = fileURLToPath(new URL('../examples/resume.json', import.meta.url));
    const example = JSON.parse(await readFile(examplePath, 'utf8'));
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
