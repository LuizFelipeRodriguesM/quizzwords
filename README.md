# 📚 QuizzWords

A flashcard app for learning English vocabulary, built with Next.js 16 and React 19.

![Next.js](https://img.shields.io/badge/Next.js-16.1.2-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?logo=tailwindcss)

## ✨ Features

- **Interactive Flashcards**: Cards with smooth animations using GSAP
- **Text-to-Speech**: Listen to word pronunciations in English
- **Categorization**: Words organized by categories (verbs, nouns, adjectives, etc.)
- **Progress Tracking**: Mark words as "known" or "unknown" to track your learning
- **Word List**: View all words in a searchable table format
- **Keyboard Shortcuts**: Navigate quickly using keyboard
- **Responsive Design**: Interface optimized for mobile and desktop

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Bun (recommended) or npm/yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/quizzwords.git
cd quizzwords

# Install dependencies
bun install

# Start the development server
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` / `Enter` | Flip the card |
| `←` | Previous card |
| `→` | Next card |
| `K` or `1` | Mark as "Known" |
| `U` or `2` | Mark as "Unknown" |

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/)
- **UI**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Components**: [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)
- **Animations**: [GSAP](https://gsap.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)

## 📁 Project Structure

```
quizzwords/
├── app/                  # Next.js App Router
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/           # React components
│   ├── flashcard.tsx     # Flashcard component
│   ├── words-table.tsx   # Words table
│   └── ui/               # UI components (shadcn)
├── data/                 # Static data
│   └── words.json        # Words database
├── hooks/                # Custom hooks
│   └── use-speech.ts     # Text-to-speech hook
├── scripts/              # Utility scripts
│   └── generate-words.ts # Word generator
├── types/                # TypeScript definitions
│   └── word.ts           # Word types
└── lib/                  # Utilities
    └── utils.ts          # Helper functions
```

## 📝 Available Scripts

```bash
bun dev      # Start development server
bun build    # Create production build
bun start    # Start production server
bun lint     # Run linter
```

## 🎨 Customization

### Adding New Words

Edit the `data/words.json` file following this structure:

```json
{
  "id": 1,
  "word": "example",
  "pronunciation": "/ɪɡˈzæmpəl/",
  "translation": "exemplo",
  "category": "noun",
  "frequency": 100,
  "examples": [
    {
      "en": "This is an example.",
      "pt": "Isso é um exemplo."
    }
  ]
}
```

## 📄 License

This project is under the MIT license.

---

Made with ❤️ to make learning English fun!
