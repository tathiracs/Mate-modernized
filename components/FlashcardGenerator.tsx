import { ChevronLeft, ChevronRight, RefreshCw, Sparkles, X } from 'lucide-react';
import React, { useState } from 'react';
import { generateFlashcards } from '../services/geminiService';
import { Flashcard } from '../types';
import { Button } from './Button';

interface Props {
  content: string;
  onClose: () => void;
}

export const FlashcardGenerator: React.FC<Props> = ({ content, onClose }) => {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const generatedCards = await generateFlashcards(content);
      if (!generatedCards || generatedCards.length === 0) {
        throw new Error("No flashcards generated. Please try again.");
      }
      setCards(generatedCards);
      setHasGenerated(true);
      setCurrentIndex(0);
      setIsFlipped(false);
    } catch (err: any) {
      console.error("Flashcard generation failed:", err);
      setError(err.message || "Failed to generate flashcards. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 200);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 200);
  };

  if (!hasGenerated && !loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-sm p-4">
        <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl p-8 max-w-md w-full text-center relative overflow-hidden shadow-2xl">
          {/* Decorative blob */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-[#0052FF] blur-[100px] opacity-20 pointer-events-none"></div>

          <h2 className="text-2xl font-bold mb-4 flex items-center justify-center gap-2 text-gray-900 dark:text-white">
            <Sparkles className="text-[#0052FF] dark:text-[#00FF85]" />
            Generate Flashcards
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            AI will analyze your document and create a study set of key definitions and concepts instantly.
          </p>
          <div className="flex gap-4 justify-center">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button onClick={handleGenerate} variant="primary">
              {error ? "Retry Magic" : "Start Magic"}
            </Button>
          </div>
          {error && (
            <p className="mt-4 text-red-500 text-sm bg-red-50 dark:bg-red-900/10 p-2 rounded">
              {error}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 dark:bg-black/90 backdrop-blur-md p-4">
      <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-gray-900 dark:hover:text-white">
        <X size={32} />
      </button>

      <div className="max-w-2xl w-full flex flex-col items-center">
        {loading ? (
          <div className="flex flex-col items-center animate-pulse">
            <Sparkles className="w-16 h-16 text-[#0052FF] animate-bounce mb-4" />
            <p className="text-xl font-medium text-gray-600 dark:text-gray-300">Analyzing knowledge...</p>
          </div>
        ) : (
          <>
            <div className="w-full flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Flashcards ({currentIndex + 1}/{cards.length})</h2>
              <Button variant="ghost" size="sm" onClick={handleGenerate}>
                <RefreshCw size={16} className="mr-2" /> Regenerate
              </Button>
            </div>

            {/* Card Container */}
            <div
              className="perspective-1000 w-full h-80 cursor-pointer group"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                {/* Front */}
                <div className="absolute w-full h-full backface-hidden bg-white dark:bg-gradient-to-br dark:from-[#1a1a1a] dark:to-[#0f0f0f] border border-gray-200 dark:border-white/10 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-xl dark:shadow-2xl">
                  <span className="absolute top-6 left-6 text-xs font-bold text-[#0052FF] tracking-wider uppercase">Question</span>
                  <p className="text-2xl md:text-3xl font-medium text-gray-900 dark:text-white">{cards[currentIndex].front}</p>
                  <span className="absolute bottom-6 text-sm text-gray-400 opacity-50">Tap to flip</span>
                </div>

                {/* Back */}
                <div className="absolute w-full h-full backface-hidden bg-gradient-to-br from-[#0052FF] to-[#0040CC] rounded-3xl p-8 flex flex-col items-center justify-center text-center rotate-y-180 shadow-xl dark:shadow-[0_0_50px_rgba(0,82,255,0.3)]">
                  <span className="absolute top-6 left-6 text-xs font-bold text-white/70 tracking-wider uppercase">Answer</span>
                  <p className="text-xl md:text-2xl font-medium text-white">{cards[currentIndex].back}</p>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-8 mt-8">
              <button
                onClick={prevCard}
                className="p-4 rounded-full bg-gray-200 dark:bg-white/5 hover:bg-gray-300 dark:hover:bg-white/10 text-gray-900 dark:text-white transition-all active:scale-95"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={nextCard}
                className="p-4 rounded-full bg-[#00FF85] text-black hover:bg-[#00CC6A] transition-all active:scale-95 shadow-lg shadow-green-400/30 dark:shadow-[0_0_20px_rgba(0,255,133,0.3)]"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};