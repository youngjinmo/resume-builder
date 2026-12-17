import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateResume } from '../.build/src/validate.js';

describe('validateResume', () => {
  it('주어진 필수 필드가 있는 설정에서 locale을 생략하면 기본 언어 ko를 적용한다', () => {
    const input = {
      theme: 'minimal',
      profile: { name: '홍길동', headline: 'Backend Developer' },
    };

    const resume = validateResume(input);

    assert.equal(resume.locale, 'ko');
    assert.equal(resume.theme, 'minimal');
    assert.equal(resume.profile.name, '홍길동');
  });

  it('주어진 지원 언어 en을 설정하면 검증 결과에 유지한다', () => {
    const resume = validateResume({
      theme: 'executive',
      locale: 'en',
      profile: { name: 'Alex Kim', headline: 'Software Engineer' },
    });

    assert.equal(resume.locale, 'en');
  });

  it('지원하는 테마를 설정하면 검증 결과에 유지한다', () => {
    for (const theme of ['minimal', 'executive', 'studio', 'editorial', 'prism', 'github', 'swiss', 'letterpress', 'ledger']) {
      const resume = validateResume({
        theme,
        profile: { name: '홍길동', headline: '개발자' },
      });

      assert.equal(resume.theme, theme);
    }
  });

  it('주어진 테마가 누락된 설정을 검증하면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({ profile: { name: '홍길동', headline: '개발자' } }),
    );
  });

  it('주어진 지원하지 않는 테마를 설정하면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({
        theme: 'colorful',
        profile: { name: '홍길동', headline: '개발자' },
      }),
    );
  });

  it('주어진 프로필 이름이 없는 설정을 검증하면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({ theme: 'minimal', profile: { headline: '개발자' } }),
    );
  });

  it('주어진 HTTPS 이미지 URL과 표시 여부가 있는 프로필 이미지를 검증하면 값이 유지된다', () => {
    const resume = validateResume({
      theme: 'minimal',
      profile: {
        name: '홍길동',
        headline: '개발자',
        image: { url: 'https://images.example.com/profile.jpg', visibility: 'y' },
      },
    });

    assert.deepEqual(resume.profile.image, {
      url: 'https://images.example.com/profile.jpg',
      visibility: 'y',
    });
  });

  it('주어진 HTTPS 이미지 URL과 숨김 여부가 있는 프로필 이미지를 검증하면 값이 유지된다', () => {
    const resume = validateResume({
      theme: 'minimal',
      profile: {
        name: '홍길동',
        headline: '개발자',
        image: { url: 'https://images.example.com/profile.jpg', visibility: 'n' },
      },
    });

    assert.equal(resume.profile.image.visibility, 'n');
  });

  it('주어진 HTTP 이미지 URL을 프로필에 설정하면 검증 결과에 유지한다', () => {
    const resume = validateResume({
      theme: 'minimal',
      profile: {
        name: '홍길동',
        headline: '개발자',
        image: { url: 'http://images.example.com/profile.jpg', visibility: 'y' },
      },
    });

    assert.equal(resume.profile.image.url, 'http://images.example.com/profile.jpg');
  });

  it('주어진 프로필 이미지의 URL이 없거나 HTTP 또는 HTTPS가 아니면 오류를 던진다', () => {
    for (const image of [
      { visibility: 'y' },
      { url: '/images/profile.jpg', visibility: 'y' },
      { url: 'file:///images/profile.jpg', visibility: 'y' },
      { url: 'mailto:profile@example.com', visibility: 'y' },
    ]) {
      assert.throws(() =>
        validateResume({
          theme: 'minimal',
          profile: { name: '홍길동', headline: '개발자', image },
        }),
      );
    }
  });

  it('주어진 프로필 이미지의 표시 여부가 y 또는 n이 아니면 오류를 던진다', () => {
    for (const visibility of ['yes', 'no', true, '']) {
      assert.throws(() =>
        validateResume({
          theme: 'minimal',
          profile: {
            name: '홍길동',
            headline: '개발자',
            image: { url: 'https://images.example.com/profile.jpg', visibility },
          },
        }),
      );
    }
  });

  it('주어진 프로필 이미지에 표시 여부가 없으면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({
        theme: 'minimal',
        profile: {
          name: '홍길동',
          headline: '개발자',
          image: { url: 'https://images.example.com/profile.jpg' },
        },
      }),
    );
  });

  it('주어진 프로필 직무가 없는 설정을 검증하면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({ theme: 'minimal', profile: { name: '홍길동' } }),
    );
  });

  it('주어진 지원하지 않는 locale을 설정하면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({
        theme: 'minimal',
        locale: 'ja',
        profile: { name: '홍길동', headline: '개발자' },
      }),
    );
  });

  it('주어진 경력 시작일이 YYYY-MM 형식이 아니면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({
        theme: 'minimal',
        profile: { name: '홍길동', headline: '개발자' },
        experience: [
          {
            company: 'Example',
            role: 'Developer',
            startDate: '2024/01',
          },
        ],
      }),
    );
  });

  it('주어진 경력 시작 월이 유효하지 않으면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({
        theme: 'minimal',
        profile: { name: '홍길동', headline: '개발자' },
        experience: [
          {
            company: 'Example',
            role: 'Developer',
            startDate: '2024-13',
          },
        ],
      }),
    );
  });

  it('주어진 경력의 필수 회사명이 없으면 오류에 필드 경로를 포함한다', () => {
    assert.throws(
      () =>
        validateResume({
          theme: 'minimal',
          profile: { name: '홍길동', headline: '개발자' },
          experience: [{ role: 'Developer', startDate: '2024-01' }],
        }),
      /experience\[0\]\.company/,
    );
  });

  it('주어진 발표 날짜가 YYYY 또는 YYYY-MM 형식이면 검증 결과에 유지한다', () => {
    const resume = validateResume({
      theme: 'minimal',
      profile: { name: '홍길동', headline: '개발자' },
      speech: [
        { title: '연간 발표', date: '2024' },
        { title: '월별 발표', date: '2024-05' },
      ],
    });

    assert.deepEqual(
      resume.speech?.map(({ date }) => date),
      ['2024', '2024-05'],
    );
  });

  it('주어진 projects 항목에서 필수 이름이 누락되면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({
        theme: 'minimal',
        profile: { name: '홍길동', headline: '개발자' },
        projects: [{ role: 'Maintainer', startDate: '2024-01' }],
      }),
    );
  });

  it('주어진 skills 항목의 items가 배열이 아니면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({
        theme: 'minimal',
        profile: { name: '홍길동', headline: '개발자' },
        skills: [{ category: 'Backend', items: 'Node.js' }],
      }),
    );
  });

  it('주어진 프로필 링크가 javascript URL이면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({
        theme: 'minimal',
        profile: {
          name: '홍길동',
          headline: '개발자',
          links: [{ label: '프로필', url: 'javascript:alert(1)' }],
        },
      }),
    );
  });

  it('주어진 인증 URL이 HTTP 또는 HTTPS가 아니면 오류를 던진다', () => {
    assert.throws(() =>
      validateResume({
        theme: 'minimal',
        profile: { name: '홍길동', headline: '개발자' },
        certifications: [
          { name: 'Example Certificate', issuer: 'Example', date: '2024-01', url: 'file:///tmp/cert' },
        ],
      }),
    );
  });
});
