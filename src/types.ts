export interface EventImage {
  id: string;
  url: string; // Base64 or placeholder url.
  fileName: string;
  uploaderName: string;
  uploadedAt: string;
}

export interface Feedback {
  id: string;
  eventId: string;
  attendeeName: string;
  rating1: number; // Content Quality
  rating2: number; // Speaker Effectiveness
  rating3: number; // Venue & Logistics Comfort
  rating4: number; // Pacing of Sessions
  rating5: number; // Practical / Hands-on usefulness
  rating6: number; // Engagement & Interaction
  comments: string; // Overall Insights
  sentiment: 'positive' | 'neutral' | 'negative';
  aiReply: string; // AI generated suggestion/reply
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  status: 'past' | 'present' | 'upcoming';
  speaker: string;
  speakerTitle: string;
  location: string;
  bannerUrl: string;
  attendeesCount: number;
  isRegistered: boolean;
  images: EventImage[];
  feedback: Feedback[];
}

export interface OrganizationStats {
  totalEvents: number;
  totalFeedback: number;
  positiveRatio: number; // percentage of positive sentiment
  categoryBreakdown: { category: string; count: number }[];
  pacingAverage: number;
  contentQualityAverage: number;
}
