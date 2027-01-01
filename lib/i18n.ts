import en from "@/locales/en.json";
import de from "@/locales/de.json";
import type { Language } from "@/data/catalog";

export const messages = { en, de } as const;
export type MessageKey = keyof typeof en;
export type Messages = typeof en;

export function getMessages(language: Language): Messages {
  return messages[language];
}
