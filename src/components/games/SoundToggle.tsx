import { Volume2, VolumeX } from "lucide-react";
import { Button } from "../ui/button";

interface SoundToggleProps {
  isMuted: boolean;
  onToggle: () => void;
}

const SoundToggle = ({ isMuted, onToggle }: SoundToggleProps) => {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onToggle}
      className="h-8 w-8 text-muted-foreground hover:text-neon-cyan"
      title={isMuted ? "Unmute" : "Mute"}
    >
      {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
    </Button>
  );
};

export default SoundToggle;
