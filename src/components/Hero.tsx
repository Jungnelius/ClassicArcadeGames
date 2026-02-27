import { ChevronDown } from "lucide-react";
import { Button } from "./ui/button";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden arcade-grid">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-4 h-4 bg-neon-cyan rounded-full animate-pulse-glow opacity-60" />
        <div className="absolute top-40 right-20 w-3 h-3 bg-neon-magenta rounded-full animate-pulse-glow opacity-60" style={{ animationDelay: '0.5s' }} />
        <div className="absolute bottom-40 left-1/4 w-5 h-5 bg-neon-yellow rounded-full animate-pulse-glow opacity-60" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/3 right-1/3 w-3 h-3 bg-neon-green rounded-full animate-pulse-glow opacity-60" style={{ animationDelay: '1.5s' }} />
      </div>

      <div className="relative z-10 text-center px-4">
        <div className="mb-6">
          <span className="font-arcade text-xs text-neon-magenta tracking-widest animate-blink">
            INSERT COIN TO PLAY
          </span>
        </div>

        <h1 className="font-arcade text-3xl md:text-5xl lg:text-6xl mb-8 leading-relaxed">
          <span className="neon-text-cyan">RETRO</span>
          <br />
          <span className="neon-text-yellow">ARCADE</span>
        </h1>

        <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-12">
          Experience the golden age of gaming. Classic arcade games reimagined 
          with modern technology, same nostalgic fun.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="arcadePlay" size="xl" asChild>
            <a href="#games">PLAY NOW</a>
          </Button>
          <Button variant="arcadeMagenta" size="lg" asChild>
            <a href="#about">LEARN MORE</a>
          </Button>
        </div>

        {/* Pac-Man style decoration */}
        <div className="mt-16 flex items-center justify-center gap-2">
          <div className="w-6 h-6 bg-neon-yellow rounded-full animate-ghost-move" 
               style={{ clipPath: 'polygon(100% 50%, 60% 100%, 0% 100%, 0% 0%, 60% 0%)' }} />
          <div className="flex gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="w-2 h-2 bg-neon-cyan/60 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float">
        <ChevronDown className="w-8 h-8 text-neon-cyan/60" />
      </div>
    </section>
  );
};

export default Hero;
