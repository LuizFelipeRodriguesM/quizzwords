export interface Phrase {
  id: number;
  en: string;
  pt: string;
  category: string;
  context?: string;
}

export interface PhraseCategory {
  id: string;
  name: string;
  color: string;
}

export interface PhrasesData {
  phrases: Phrase[];
  categories: PhraseCategory[];
}
