// A picked image that only exists on the device until the event is created.
export type DraftImage = {
  uri: string;
  mimeType: string | null;
};

// Everything the user fills in while creating an event, shared between the steps.
export type EventDraft = {
  images: DraftImage[];
  title: string;
  description: string;
  location: string;
  startsAt: Date | null;
  endsAt: Date | null;
  maxAttendees: number | null;
  organizationId: string | null;
  interestIds: string[];
};

export const emptyEventDraft: EventDraft = {
  images: [],
  title: '',
  description: '',
  location: '',
  startsAt: null,
  endsAt: null,
  maxAttendees: null,
  organizationId: null,
  interestIds: [],
};
