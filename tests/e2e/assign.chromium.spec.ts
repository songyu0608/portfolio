// 프로젝트 링크는 두 빌드 모두 확인하고 연락처 캡처는 어사인용에서만 실행한다.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { locales, ui } from './support/site';
import { openTerminal, runCommand, terminalLog } from './support/command-ui';

for (const locale of locales) {
  test(`개인 프로젝트 저장소와 내부 상세 링크 ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/projects/`);
    const section = page.locator(
      'section[aria-labelledby="projects-personal-title"]',
    );
    const repositories = section.locator('a[href^="https://github.com/"]');
    if (process.env.SITE_VARIANT === 'assign') {
      await expect(repositories).toHaveCount(0);
    } else {
      await expect(repositories.first()).toBeVisible();
    }
    await expect(
      section.locator(`a[href^="/${locale}/projects/"]`).first(),
    ).toBeVisible();
  });

  const data = JSON.parse(readFileSync(`dist/${locale}/commands.json`, 'utf8'));
  for (const width of [1280, 375]) {
    test(`assign Contact·footer·terminal ${locale} ${width}`, async ({
      page,
    }, info) => {
      test.skip(data.contact.links.length > 0, '기본 빌드는 기존 E2E로 확인');
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${locale}/contact/`);
      await expect(page.locator('main a[href^="mailto:"]')).toHaveText(
        data.contact.email.address,
      );
      await expect(page.locator('main li')).toHaveCount(1);
      await expect(page.locator('footer li')).toHaveCount(1);
      await expect(page.locator('footer a')).toHaveAttribute(
        'href',
        `mailto:${data.contact.email.address}`,
      );
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const contact = info.outputPath(`assign-${locale}-${width}-contact.png`);
      await page.screenshot({ path: contact, fullPage: true });
      await info.attach('Contact and footer', {
        path: contact,
        contentType: 'image/png',
      });
      const input = await openTerminal(page, locale);
      await runCommand(input, 'contact');
      await expect(
        terminalLog(page, locale).getByRole('link', {
          name: data.contact.email.address,
        }),
      ).toBeVisible();
      await expect(terminalLog(page, locale)).not.toContainText(
        ui[locale].contact.method.github,
      );
      await expect(terminalLog(page, locale)).not.toContainText(
        ui[locale].contact.method.linkedin,
      );
      const terminal = info.outputPath(
        `assign-${locale}-${width}-terminal.png`,
      );
      await page.screenshot({ path: terminal, fullPage: true });
      await info.attach('Terminal contact', {
        path: terminal,
        contentType: 'image/png',
      });
    });
  }
}
