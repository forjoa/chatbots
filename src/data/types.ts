// Shared types for demo configuration, chat messages, and context cards.

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ContextCardRow = {
  label: string;
  value: string;
};

export type ContextCard = {
  title: string;
  icon: string;
  rows: ContextCardRow[];
};

export type DemoConfig = {
  id: string;
  tabLabel: string;
  botName: string;
  botSubtitle: string;
  welcomeMessage: string;
  /** Server-only system prompt sent to the model. Never rendered on the client. */
  systemPrompt: string;
  /** Mock data shown in the context panel so it's visually clear what the bot knows. */
  contextCards: ContextCard[];
};
