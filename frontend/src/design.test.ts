import { expect, it } from 'vitest';

it('keeps form controls, dialogs and theme definitions in Lu’s Design', () => {
  const sources = import.meta.glob<string>(['./**/*.tsx', '!./**/*.test.tsx', '!./test/**'], { query: '?raw', import: 'default', eager: true });
  const styles = import.meta.glob<string>('./**/*.css', { query: '?raw', import: 'default', eager: true });
  expect(Object.keys(sources).length).toBeGreaterThan(0);
  expect(Object.keys(styles).length).toBeGreaterThan(0);
  for (const [file, text] of Object.entries(sources)) {
    expect(text, file).not.toMatch(/<(button|input|textarea|select|dialog|progress)\b|<[a-z][^>]*role="(switch|alertdialog|progressbar)"/);
  }
  for (const [file, text] of Object.entries(styles)) {
    expect(text, file).not.toMatch(/--(foreground|background|primary|card|muted|ring|destructive|section|ease-spring)\s*:|\.(form-control|btn|form-check-input)\b/);
  }
});
