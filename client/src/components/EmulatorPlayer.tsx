import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Maximize2, Minimize2 } from "lucide-react";

interface EmulatorPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  romUrl: string;
  gameTitle: string;
  console: string;
  core: string;
}

// No longer needed - we use the core from the ccported URL directly

export function EmulatorPlayer({
  isOpen,
  onClose,
  romUrl,
  gameTitle,
  console: consoleType,
  core,
}: EmulatorPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      setIsLoading(true);
      isInitializedRef.current = false;
      return;
    }

    // Prevent double initialization in React strict mode
    if (isInitializedRef.current) {
      return;
    }
    isInitializedRef.current = true;

    // Wait for container to be ready
    const timer = setTimeout(() => {
      if (!gameContainerRef.current) {
        console.error("Container ref not ready");
        return;
      }

      console.log(`Loading EmulatorJS for ${gameTitle} (core: ${core})`);
      console.log(`ROM URL: ${romUrl}`);
      console.log(`Console: ${consoleType}`);

      // Set up EmulatorJS configuration
      (window as any).EJS_player = "#game";
      (window as any).EJS_core = core;
      (window as any).EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
      (window as any).EJS_gameUrl = romUrl;
      (window as any).EJS_gameTitle = gameTitle;
      (window as any).EJS_volume = 0.5;
      (window as any).EJS_language = "en-US";
      (window as any).EJS_color = "#8b5cf6"; // Purple theme
      (window as any).EJS_startOnLoaded = true;

      // Load the EmulatorJS script
      const script = document.createElement("script");
      script.src = "https://cdn.emulatorjs.org/stable/data/loader.js";
      script.async = true;
      script.onload = () => {
        console.log("EmulatorJS loaded successfully");
        setIsLoading(false);
      };
      script.onerror = (error) => {
        console.error("Failed to load EmulatorJS:", error);
        setIsLoading(false);
      };

      document.body.appendChild(script);
      scriptRef.current = script;
    }, 100); // Small delay to ensure DOM is ready

    return () => {
      clearTimeout(timer);
      
      // Clean up script
      if (scriptRef.current) {
        try {
          if (document.body.contains(scriptRef.current)) {
            document.body.removeChild(scriptRef.current);
          }
        } catch (error) {
          // Silently handle cleanup errors
        }
        scriptRef.current = null;
      }
      
      // Clean up game container content
      if (gameContainerRef.current) {
        try {
          // Use textContent to safely clear without triggering React errors
          gameContainerRef.current.textContent = '';
        } catch (error) {
          // Silently handle cleanup errors
        }
      }
      
      // Clear global variables
      delete (window as any).EJS_player;
      delete (window as any).EJS_core;
      delete (window as any).EJS_pathtodata;
      delete (window as any).EJS_gameUrl;
      delete (window as any).EJS_gameTitle;
      delete (window as any).EJS_volume;
      delete (window as any).EJS_language;
      delete (window as any).EJS_color;
      delete (window as any).EJS_startOnLoaded;
      
      isInitializedRef.current = false;
    };
  }, [isOpen, romUrl, gameTitle, consoleType, core]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl w-full h-[90vh] p-0 overflow-hidden">
        <DialogTitle className="sr-only">{gameTitle} - Emulator</DialogTitle>
        <DialogDescription className="sr-only">
          Play {gameTitle} on {consoleType} using the EmulatorJS emulator
        </DialogDescription>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-background">
            <h2 className="text-lg font-semibold" data-testid="text-game-title">
              {gameTitle}
            </h2>
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={toggleFullscreen}
                data-testid="button-fullscreen-toggle"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={onClose}
                data-testid="button-close-emulator"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Emulator Container */}
          <div
            ref={containerRef}
            className="flex-1 bg-black relative"
            data-testid="container-emulator"
          >
            <div 
              id="game" 
              ref={gameContainerRef}
              className="w-full h-full"
            ></div>
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/90 p-6">
                <div className="text-white text-center max-w-lg">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-lg font-medium mb-2">Loading {gameTitle}...</p>
                  <p className="text-sm text-muted-foreground">
                    Powered by EmulatorJS
                  </p>
                  <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-md text-left">
                    <p className="text-xs text-yellow-200 mb-2">
                      <strong>Note:</strong> ROM files may not be available. If you see a "Network Error":
                    </p>
                    <ul className="text-xs text-yellow-200/80 space-y-1 ml-4 list-disc">
                      <li>The ROM file couldn't be loaded from the external source</li>
                      <li>Try a different game from the list</li>
                      <li>Homebrew and legal ROM files work best</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="p-2 border-t bg-muted/50 text-xs text-center text-muted-foreground">
            <p>
              {consoleType} • Use keyboard/gamepad controls • Press ESC to exit
              fullscreen
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
