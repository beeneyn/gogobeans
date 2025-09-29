import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Maximize2, Minimize2, X, FileUp } from "lucide-react";
import { Link } from "wouter";

const consoleOptions = [
  { value: "nes", label: "Nintendo (NES)" },
  { value: "snes", label: "Super Nintendo (SNES)" },
  { value: "gb", label: "Game Boy" },
  { value: "gbc", label: "Game Boy Color" },
  { value: "gba", label: "Game Boy Advance" },
  { value: "n64", label: "Nintendo 64" },
  { value: "nds", label: "Nintendo DS" },
  { value: "genesis", label: "Sega Genesis" },
  { value: "segaMS", label: "Sega Master System" },
  { value: "segaGG", label: "Sega Game Gear" },
  { value: "segaCD", label: "Sega CD" },
  { value: "sega32x", label: "Sega 32X" },
  { value: "segaSaturn", label: "Sega Saturn" },
  { value: "atari2600", label: "Atari 2600" },
  { value: "atari7800", label: "Atari 7800" },
  { value: "lynx", label: "Atari Lynx" },
  { value: "psx", label: "PlayStation" },
  { value: "pce", label: "TurboGrafx-16" },
  { value: "ngp", label: "Neo Geo Pocket" },
  { value: "ws", label: "WonderSwan" },
  { value: "arcade", label: "Arcade" },
  { value: "dos", label: "DOS" },
];

export default function EmulatorUpload() {
  const [selectedConsole, setSelectedConsole] = useState("gba");
  const [romFile, setRomFile] = useState<File | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const isInitializedRef = useRef(false);
  const romUrlRef = useRef<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRomFile(file);
    }
  };

  const handlePlayGame = () => {
    if (!romFile) return;
    
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying || !romFile) {
      isInitializedRef.current = false;
      return;
    }

    // Prevent double initialization
    if (isInitializedRef.current) {
      return;
    }
    isInitializedRef.current = true;

    const timer = setTimeout(() => {
      if (!gameContainerRef.current) return;

      // Convert File to URL and store it in ref for proper cleanup
      const romUrl = URL.createObjectURL(romFile);
      romUrlRef.current = romUrl;

      console.log(`Loading EmulatorJS for ${romFile.name} (core: ${selectedConsole})`);

      // Set up EmulatorJS configuration
      (window as any).EJS_player = "#game";
      (window as any).EJS_core = selectedConsole;
      (window as any).EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
      (window as any).EJS_gameUrl = romUrl;
      (window as any).EJS_gameTitle = romFile.name;
      (window as any).EJS_volume = 0.5;
      (window as any).EJS_language = "en-US";
      (window as any).EJS_color = "#8b5cf6";
      (window as any).EJS_startOnLoaded = true;

      // Load the EmulatorJS script
      const script = document.createElement("script");
      script.src = "https://cdn.emulatorjs.org/stable/data/loader.js";
      script.async = true;
      script.onload = () => {
        console.log("EmulatorJS loaded successfully");
      };
      script.onerror = (error) => {
        console.error("Failed to load EmulatorJS:", error);
      };

      document.body.appendChild(script);
      scriptRef.current = script;
    }, 100);

    return () => {
      clearTimeout(timer);
      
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
      
      if (gameContainerRef.current) {
        try {
          gameContainerRef.current.textContent = '';
        } catch (error) {
          // Silently handle cleanup errors
        }
      }
      
      // Revoke the stored object URL to free memory
      if (romUrlRef.current) {
        URL.revokeObjectURL(romUrlRef.current);
        romUrlRef.current = null;
      }
      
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
  }, [isPlaying, romFile, selectedConsole]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleStopPlaying = () => {
    setIsPlaying(false);
    setRomFile(null);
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
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link href="/emubeans">
            <Button variant="ghost" className="mb-6" data-testid="button-back">
              ← Back to Emubeans
            </Button>
          </Link>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4" data-testid="text-page-title">
              Play Your Own ROMs
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-page-description">
              Upload your own ROM files and play them directly in your browser. 
              All processing happens locally - your files never leave your device.
            </p>
          </div>

          {!isPlaying ? (
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-upload-title">Upload ROM File</CardTitle>
                <CardDescription data-testid="text-upload-description">
                  Select your console type and choose a ROM file from your device
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Console Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Console Type</label>
                  <Select value={selectedConsole} onValueChange={setSelectedConsole}>
                    <SelectTrigger data-testid="select-console">
                      <SelectValue placeholder="Select a console" />
                    </SelectTrigger>
                    <SelectContent>
                      {consoleOptions.map((option) => (
                        <SelectItem 
                          key={option.value} 
                          value={option.value}
                          data-testid={`option-${option.value}`}
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">ROM File</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept=".nes,.smc,.sfc,.gb,.gbc,.gba,.n64,.z64,.v64,.nds,.gen,.md,.sms,.gg,.bin,.iso,.cue,.a26,.a78,.lnx,.psx,.pce,.ngp,.ws,.wsc,.zip"
                      className="hidden"
                      id="rom-upload"
                      data-testid="input-rom-file"
                    />
                    <label
                      htmlFor="rom-upload"
                      className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-lg p-8 cursor-pointer hover-elevate"
                      data-testid="label-upload-area"
                    >
                      {romFile ? (
                        <div className="text-center">
                          <FileUp className="h-8 w-8 mx-auto mb-2 text-primary" />
                          <p className="text-sm font-medium">{romFile.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {(romFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                          <p className="text-sm font-medium">Click to upload ROM file</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Supports .zip and most ROM formats
                          </p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Play Button */}
                <Button
                  onClick={handlePlayGame}
                  disabled={!romFile}
                  className="w-full gap-2"
                  size="lg"
                  data-testid="button-start-game"
                >
                  <Upload className="h-4 w-4" />
                  Start Game
                </Button>

                {/* Info Notice */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <p className="text-xs text-blue-200">
                    <strong>Privacy Notice:</strong> All ROM files are processed locally in your browser. 
                    No files are uploaded to any server. Your data stays on your device.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b bg-background">
                <h2 className="text-lg font-semibold" data-testid="text-playing-title">
                  {romFile?.name}
                </h2>
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={toggleFullscreen}
                    data-testid="button-fullscreen"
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
                    onClick={handleStopPlaying}
                    data-testid="button-stop"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div
                ref={containerRef}
                className="bg-black aspect-video relative"
                data-testid="container-emulator"
              >
                <div 
                  id="game" 
                  ref={gameContainerRef}
                  className="w-full h-full"
                ></div>
              </div>
              
              <div className="p-2 border-t bg-muted/50 text-xs text-center text-muted-foreground">
                <p>
                  {consoleOptions.find(c => c.value === selectedConsole)?.label} • Use keyboard/gamepad controls • Press ESC to exit fullscreen
                </p>
              </div>
            </Card>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
