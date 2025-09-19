import { useState, useEffect, useMemo } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false);

  // Memoize particle positions to prevent flicker on re-renders
  const particlePositions = useMemo(() => 
    Array.from({ length: 4 }).map(() => ({
      left: `${20 + Math.random() * 60}%`,
      top: `${20 + Math.random() * 60}%`,
      animationDelay: `${Math.random() * 2}s`,
      animationDuration: `${2 + Math.random()}s`
    })), []);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.pageYOffset > 300);
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <div 
      className={`fixed bottom-8 right-8 z-50 transition-all duration-300 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      {/* Animated bean particles around button */}
      <div className="absolute inset-0 pointer-events-none">
        {particlePositions.map((position, i) => (
          <div
            key={i}
            className="absolute w-1 h-2 bg-primary/40 rounded-full animate-float"
            style={position}
          />
        ))}
      </div>
      
      <Button
        onClick={scrollToTop}
        size="icon"
        className="relative bg-primary/90 hover:bg-primary shadow-lg hover:shadow-xl transition-all duration-300"
        data-testid="button-scroll-to-top"
      >
        <ArrowUp className="h-5 w-5" />
      </Button>
    </div>
  );
}