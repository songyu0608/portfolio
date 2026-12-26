// 프로젝트 링크는 두 빌드 모두 확인하고 연락처 캡처는 어사인용에서만 실행한다.
import { expect, test } from '@playwright/test';
import { commandData, locales, ui } from './support/site';
import { openTerminal, runCommand, terminalLog } from './support/command-ui';

const variant = process.env.SITE_VARIANT ?? 'default';
if (variant !== 'default' && variant !== 'assign')
  throw new Error('Unknown SITE_VARIANT');

for (const locale of locales) {
  test(`개인 프로젝트 저장소와 내부 상세 링크 ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/projects/`);
    const section = page.locator(
      'section[aria-labelledby="projects-personal-title"]',
    );
    const repositories = section.locator('a[href^="https://github.com/"]');
    if (variant === 'assign') {
      await expect(repositories).toHaveCount(0);
    } else {
      await expect(repositories.first()).toBeVisible();
    }
    await expect(
      section.locator(`a[href^="/${locale}/projects/"]`).first(),
    ).toBeVisible();
  });

  for (const width of [1280, 375]) {
    test(`assign Contact·footer·terminal ${locale} ${width}`, async ({
      page,
    }, info) => {
      test.skip(variant === 'default', '기본 빌드는 기존 E2E로 확인');
      const { email, links } = commandData(locale).contact;
      expect(Array.isArray(links) && links.length === 0).toBe(true);
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${locale}/contact/`);
      // 실패 메시지와 첨부 이미지에 주소를 남기지 않는다.
      const mail = page.locator('main a[href^="mailto:"]');
      expect((await mail.textContent()) === email.address).toBe(true);
      await expect(page.locator('main li')).toHaveCount(1);
      await expect(page.locator('footer li')).toHaveCount(1);
      const href = `mailto:${email.address}`;
      expect((await mail.getAttribute('href')) === href).toBe(true);
      expect(
        (await page.locator('footer a').getAttribute('href')) === href,
      ).toBe(true);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const mask = [page.locator('a[href^="mailto:"]')];
      const contact = info.outputPath(`assign-${locale}-${width}-contact.png`);
      await page.screenshot({ path: contact, fullPage: true, mask });
      await info.attach('Contact and footer', {
        path: contact,
        contentType: 'image/png',
      });
      const input = await openTerminal(page, locale);
      await runCommand(input, 'contact');
      const log = terminalLog(page, locale);
      const link = log.getByRole('link');
      await expect(link).toHaveCount(1);
      await expect(link).toBeVisible();
      expect((await link.textContent()) === email.address).toBe(true);
      expect((await link.getAttribute('href')) === href).toBe(true);
      const output = await log.innerText();
      expect(output.includes(ui[locale].contact.method.github)).toBe(false);
      expect(output.includes(ui[locale].contact.method.linkedin)).toBe(false);
      const terminal = info.outputPath(
        `assign-${locale}-${width}-terminal.png`,
      );
      await page.screenshot({ path: terminal, fullPage: true, mask });
      await info.attach('Terminal contact', {
        path: terminal,
        contentType: 'image/png',
      });
    });
  }
}
