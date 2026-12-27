import { globSync, readFileSync } from 'node:fs';
import { parseDocument } from 'yaml';

const content = new URL('../src/content/', import.meta.url);

// Astro의 YAML 설정을 맞추되 파서가 보여 주는 원문과 스택은 전달하지 않는다.
export function readYaml(file) {
  try {
    const document = parseDocument(readFileSync(file, 'utf8'), {
      customTags: ['timestamp'],
      merge: true,
      schema: 'core',
      prettyErrors: false,
    });
    if (document.errors.length || document.warnings.length) throw new Error();
    return document.toJS();
  } catch {
    throw new Error('[variant] Invalid content YAML');
  }
}

export function checkContentYaml() {
  for (const file of globSync('**/*.{yaml,yml}', { cwd: content })) {
    readYaml(new URL(file, content));
  }
}
