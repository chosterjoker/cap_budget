export type CalendarEvent = {
  id: string;
  name: string;
  date: Date;
  time: string | null;
  eventType: string | null;
  audience: string | null;
  isInformational: boolean;
  weekNumber: number | null;
  weekLabel: string | null;
  total: number;
  byCategory: { name: string; amount: number }[];
};
