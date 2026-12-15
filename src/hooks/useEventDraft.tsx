import { createContext, useContext, useState, type ReactNode } from 'react';

import { emptyEventDraft, type EventDraft } from '@/types/events';

type EventDraftContextValue = {
  draft: EventDraft;
  updateDraft: (values: Partial<EventDraft>) => void;
};

const EventDraftContext = createContext<EventDraftContextValue | null>(null);

// Wraps the create-event flow so every step reads and writes the same draft.
// The draft disappears when the flow is closed, since the provider unmounts.
export function EventDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<EventDraft>(emptyEventDraft);

  const updateDraft = (values: Partial<EventDraft>) => {
    setDraft((prev) => ({ ...prev, ...values }));
  };

  return <EventDraftContext value={{ draft, updateDraft }}>{children}</EventDraftContext>;
}

export function useEventDraft() {
  const context = useContext(EventDraftContext);
  if (!context) throw new Error('useEventDraft must be used inside EventDraftProvider');

  return context;
}
