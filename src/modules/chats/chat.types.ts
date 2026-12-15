export interface ChatDetails {
  id: string;
  type: 'ONE_TO_ONE' | 'GROUP';
  pairKey: string | null;
  title: string | null;
  createdAt: Date;
  updatedAt: Date;
  memberIds: string[];
}
