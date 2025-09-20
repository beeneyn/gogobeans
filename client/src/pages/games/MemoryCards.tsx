import { useEffect, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface GameCard {
  id: number;
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const CARD_SYMBOLS = ['🎮', '🎯', '🎲', '🎪', '🎨', '🎺', '🎸', '🎹'];

export default function MemoryCards() {
  const [cards, setCards] = useState<GameCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [moves, setMoves] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'paused'>('paused');
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [bestTime, setBestTime] = useState(() => {
    return parseInt(localStorage.getItem('memory-best-time') || '999');
  });

  const createCards = useCallback(() => {
    const symbols = [...CARD_SYMBOLS, ...CARD_SYMBOLS];
    const shuffled = symbols.sort(() => Math.random() - 0.5);
    
    return shuffled.map((symbol, index) => ({
      id: index,
      value: symbol,
      isFlipped: false,
      isMatched: false,
    }));
  }, []);

  const startGame = () => {
    setCards(createCards());
    setFlippedCards([]);
    setMatchedPairs(0);
    setMoves(0);
    setTimeElapsed(0);
    setGameState('playing');
  };

  const flipCard = useCallback((cardId: number) => {
    if (gameState !== 'playing') return;
    if (flippedCards.length >= 2) return;
    if (flippedCards.includes(cardId)) return;
    
    setCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, isFlipped: true } : card
    ));
    
    setFlippedCards(prev => [...prev, cardId]);
  }, [gameState, flippedCards]);

  const checkMatch = useCallback(() => {
    if (flippedCards.length !== 2) return;
    
    const [first, second] = flippedCards;
    const firstCard = cards.find(card => card.id === first);
    const secondCard = cards.find(card => card.id === second);
    
    setMoves(prev => prev + 1);
    
    if (firstCard?.value === secondCard?.value) {
      // Match found
      setCards(prev => prev.map(card => 
        (card.id === first || card.id === second) 
          ? { ...card, isMatched: true }
          : card
      ));
      setMatchedPairs(prev => prev + 1);
      setFlippedCards([]);
      
      // Check if game is won
      if (matchedPairs + 1 === CARD_SYMBOLS.length) {
        setGameState('won');
        if (timeElapsed < bestTime) {
          setBestTime(timeElapsed);
          localStorage.setItem('memory-best-time', timeElapsed.toString());
        }
      }
    } else {
      // No match, flip cards back after delay
      setTimeout(() => {
        setCards(prev => prev.map(card => 
          (card.id === first || card.id === second) 
            ? { ...card, isFlipped: false }
            : card
        ));
        setFlippedCards([]);
      }, 1000);
    }
  }, [flippedCards, cards, matchedPairs, timeElapsed, bestTime]);

  useEffect(() => {
    checkMatch();
  }, [flippedCards, checkMatch]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameState === 'playing') {
      interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">Memory Cards</h1>
          <p className="text-gray-300">Find matching pairs by flipping cards!</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <Card className="bg-gray-900 border-gray-700 p-6">
            <div className="grid grid-cols-4 gap-3 max-w-md">
              {cards.map((card) => (
                <div
                  key={card.id}
                  className={`
                    w-16 h-16 flex items-center justify-center text-2xl font-bold 
                    rounded-lg cursor-pointer transition-all duration-300
                    ${card.isFlipped || card.isMatched 
                      ? 'bg-brown text-white transform scale-105' 
                      : 'bg-gray-700 hover:bg-gray-600'
                    }
                    ${card.isMatched ? 'ring-2 ring-green-400' : ''}
                  `}
                  onClick={() => flipCard(card.id)}
                  data-testid={`card-${card.id}`}
                >
                  {card.isFlipped || card.isMatched ? card.value : '?'}
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-gray-900 border-gray-700 p-6 min-w-[200px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Time</h3>
                <p className="text-2xl font-mono text-blue-400" data-testid="text-time-elapsed">
                  {formatTime(timeElapsed)}
                </p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Moves</h3>
                <p className="text-xl font-mono text-yellow-400" data-testid="text-moves">{moves}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Pairs Found</h3>
                <p className="text-xl font-mono text-green-400" data-testid="text-pairs-found">
                  {matchedPairs}/{CARD_SYMBOLS.length}
                </p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Best Time</h3>
                <p className="text-xl font-mono text-orange-400" data-testid="text-best-time">
                  {bestTime === 999 ? '--:--' : formatTime(bestTime)}
                </p>
              </div>

              <div className="space-y-2">
                {gameState === 'paused' && (
                  <Button 
                    onClick={startGame} 
                    className="w-full bg-brown hover:bg-brown/80"
                    data-testid="button-start-game"
                  >
                    New Game
                  </Button>
                )}
                
                {gameState === 'won' && (
                  <div className="space-y-2">
                    <p className="text-green-400 font-bold text-center">You Won!</p>
                    <p className="text-center text-sm text-gray-300">
                      Time: {formatTime(timeElapsed)} | Moves: {moves}
                    </p>
                    <Button 
                      onClick={startGame} 
                      className="w-full bg-brown hover:bg-brown/80"
                      data-testid="button-new-game"
                    >
                      New Game
                    </Button>
                  </div>
                )}
                
                {gameState === 'playing' && (
                  <Button 
                    onClick={startGame} 
                    className="w-full bg-gray-600 hover:bg-gray-500"
                    data-testid="button-restart"
                  >
                    Restart
                  </Button>
                )}
              </div>

              <div className="mt-6 text-sm text-gray-400">
                <h4 className="font-bold mb-2">How to Play:</h4>
                <ul className="space-y-1">
                  <li>Click cards to flip them</li>
                  <li>Find matching pairs</li>
                  <li>Match all pairs to win</li>
                  <li>Try to do it quickly!</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}