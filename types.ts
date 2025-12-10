export interface OrganizationTip {
  title: string;
  description: string;
  suggestedProduct?: string;
}

export interface RoomAnalysis {
  roomType: string;
  clutterLevel: 'Low' | 'Medium' | 'High';
  summary: string;
  identifiedItems: string[];
  organizationTips: OrganizationTip[];
  actionPlan: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}
