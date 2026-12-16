// A picked image that only exists on the device until the event is created.
export type DraftImage = {
  uri: string;
  mimeType: string | null;
};

// Everything the user fills in while creating an event, shared between the steps.
export type EventDraft = {
  image: DraftImage | null;
  title: string;
  description: string;
  location: string;
  startsAt: Date | null;
  endsAt: Date | null;
  maxAttendees: number | null;
  organizationId: string | null;
  // Only used to show the chosen organization, not saved separately.
  organizationName: string | null;
  interestIds: string[];
};

export const emptyEventDraft: EventDraft = {
  image: null,
  title: '',
  description: '',
  location: '',
  startsAt: null,
  endsAt: null,
  maxAttendees: null,
  organizationId: null,
  organizationName: null,
  interestIds: [],
};
