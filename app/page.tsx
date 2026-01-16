"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WordsTable } from "@/components/words-table";
import { Flashcard } from "@/components/flashcard";
import wordsData from "@/data/words.json";
import { BookOpen, Layers } from "lucide-react";

export default function Home() {
  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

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
        {/* Header */}
        <header ref={headerRef} className="text-center mb-4">
          <h1 className="text-2xl font-light tracking-tight">
            Quizz<span className="text-primary font-normal">Words</span>
          </h1>
        </header>

        {/* Main Content */}
        <div ref={contentRef}>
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
        </div>
      </div>
    </main>
  );
}
