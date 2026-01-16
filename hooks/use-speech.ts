"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useSpeech() {
  const [isPlaying, setIsPlaying] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Carrega as vozes disponíveis
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices();
      voicesRef.current = availableVoices;
    };

    // Carrega imediatamente
    loadVoices();
    
    // E também quando as vozes mudarem
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Tenta carregar novamente após um delay (algumas plataformas demoram)
    const timeout = setTimeout(loadVoices, 100);

    return () => {
      clearTimeout(timeout);
    };
  }, []);

  // Encontra a melhor voz em inglês disponível
  const getBestEnglishVoice = useCallback((): SpeechSynthesisVoice | null => {
    const voices = voicesRef.current.length > 0 
      ? voicesRef.current 
      : speechSynthesis.getVoices();
    
    if (voices.length === 0) return null;

    // Prioridade: vozes premium/naturais > vozes padrão
    const preferredVoices = [
      // Vozes premium do macOS/iOS
      "Samantha",
      "Alex", 
      "Karen",
      "Daniel",
      "Moira",
      "Tessa",
      // Vozes do Google (Chrome)
      "Google US English",
      "Google UK English Female",
      "Google UK English Male",
      // Vozes do Microsoft Edge
      "Microsoft Zira",
      "Microsoft David",
      "Microsoft Mark",
    ];

    // Tenta encontrar uma voz preferida
    for (const name of preferredVoices) {
      const voice = voices.find(v => v.name.includes(name));
      if (voice) return voice;
    }

    // Fallback: qualquer voz em inglês (evita vozes "compact" que são de baixa qualidade)
    const englishVoice = voices.find(v => 
      v.lang.startsWith("en") && !v.name.toLowerCase().includes("compact")
    );
    
    return englishVoice || voices.find(v => v.lang.startsWith("en")) || null;
  }, []);

  const speak = useCallback((text: string, lang: string = "en") => {
    // Verifica se a API está disponível
    if (typeof window === "undefined" || typeof speechSynthesis === "undefined") {
      console.warn("Speech synthesis not supported");
      return;
    }

    // Cancela qualquer fala anterior
    speechSynthesis.cancel();
    
    // Workaround para iOS Safari - precisa "acordar" o speechSynthesis
    const dummyUtterance = new SpeechSynthesisUtterance("");
    speechSynthesis.speak(dummyUtterance);
    speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configura a voz
    const voice = getBestEnglishVoice();
    if (voice) {
      utterance.voice = voice;
    }
    
    utterance.lang = lang === "en" ? "en-US" : lang;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    setIsPlaying(true);
    
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = (e) => {
      console.warn("Speech error:", e);
      setIsPlaying(false);
    };

    speechSynthesis.speak(utterance);
  }, [getBestEnglishVoice]);

  const stop = useCallback(() => {
    if (typeof speechSynthesis !== "undefined") {
      speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

  return { speak, stop, isPlaying };
}

