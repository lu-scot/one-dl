import { SquarePlay } from 'lucide-react';
import { Action, SwitchList } from 'lus-design/components/forms/Controls';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import type { NewLink, Playlist } from '../../lib/api';
import { duration } from '../../lib/format';
import { t, tCount } from '../../lib/i18n';
import { Reveal } from '../../lib/Reveal';

/** The videos of a playlist the server has read: the user picks some and adds
 *  them to the queue. */
export function PlaylistVideos({
  playlist,
  pending,
  error,
  onAdd,
  onCancel
}: {
  playlist: Playlist;
  pending: boolean;
  error: Error | null;
  onAdd: (links: NewLink[]) => void;
  onCancel: () => void;
}) {
  // By position: a playlist can hold the same video twice.
  const [chosen, setChosen] = useState(() => new Set(playlist.entries.keys()));
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onAdd(playlist.entries.filter((_, index) => chosen.has(index)).map(({ url, title }) => ({ url, title })));
  };

  return (
    <form onSubmit={submit}>
      <h2 id="add-title" ref={heading} tabIndex={-1} className="appearance-group-title dl-sheet-title" style={{ outline: 'none' }}>
        {playlist.title ?? t('playlist.label')}
      </h2>
      <SwitchList
        options={playlist.entries.map((entry, id) => ({
          id,
          icon: <SquarePlay />,
          title: entry.title ?? entry.url,
          detail: entry.duration === null ? '' : duration(entry.duration)
        }))}
        all={t('playlist.all')}
        chosen={chosen}
        onChange={setChosen}
      />
      {playlist.more && (
        <p className="dl-note" style={{ marginTop: '0.875rem' }}>
          {t('playlist.more', { count: playlist.entries.length })}
        </p>
      )}
      <Reveal>
        {error && (
          <p className="dl-detail is-error" role="alert">
            {error.message}
          </p>
        )}
      </Reveal>
      <div className="dl-actions" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
        <Action onClick={onCancel}>
          {t('action.cancel')}
        </Action>
        <Action type="submit" variant="primary" disabled={pending || chosen.size === 0}>
          {tCount('playlist.download', chosen.size)}
        </Action>
      </div>
    </form>
  );
}
