import { Gamepad2 } from "lucide-react";
import { Button } from "./ui/button";

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Gamepad2 className="w-8 h-8 text-neon-cyan animate-pulse-glow" />
          <span className="font-arcade text-sm neon-text-cyan">RETRO ARCADE</span>
        </div>
        
        <nav className="hidden md:flex items-center gap-8">
          <a href="#games" className="text-muted-foreground hover:text-neon-cyan transition-colors">
            Games
          </a>
          <a href="#about" className="text-muted-foreground hover:text-neon-cyan transition-colors">
            About
          </a>
          <Button variant="arcade" size="sm">
            HIGH SCORES
          </Button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
