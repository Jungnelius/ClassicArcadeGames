import { Gamepad2, Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer id="about" className="py-16 border-t border-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Gamepad2 className="w-6 h-6 text-neon-cyan" />
              <span className="font-arcade text-xs neon-text-cyan">RETRO ARCADE</span>
            </div>
            <p className="text-muted-foreground text-sm">
              Bringing the golden age of arcade gaming to your browser. 
              No quarters required.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-arcade text-xs text-neon-yellow mb-4">QUICK LINKS</h3>
            <ul className="space-y-2">
              <li>
                <a href="#games" className="text-muted-foreground hover:text-neon-cyan transition-colors text-sm">
                  All Games
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-neon-cyan transition-colors text-sm">
                  High Scores
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-neon-cyan transition-colors text-sm">
                  How to Play
                </a>
              </li>
            </ul>
          </div>

          {/* Credits */}
          <div>
            <h3 className="font-arcade text-xs text-neon-magenta mb-4">ABOUT</h3>
            <p className="text-muted-foreground text-sm">
              These games are recreations inspired by the original arcade classics 
              from the 1980s. Made with modern web technologies.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-muted-foreground text-sm flex items-center justify-center gap-2">
            Made with <Heart className="w-4 h-4 text-neon-magenta" /> for retro gaming fans
          </p>
          <p className="font-arcade text-xs text-muted-foreground mt-4">
            © 2024 RETRO ARCADE
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
