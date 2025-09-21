import { useRef, useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WildCardButton } from "@/components/WildCardButton";

export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const discs: any[] = [];
    const lines: any[] = [];
    const particles: any[] = [];

    // Utility functions
    const random = (min: number, max: number) => Math.random() * (max - min) + min;
    const distance = (x1: number, y1: number, x2: number, y2: number) => 
      Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);

    // Easing function (simplified version)
    const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;

    const setSize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    const createDisc = () => ({
      x: random(-200, canvas.width + 200),
      y: random(-200, canvas.height + 200),
      radius: random(20, 100),
      vx: random(-2, 2),
      vy: random(-2, 2),
      opacity: random(0.1, 0.3)
    });

    const createParticle = () => ({
      x: random(0, canvas.width),
      y: random(0, canvas.height),
      vx: random(-0.5, 0.5),
      vy: random(-0.5, 0.5),
      life: random(0.5, 2),
      maxLife: random(0.5, 2),
      size: random(1, 3)
    });

    const init = () => {
      setSize();
      
      // Create discs
      for (let i = 0; i < 8; i++) {
        discs.push(createDisc());
      }

      // Create particles
      for (let i = 0; i < 100; i++) {
        particles.push(createParticle());
      }
    };

    const updateDiscs = () => {
      discs.forEach((disc) => {
        disc.x += disc.vx;
        disc.y += disc.vy;

        // Wrap around screen
        if (disc.x < -200) disc.x = canvas.width + 200;
        if (disc.x > canvas.width + 200) disc.x = -200;
        if (disc.y < -200) disc.y = canvas.height + 200;
        if (disc.y > canvas.height + 200) disc.y = -200;
      });
    };

    const updateParticles = () => {
      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 0.01;

        if (particle.life <= 0) {
          particles[index] = createParticle();
        }

        // Wrap particles
        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;
      });
    };

    const draw = () => {
      // Clear canvas instead of filling with solid color
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw very subtle base layer
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = '#141414';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw particles with more vibrant colors
      particles.forEach((particle) => {
        const alpha = particle.life / particle.maxLife;
        ctx.globalAlpha = alpha * 1.0;
        ctx.fillStyle = '#00f8f1';
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();

        // Add large glow effect to particles
        ctx.globalAlpha = alpha * 0.6;
        const particleGradient = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, particle.size * 8);
        particleGradient.addColorStop(0, '#00f8f1');
        particleGradient.addColorStop(0.3, 'rgba(0, 248, 241, 0.5)');
        particleGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = particleGradient;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * 8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw discs (holes) with composite operation
      ctx.globalCompositeOperation = 'multiply';
      discs.forEach((disc) => {
        ctx.globalAlpha = disc.opacity * 2;
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(disc.x, disc.y, disc.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Reset composite operation
      ctx.globalCompositeOperation = 'source-over';
      
      // Draw bright glow around holes
      discs.forEach((disc) => {
        const gradient = ctx.createRadialGradient(disc.x, disc.y, disc.radius * 0.3, disc.x, disc.y, disc.radius * 3);
        gradient.addColorStop(0, 'rgba(169, 0, 255, 0.8)');
        gradient.addColorStop(0.3, 'rgba(254, 132, 143, 0.6)');
        gradient.addColorStop(0.7, 'rgba(255, 189, 30, 0.3)');
        gradient.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(disc.x, disc.y, disc.radius * 3, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
    };

    const tick = () => {
      updateDiscs();
      updateParticles();
      draw();
      animationId = requestAnimationFrame(tick);
    };

    // Handle resize
    const handleResize = () => setSize();
    window.addEventListener('resize', handleResize);

    init();
    tick();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <section 
      className="hero-animated-bg relative py-20 px-4 text-center overflow-hidden min-h-[60vh] flex flex-col justify-center items-center"
      data-testid="section-hero"
    >
      {/* Animated Canvas Background */}
      <canvas 
        ref={canvasRef}
        className="hero-canvas absolute inset-0 w-full h-full"
      />
      
      {/* Background Effects */}
      <div className="hero-aura"></div>
      <div className="hero-overlay"></div>
      
      {/* Animated GOGOBEANSV2 Text */}
      <div className="flip-text mb-8 relative z-20" data-testid="text-hero-title">
        <span style={{ "--i": 1 } as React.CSSProperties}>G</span>
        <span style={{ "--i": 2 } as React.CSSProperties}>O</span>
        <span style={{ "--i": 3 } as React.CSSProperties}>G</span>
        <span style={{ "--i": 4 } as React.CSSProperties}>O</span>
        <span style={{ "--i": 5 } as React.CSSProperties}>B</span>
        <span style={{ "--i": 6 } as React.CSSProperties}>E</span>
        <span style={{ "--i": 7 } as React.CSSProperties}>A</span>
        <span style={{ "--i": 8 } as React.CSSProperties}>N</span>
        <span style={{ "--i": 9 } as React.CSSProperties}>S</span>
        <span style={{ "--i": 10 } as React.CSSProperties}>V</span>
        <span style={{ "--i": 11 } as React.CSSProperties}>2</span>
      </div>
      
      <div className="container mx-auto relative z-20">
        <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto" data-testid="text-hero-description">
          Explore our curated collection of game websites. From puzzles to adventures, 
          find your next favorite gaming site in the gogobeans archive.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <WildCardButton />
          
          <Button 
            variant="outline" 
            size="lg" 
            className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm gap-2"
            onClick={() => window.open("https://forms.google.com/", "_blank", "noopener,noreferrer")}
            data-testid="button-hero-submit"
          >
            <ExternalLink className="h-5 w-5" />
            Submit Your Game Website
          </Button>
          
          <Button 
            size="lg" 
            className="gap-2"
            onClick={() => {
              document.getElementById("games-section")?.scrollIntoView({ behavior: "smooth" });
              console.log("Scrolling to games section");
            }}
            data-testid="button-hero-browse"
          >
            Browse Game Websites
          </Button>
        </div>
      </div>
    </section>
  );
}