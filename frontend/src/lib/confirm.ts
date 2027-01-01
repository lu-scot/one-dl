import { useChoose } from 'lus-design/components/confirm-dialog';
import { useCallback } from 'react';

import { t } from './i18n';

export interface Question {
  title: string;
  text: string;
  /** The button that says yes, named after what it does. */
  action: string;
  destructive?: boolean;
}

type Ask = (question: Question) => Promise<boolean>;

export function useConfirm(): Ask {
  const choose = useChoose();
  return useCallback(async ({ title, text, action, destructive }) => {
    const answer = await choose(text, {
      title,
      actions: [{ value: 'yes', label: action, variant: destructive ? 'destructive' : 'default' }],
      cancelLabel: t('action.cancel')
    });
    return answer === 'yes';
  }, [choose]);
}
