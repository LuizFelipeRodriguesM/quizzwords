"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Phrase, PhraseCategory } from "@/types/phrase";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useSpeech } from "@/hooks/use-speech";
import { Search, Volume2, ChevronDown } from "lucide-react";

interface PhrasesTableProps {
  phrases: Phrase[];
  categories: PhraseCategory[];
}

export function PhrasesTable({ phrases, categories }: PhrasesTableProps) {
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

  const filteredPhrases = phrases.filter((phrase) => {
    const matchesSearch =
      phrase.en.toLowerCase().includes(search.toLowerCase()) ||
      phrase.pt.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory
      ? phrase.category === selectedCategory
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
        stagger: 0.01,
        ease: "power2.out",
      }
    );
  }, [filteredPhrases]);

  const speakPhrase = (text: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    speak(text, "en");
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div ref={tableRef} className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar frase ou tradução..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-10 bg-secondary/50 border-border/50 focus:border-primary/50 text-sm"
        />
      </div>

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

      <p className="text-xs text-muted-foreground">
        {filteredPhrases.length} frase{filteredPhrases.length !== 1 ? "s" : ""}
      </p>

      <div className="space-y-2 max-h-[60vh] overflow-y-auto">
        {filteredPhrases.map((phrase, index) => {
          const isExpanded = expandedId === phrase.id;

          return (
            <div
              key={phrase.id}
              ref={(el) => { rowsRef.current[index] = el; }}
              className={`rounded-lg bg-card/30 border transition-all duration-200 ${
                isExpanded
                  ? "border-primary/40 bg-card/50"
                  : "border-border/30"
              }`}
            >
              <div
                className="p-3 cursor-pointer active:bg-secondary/20"
                onClick={() => toggleExpand(phrase.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground leading-snug">
                        {phrase.en}
                      </span>
                      <button
                        onClick={(e) => speakPhrase(phrase.en, e)}
                        className={`p-1 rounded shrink-0 transition-colors ${
                          isPlaying ? "bg-primary/20" : "active:bg-secondary"
                        }`}
                      >
                        <Volume2 className={`w-4 h-4 ${isPlaying ? "text-primary animate-pulse" : "text-muted-foreground"}`} />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{phrase.pt}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant="outline"
                      style={{
                        borderColor: getCategoryColor(phrase.category),
                        color: getCategoryColor(phrase.category),
                      }}
                      className="text-[10px] px-1.5 py-0"
                    >
                      {getCategoryName(phrase.category)}
                    </Badge>
                    <ChevronDown
                      className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>
              </div>

              {isExpanded && phrase.context && (
                <div className="px-3 pb-3 space-y-2 border-t border-border/30 pt-3">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Contexto
                  </span>
                  <div className="p-2.5 rounded-md bg-secondary/30 border border-border/20">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {phrase.context}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
