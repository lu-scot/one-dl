import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { answer, button, question, render, serve, settle, type } from '../../test/render';
import { SettingsPage } from './SettingsPage';

const sites = ['accounts.google.com', 'ads.google.com', 'google.com', 'reddit.com'].map((domain) => ({ domain, updated_at: 1 }));

describe('SettingsPage', () => {
  it('opens on the site a failed download needs and removes only that one', async () => {
    const fetch = serve({ 'GET /api/cookies': { body: sites }, 'DELETE /api/cookies/reddit.com': { status: 204, body: null } });
    await render(<SettingsPage site="old.reddit.com" />);
    await settle();
    const rows = [...document.querySelectorAll('.dl-search li .dl-title')].map((row) => row.textContent);
    expect(rows).toEqual(['reddit.com']);
    act(() => document.querySelector<HTMLButtonElement>('button[aria-label="Remove the cookies of reddit.com"]')!.click());
    await settle();
    expect(fetch).toHaveBeenCalledWith('/api/cookies/reddit.com', expect.objectContaining({ method: 'DELETE' }));
  });

  it('opens the picker, imports the selected file and filters sites by the typed query', async () => {
    const fetch = serve({ 'GET /api/cookies': { body: sites }, 'PUT /api/cookies': { body: [] } });
    await render(<SettingsPage site={null} />);
    await settle();
    const picker = document.querySelector<HTMLInputElement>('input[type=file]')!;
    const open = vi.spyOn(picker, 'click');
    act(() => button('Upload cookies.txt').click());
    expect(open).toHaveBeenCalledOnce();
    Object.defineProperty(picker, 'files', { value: [new File(['example'], 'cookies.txt')] });
    act(() => { picker.dispatchEvent(new Event('change', { bubbles: true })); });
    await settle();
    expect(fetch).toHaveBeenCalledWith('/api/cookies', expect.objectContaining({ method: 'PUT', body: 'example' }));
    type(document.querySelector('input[type=search]')!, 'reddit');
    expect(document.querySelector('.dl-search li .dl-title')!.textContent).toBe('reddit.com');
  });

  it('dismisses the delete prompt on history navigation without removing cookies', async () => {
    const fetch = serve({ 'GET /api/cookies': { body: sites } });
    await render(<SettingsPage site={null} />);
    await settle();
    act(() => button('Delete all').click());
    expect(question()).not.toBeNull();
    await act(async () => { window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(question()).toBeNull();
    expect(fetch).not.toHaveBeenCalledWith('/api/cookies', expect.objectContaining({ method: 'DELETE' }));
  });

  it('deletes every cookie only after the user confirms', async () => {
    const fetch = serve({ 'GET /api/cookies': { body: sites }, 'DELETE /api/cookies': { status: 204, body: null } });
    await render(<SettingsPage site={null} />);
    await settle();
    expect(document.querySelector('.dl-title')!.textContent).toBe('4 sites');
    const deleteAll = [...document.querySelectorAll('button')].find((button) => button.textContent === 'Delete all')!;
    act(() => deleteAll.click());
    await answer(false);
    expect(fetch).not.toHaveBeenCalledWith('/api/cookies', expect.objectContaining({ method: 'DELETE' }));
    act(() => deleteAll.click());
    await answer(true);
    expect(fetch).toHaveBeenCalledWith('/api/cookies', expect.objectContaining({ method: 'DELETE' }));
  });
});
