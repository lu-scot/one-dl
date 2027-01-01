import { act } from 'react';
import { describe, expect, it } from 'vitest';

import { answer, button, question, render, settle } from '../test/render';
import { useConfirm } from './confirm';

const answers: boolean[] = [];

function Asks() {
  const confirm = useConfirm();
  return (
    <button type="button" onClick={async () => answers.push(await confirm({ title: 'Delete it?', text: 'For good.', action: 'Delete' }))}>
      Ask
    </button>
  );
}

describe('useConfirm', () => {
  it('says yes only with its button, also after an earlier yes', async () => {
    answers.length = 0;
    await render(<Asks />);
    const ask = () => act(() => button('Ask').click());
    ask();
    expect(question()).toContain('Delete it?For good.');
    await answer(true);
    expect(question()).toBeNull();
    ask();
    await answer(false);
    // Escape closes the dialog by itself, with no button.
    ask();
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    ask();
    await settle();
    await act(async () => {
      const backdrop = document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]')!;
      backdrop.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
      backdrop.click();
    });
    expect(answers).toEqual([true, false, false, false]);
  });

  it('restores focus to the caller only after the last queued question', async () => {
    answers.length = 0;
    await render(<Asks />);
    const trigger = button('Ask');
    trigger.focus();
    act(() => {
      trigger.click();
      trigger.click();
    });
    await answer(false);
    expect(question()).toContain('Delete it?');
    expect(document.activeElement).not.toBe(trigger);
    await answer(true);
    expect(answers).toEqual([false, true]);
    expect(document.activeElement).toBe(trigger);
  });

  it('stays open on a tap on its text', async () => {
    await render(<Asks />);
    act(() => button('Ask').click());
    act(() => document.querySelector<HTMLElement>('[role="alertdialog"] h2')!.click());
    expect(question()).not.toBeNull();
  });
});
