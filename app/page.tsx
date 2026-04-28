"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WordsTable } from "@/components/words-table";
import { Flashcard } from "@/components/flashcard";
import { PhraseFlashcard } from "@/components/phrase-flashcard";
import { PhrasesTable } from "@/components/phrases-table";
import wordsData from "@/data/words.json";
import phrasesData from "@/data/phrases.json";
import { BookOpen, Layers, MessageCircle, BookA } from "lucide-react";

type Mode = "words" | "phrases";

export default function Home() {
  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("words");

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.fromTo(
      headerRef.current,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.5 }
    ).fromTo(
      contentRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4 },
      "-=0.2"
    );
  }, []);

  return (
    <main className="min-h-[100dvh] gradient-bg">
      <div className="px-4 py-4 pb-8 max-w-lg mx-auto">
        <header ref={headerRef} className="text-center mb-4">
          <h1 className="text-2xl font-light tracking-tight">
            Quizz<span className="text-primary font-normal">Words</span>
          </h1>
        </header>

        <div ref={contentRef} className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5 bg-secondary/50 p-1 rounded-md">
            <button
              onClick={() => setMode("words")}
              className={`flex items-center justify-center gap-2 text-sm h-9 rounded-sm transition-colors ${
                mode === "words"
                  ? "bg-card text-foreground"
                  : "text-muted-foreground active:bg-secondary"
              }`}
            >
              <BookA className="w-4 h-4" />
              Palavras
            </button>
            <button
              onClick={() => setMode("phrases")}
              className={`flex items-center justify-center gap-2 text-sm h-9 rounded-sm transition-colors ${
                mode === "phrases"
                  ? "bg-card text-foreground"
                  : "text-muted-foreground active:bg-secondary"
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              Frases
            </button>
          </div>

          {mode === "words" ? (
            <Tabs defaultValue="flashcards" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4 bg-secondary/50 p-1 h-10">
                <TabsTrigger
                  value="flashcards"
                  className="flex items-center gap-2 text-sm data-[state=active]:bg-card data-[state=active]:text-foreground"
                >
                  <Layers className="w-4 h-4" />
                  Cards
                </TabsTrigger>
                <TabsTrigger
                  value="table"
                  className="flex items-center gap-2 text-sm data-[state=active]:bg-card data-[state=active]:text-foreground"
                >
                  <BookOpen className="w-4 h-4" />
                  Lista
                </TabsTrigger>
              </TabsList>

              <TabsContent value="flashcards" className="mt-0">
                <Flashcard
                  words={wordsData.words}
                  categories={wordsData.categories}
                />
              </TabsContent>

              <TabsContent value="table" className="mt-0">
                <WordsTable
                  words={wordsData.words}
                  categories={wordsData.categories}
                />
              </TabsContent>
            </Tabs>
          ) : (
            <Tabs defaultValue="flashcards" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4 bg-secondary/50 p-1 h-10">
                <TabsTrigger
                  value="flashcards"
                  className="flex items-center gap-2 text-sm data-[state=active]:bg-card data-[state=active]:text-foreground"
                >
                  <Layers className="w-4 h-4" />
                  Cards
                </TabsTrigger>
                <TabsTrigger
                  value="table"
                  className="flex items-center gap-2 text-sm data-[state=active]:bg-card data-[state=active]:text-foreground"
                >
                  <BookOpen className="w-4 h-4" />
                  Lista
                </TabsTrigger>
              </TabsList>

              <TabsContent value="flashcards" className="mt-0">
                <PhraseFlashcard
                  phrases={phrasesData.phrases}
                  categories={phrasesData.categories}
                />
              </TabsContent>

              <TabsContent value="table" className="mt-0">
                <PhrasesTable
                  phrases={phrasesData.phrases}
                  categories={phrasesData.categories}
                />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </main>
  );
}
