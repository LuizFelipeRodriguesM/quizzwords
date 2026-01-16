"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { Word, Category } from "@/types/word";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSpeech } from "@/hooks/use-speech";
import { useSwipeGesture } from "@/hooks/use-swipe-gesture";
import { useHapticFeedback } from "@/hooks/use-haptic-feedback";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  Volume2,
  Check,
  X,
  RefreshCw,
} from "lucide-react";

interface FlashcardProps {
  words: Word[];
  categories: Category[];
}

export function Flashcard({ words, categories }: FlashcardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledWords, setShuffledWords] = useState<Word[]>(words);
  const [knownWords, setKnownWords] = useState<Set<number>>(new Set());
  const [unknownWords, setUnknownWords] = useState<Set<number>>(new Set());
  const [swipeOffset, setSwipeOffset] = useState({ x: 0, rotation: 0 });
  const [isPulling, setIsPulling] = useState(false);
  const [pullProgress, setPullProgress] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pullStartY = useRef(0);
  const { speak, isPlaying } = useSpeech();
  const haptic = useHapticFeedback();

  const currentWord = shuffledWords[currentIndex];

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.color || "#6366f1";
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || categoryId;
  };

  const shuffleArray = useCallback((array: Word[]) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }, []);

  const handleShuffle = useCallback(() => {
    haptic.medium();
    setShuffledWords(shuffleArray(words));
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownWords(new Set());
    setUnknownWords(new Set());
    animateCardIn();
  }, [shuffleArray, words, haptic]);

  const handleReset = () => {
    haptic.light();
    setShuffledWords(words);
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownWords(new Set());
    setUnknownWords(new Set());
    animateCardIn();
  };

  const animateCardIn = () => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.7)" }
      );
    }
  };

  const animateCardOut = (direction: "left" | "right", callback: () => void) => {
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        x: direction === "left" ? -300 : 300,
        opacity: 0,
        rotation: direction === "left" ? -15 : 15,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(cardRef.current, { x: 0, rotation: 0 });
          callback();
          animateCardIn();
        },
      });
    }
  };

  const goToNext = useCallback(() => {
    if (currentIndex < shuffledWords.length - 1) {
      haptic.light();
      animateCardOut("left", () => {
        setCurrentIndex((prev) => prev + 1);
        setIsFlipped(false);
      });
    }
  }, [currentIndex, shuffledWords.length, haptic]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      haptic.light();
      animateCardOut("right", () => {
        setCurrentIndex((prev) => prev - 1);
        setIsFlipped(false);
      });
    }
  }, [currentIndex, haptic]);

  const markAsKnown = useCallback(() => {
    haptic.success();
    setKnownWords((prev) => new Set([...prev, currentWord.id]));
    setUnknownWords((prev) => {
      const newSet = new Set(prev);
      newSet.delete(currentWord.id);
      return newSet;
    });
    if (currentIndex < shuffledWords.length - 1) {
      goToNext();
    }
  }, [currentWord?.id, currentIndex, shuffledWords.length, goToNext, haptic]);

  const markAsUnknown = useCallback(() => {
    haptic.error();
    setUnknownWords((prev) => new Set([...prev, currentWord.id]));
    setKnownWords((prev) => {
      const newSet = new Set(prev);
      newSet.delete(currentWord.id);
      return newSet;
    });
    if (currentIndex < shuffledWords.length - 1) {
      goToNext();
    }
  }, [currentWord?.id, currentIndex, shuffledWords.length, goToNext, haptic]);

  const speakWord = (text?: string) => {
    haptic.selection();
    speak(text || currentWord.word, "en");
  };

  const handleFlip = () => {
    haptic.light();
    setIsFlipped(!isFlipped);
  };

  // Swipe gesture handling
  const handleSwiping = useCallback(
    (direction: "left" | "right" | "up" | "down", progress: number) => {
      if (direction === "left" || direction === "right") {
        const maxOffset = 100;
        const offset = direction === "left" ? -maxOffset * progress : maxOffset * progress;
        const rotation = direction === "left" ? -10 * progress : 10 * progress;
        setSwipeOffset({ x: offset, rotation });
      }
    },
    []
  );

  const handleSwipeEnd = useCallback(() => {
    setSwipeOffset({ x: 0, rotation: 0 });
  }, []);

  const { ref: swipeRef } = useSwipeGesture<HTMLDivElement>({
    onSwipeLeft: () => {
      if (currentIndex < shuffledWords.length - 1) {
        goToNext();
      }
    },
    onSwipeRight: () => {
      if (currentIndex > 0) {
        goToPrevious();
      }
    },
    onSwiping: handleSwiping,
    onSwipeEnd: handleSwipeEnd,
    threshold: 60,
    preventScroll: true,
  });

  // Pull to refresh handling
  const handlePullStart = useCallback((e: React.TouchEvent) => {
    pullStartY.current = e.touches[0].clientY;
  }, []);

  const handlePullMove = useCallback((e: React.TouchEvent) => {
    if (pullStartY.current === 0) return;
    
    const deltaY = e.touches[0].clientY - pullStartY.current;
    if (deltaY > 0 && deltaY < 150) {
      setIsPulling(true);
      setPullProgress(Math.min(deltaY / 100, 1));
    }
  }, []);

  const handlePullEnd = useCallback(() => {
    if (pullProgress >= 1) {
      handleShuffle();
    }
    setIsPulling(false);
    setPullProgress(0);
    pullStartY.current = 0;
  }, [pullProgress, handleShuffle]);

  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }
      );
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        handleFlip();
      } else if (e.key === "ArrowRight") {
        goToNext();
      } else if (e.key === "ArrowLeft") {
        goToPrevious();
      } else if (e.key === "1" || e.key === "k") {
        markAsKnown();
      } else if (e.key === "2" || e.key === "u") {
        markAsUnknown();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, isFlipped, shuffledWords.length, goToNext, goToPrevious, markAsKnown, markAsUnknown]);

  const progress = ((currentIndex + 1) / shuffledWords.length) * 100;

  return (
    <div 
      ref={containerRef} 
      className="space-y-4 select-none"
      onTouchStart={handlePullStart}
      onTouchMove={handlePullMove}
      onTouchEnd={handlePullEnd}
    >
      {/* Pull to refresh indicator */}
      <div 
        className="flex justify-center items-center overflow-hidden transition-all duration-200"
        style={{ 
          height: isPulling ? `${pullProgress * 50}px` : 0,
          opacity: pullProgress 
        }}
      >
        <RefreshCw 
          className={`w-5 h-5 text-primary transition-transform duration-200 ${
            pullProgress >= 1 ? "animate-spin" : ""
          }`}
          style={{ transform: `rotate(${pullProgress * 360}deg)` }}
        />
        <span className="ml-2 text-xs text-muted-foreground">
          {pullProgress >= 1 ? "Solte para embaralhar" : "Puxe para embaralhar"}
        </span>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{currentIndex + 1} / {shuffledWords.length}</span>
          <div className="flex gap-3">
            <span className="text-green-400">✓ {knownWords.size}</span>
            <span className="text-red-400">✗ {unknownWords.size}</span>
          </div>
        </div>
        <div className="h-1 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Swipe hint */}
      <div className="flex justify-center items-center gap-2 text-[10px] text-muted-foreground/50">
        <ChevronLeft className="w-3 h-3" />
        <span>Deslize para navegar</span>
        <ChevronRight className="w-3 h-3" />
      </div>

      {/* Flashcard */}
      <div className="flex justify-center" ref={swipeRef}>
        <div
          ref={cardRef}
          className={`flip-card w-full aspect-[3/4] cursor-pointer touch-pan-y ${
            isFlipped ? "flipped" : ""
          }`}
          onClick={handleFlip}
          style={{
            transform: `translateX(${swipeOffset.x}px) rotate(${swipeOffset.rotation}deg)`,
            transition: swipeOffset.x === 0 ? "transform 0.3s ease-out" : "none",
          }}
        >
          <div className="flip-card-inner">
            {/* Front */}
            <div className="flip-card-front">
              <div
                className="w-full h-full rounded-xl p-5 flex flex-col items-center justify-center relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, oklch(0.14 0.01 260) 0%, oklch(0.11 0.015 ${
                    parseInt(getCategoryColor(currentWord.category).slice(1), 16) % 360
                  }) 100%)`,
                  border: `1px solid ${getCategoryColor(currentWord.category)}30`,
                }}
              >
                {/* Decorative elements */}
                <div
                  className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20"
                  style={{ backgroundColor: getCategoryColor(currentWord.category) }}
                />

                {/* Category badge */}
                <Badge
                  className="absolute top-4 left-4 text-xs"
                  style={{
                    backgroundColor: `${getCategoryColor(currentWord.category)}20`,
                    borderColor: getCategoryColor(currentWord.category),
                    color: getCategoryColor(currentWord.category),
                  }}
                  variant="outline"
                >
                  {getCategoryName(currentWord.category)}
                </Badge>

                {/* Frequency */}
                <span className="absolute top-4 right-4 text-xs text-muted-foreground font-mono">
                  #{currentWord.frequency}
                </span>

                {/* Word */}
                <div className="flex-1 flex flex-col items-center justify-center gap-3">
                  <h2 className="text-3xl font-light text-center">{currentWord.word}</h2>
                  <p className="text-sm text-muted-foreground font-mono">
                    {currentWord.pronunciation}
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speakWord();
                    }}
                    className={`p-2.5 rounded-full transition-colors active:scale-95 ${
                      isPlaying 
                        ? "bg-primary/20 animate-pulse" 
                        : "bg-secondary/50 active:bg-secondary"
                    }`}
                  >
                    <Volume2 className={`w-5 h-5 ${isPlaying ? "text-primary" : "text-muted-foreground"}`} />
                  </button>
                </div>

                {/* Hint */}
                <p className="text-xs text-muted-foreground/50">
                  Toque para ver a tradução
                </p>
              </div>
            </div>

            {/* Back */}
            <div className="flip-card-back">
              <div
                className="w-full h-full rounded-xl p-5 flex flex-col relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, oklch(0.16 0.02 ${
                    parseInt(getCategoryColor(currentWord.category).slice(1), 16) % 360
                  }) 0%, oklch(0.12 0.01 260) 100%)`,
                  border: `1px solid ${getCategoryColor(currentWord.category)}40`,
                }}
              >
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-light">{currentWord.word}</h3>
                    <p className="text-xs text-muted-foreground font-mono">
                      {currentWord.pronunciation}
                    </p>
                  </div>
                  <Badge
                    className="text-xs"
                    style={{
                      backgroundColor: `${getCategoryColor(currentWord.category)}20`,
                      borderColor: getCategoryColor(currentWord.category),
                      color: getCategoryColor(currentWord.category),
                    }}
                    variant="outline"
                  >
                    {getCategoryName(currentWord.category)}
                  </Badge>
                </div>

                {/* Translation */}
                <div className="flex-1 flex flex-col justify-center overflow-y-auto">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Tradução</p>
                  <h2 className="text-xl font-light text-primary mb-4">
                    {currentWord.translation}
                  </h2>

                  {/* Examples */}
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Exemplos</p>
                  <div className="space-y-2">
                    {currentWord.examples.slice(0, 2).map((example, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-secondary/30 border border-border/30"
                      >
                        <p className="text-sm text-foreground mb-0.5">{example.en}</p>
                        <p className="text-xs text-muted-foreground">{example.pt}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hint */}
                <p className="text-xs text-muted-foreground/50 text-center mt-3">
                  Toque para voltar
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center items-center gap-2">
        {/* Navigation */}
        <Button
          variant="ghost"
          size="icon"
          onClick={goToPrevious}
          disabled={currentIndex === 0}
          className="text-muted-foreground active:text-foreground active:scale-95 h-10 w-10 transition-transform"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>

        {/* Know/Don't Know buttons */}
        <Button
          variant="outline"
          size="sm"
          onClick={markAsUnknown}
          className="border-red-500/30 text-red-400 active:bg-red-500/10 active:scale-95 h-10 px-4 transition-transform"
        >
          <X className="w-4 h-4 mr-1.5" />
          Não sei
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={markAsKnown}
          className="border-green-500/30 text-green-400 active:bg-green-500/10 active:scale-95 h-10 px-4 transition-transform"
        >
          <Check className="w-4 h-4 mr-1.5" />
          Sei
        </Button>

        {/* Navigation */}
        <Button
          variant="ghost"
          size="icon"
          onClick={goToNext}
          disabled={currentIndex === shuffledWords.length - 1}
          className="text-muted-foreground active:text-foreground active:scale-95 h-10 w-10 transition-transform"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      {/* Utility buttons */}
      <div className="flex justify-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleShuffle}
          className="text-muted-foreground active:text-foreground active:scale-95 text-xs h-8 transition-transform"
        >
          <Shuffle className="w-3.5 h-3.5 mr-1.5" />
          Embaralhar
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="text-muted-foreground active:text-foreground active:scale-95 text-xs h-8 transition-transform"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          Reiniciar
        </Button>
      </div>
    </div>
  );
}
