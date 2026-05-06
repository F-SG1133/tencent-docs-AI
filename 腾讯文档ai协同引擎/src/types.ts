export interface Task {
  id: string;
  title: string;
  role: string;
  status: 'todo' | 'done';
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface Conflict {
  id: string;
  type: 'fact' | 'logic' | 'style';
  description: string;
  recommendation: string;
}

export interface DiscussionMessage {
  id: string;
  author: string;
  text: string;
  isAI: boolean;
  timestamp: string;
}

export type ActiveTab = 'personal' | 'team';

export interface DocState {
  title: string;
  content: string;
  progress: number;
  risks: string[];
  tasks: Task[];
  comments: Comment[];
  conflicts: Conflict[];
  discussion: DiscussionMessage[];
  isAnalyzing: boolean;
  activeTab: ActiveTab;
  autocompleteEnabled: boolean;
}
