# 📚 QuizzWords

Um aplicativo de flashcards para aprendizado de vocabulário em inglês, construído com Next.js 16 e React 19.

![Next.js](https://img.shields.io/badge/Next.js-16.1.2-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?logo=tailwindcss)

## ✨ Funcionalidades

- **Flashcards Interativos**: Cards com animações suaves usando GSAP
- **Síntese de Voz**: Ouça a pronúncia das palavras em inglês
- **Categorização**: Palavras organizadas por categorias (verbos, substantivos, adjetivos, etc.)
- **Progresso**: Marque palavras como "sei" ou "não sei" para acompanhar seu aprendizado
- **Lista de Palavras**: Visualize todas as palavras em formato de tabela com busca
- **Atalhos de Teclado**: Navegue rapidamente usando o teclado
- **Design Responsivo**: Interface otimizada para mobile e desktop

## 🚀 Começando

### Pré-requisitos

- Node.js 18+
- Bun (recomendado) ou npm/yarn

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/quizzwords.git
cd quizzwords

# Instale as dependências
bun install

# Inicie o servidor de desenvolvimento
bun dev
```

Acesse [http://localhost:3000](http://localhost:3000) no seu navegador.

## ⌨️ Atalhos de Teclado

| Tecla | Ação |
|-------|------|
| `Espaço` / `Enter` | Virar o card |
| `←` | Card anterior |
| `→` | Próximo card |
| `K` ou `1` | Marcar como "Sei" |
| `U` ou `2` | Marcar como "Não sei" |

## 🛠️ Tecnologias

- **Framework**: [Next.js 16](https://nextjs.org/)
- **UI**: [React 19](https://react.dev/)
- **Estilização**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Componentes**: [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)
- **Animações**: [GSAP](https://gsap.com/)
- **Ícones**: [Lucide React](https://lucide.dev/)
- **Linguagem**: [TypeScript](https://www.typescriptlang.org/)

## 📁 Estrutura do Projeto

```
quizzwords/
├── app/                  # App Router do Next.js
│   ├── layout.tsx        # Layout principal
│   ├── page.tsx          # Página inicial
│   └── globals.css       # Estilos globais
├── components/           # Componentes React
│   ├── flashcard.tsx     # Componente de flashcard
│   ├── words-table.tsx   # Tabela de palavras
│   └── ui/               # Componentes UI (shadcn)
├── data/                 # Dados estáticos
│   └── words.json        # Base de palavras
├── hooks/                # Custom hooks
│   └── use-speech.ts     # Hook de síntese de voz
├── scripts/              # Scripts utilitários
│   └── generate-words.ts # Gerador de palavras
├── types/                # Definições TypeScript
│   └── word.ts           # Tipos de palavras
└── lib/                  # Utilitários
    └── utils.ts          # Funções auxiliares
```

## 📝 Scripts Disponíveis

```bash
bun dev      # Inicia o servidor de desenvolvimento
bun build    # Cria a build de produção
bun start    # Inicia o servidor de produção
bun lint     # Executa o linter
```

## 🎨 Personalização

### Adicionando Novas Palavras

Edite o arquivo `data/words.json` seguindo a estrutura:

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

## 📄 Licença

Este projeto está sob a licença MIT.

---

Feito com ❤️ para aprender inglês de forma divertida!

