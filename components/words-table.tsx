"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Word, Category } from "@/types/word";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useSpeech } from "@/hooks/use-speech";
import { Search, Volume2, ChevronDown } from "lucide-react";

interface WordsTableProps {
  words: Word[];
  categories: Category[];
}

export function WordsTable({ words, categories }: WordsTableProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<(HTMLDivElement | null)[]>([]);
  const { speak, isPlaying } = useSpeech();

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.color || "#6366f1";
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || categoryId;
  };

  const filteredWords = words.filter((word) => {
    const matchesSearch =
      word.word.toLowerCase().includes(search.toLowerCase()) ||
      word.translation.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory
      ? word.category === selectedCategory
      : true;
    return matchesSearch && matchesCategory;
  });

  useEffect(() => {
    if (tableRef.current) {
      gsap.fromTo(
        tableRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }
      );
    }
  }, []);

  useEffect(() => {
    const visibleRows = rowsRef.current.filter(Boolean);
    gsap.fromTo(
      visibleRows,
      { opacity: 0, x: -10 },
      {
        opacity: 1,
        x: 0,
        duration: 0.3,
        stagger: 0.02,
        ease: "power2.out",
      }
    );
  }, [filteredWords]);

  const speakWord = (text: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    speak(text, "en");
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div ref={tableRef} className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-10 bg-secondary/50 border-border/50 focus:border-primary/50 text-sm"
        />
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-1.5">
        <Badge
          variant={selectedCategory === null ? "default" : "outline"}
          className="cursor-pointer text-xs px-2 py-0.5"
          onClick={() => setSelectedCategory(null)}
        >
          Todas
        </Badge>
        {categories.map((category) => (
          <Badge
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            className="cursor-pointer text-xs px-2 py-0.5"
            style={{
              backgroundColor:
                selectedCategory === category.id ? category.color : "transparent",
              borderColor: category.color,
              color: selectedCategory === category.id ? "#fff" : category.color,
            }}
            onClick={() => setSelectedCategory(category.id)}
          >
            {category.name}
          </Badge>
        ))}
      </div>

      {/* Results count */}
      <p className="text-xs text-muted-foreground">
        {filteredWords.length} palavra{filteredWords.length !== 1 ? "s" : ""}
      </p>

      {/* Word List - Mobile optimized */}
      <div className="space-y-2 max-h-[60vh] overflow-y-auto">
        {filteredWords.map((word, index) => {
          const isExpanded = expandedId === word.id;
          
          return (
            <div
              key={word.id}
              ref={(el) => { rowsRef.current[index] = el; }}
              className={`rounded-lg bg-card/30 border transition-all duration-200 ${
                isExpanded 
                  ? "border-primary/40 bg-card/50" 
                  : "border-border/30"
              }`}
            >
              {/* Header - sempre visível */}
              <div
                className="p-3 cursor-pointer active:bg-secondary/20"
                onClick={() => toggleExpand(word.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-medium text-foreground">{word.word}</span>
                      <button
                        onClick={(e) => speakWord(word.word, e)}
                        className={`p-1 rounded shrink-0 transition-colors ${
                          isPlaying ? "bg-primary/20" : "active:bg-secondary"
                        }`}
                      >
                        <Volume2 className={`w-4 h-4 ${isPlaying ? "text-primary animate-pulse" : "text-muted-foreground"}`} />
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground">{word.translation}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-muted-foreground font-mono">#{word.frequency}</span>
                    <ChevronDown 
                      className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`} 
                    />
                  </div>
                </div>
              </div>

              {/* Detalhes expandidos */}
              {isExpanded && (
                <div className="px-3 pb-3 space-y-3 border-t border-border/30 pt-3">
                  {/* Pronúncia e Categoria */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Pronúncia:</span>
                      <span className="text-sm font-mono text-foreground">{word.pronunciation}</span>
                    </div>
                    <Badge
                      variant="outline"
                      style={{
                        borderColor: getCategoryColor(word.category),
                        color: getCategoryColor(word.category),
                      }}
                      className="text-[10px] px-1.5 py-0"
                    >
                      {getCategoryName(word.category)}
                    </Badge>
                  </div>

                  {/* Exemplos */}
                  {word.examples.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Exemplos
                      </span>
                      <div className="space-y-2">
                        {word.examples.map((example, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-md bg-secondary/30 border border-border/20"
                          >
                            <div className="flex items-start gap-2">
                              <p className="text-sm text-foreground flex-1">{example.en}</p>
                              <button
                                onClick={(e) => speakWord(example.en, e)}
                                className={`p-1 rounded shrink-0 transition-colors ${
                                  isPlaying ? "bg-primary/20" : "active:bg-secondary"
                                }`}
                              >
                                <Volume2 className={`w-3.5 h-3.5 ${isPlaying ? "text-primary animate-pulse" : "text-muted-foreground"}`} />
                              </button>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{example.pt}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

