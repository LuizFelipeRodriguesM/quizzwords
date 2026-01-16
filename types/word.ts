export interface Example {
  en: string;
  pt: string;
}

export interface Word {
  id: number;
  word: string;
  translation: string;
  pronunciation: string;
  category: string;
  frequency: number;
  examples: Example[];
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface WordsData {
  words: Word[];
  categories: Category[];
}

