import { ExternalLink, MessageCircle, Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function MainAttractions() {
  return (
    <section className="py-16 bg-card/30" data-testid="section-main-attractions">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4" data-testid="text-attractions-title">
            Main Attractions
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-attractions-description">
            Experience the best of gogobeans with our flagship features
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Eaglercraft Port */}
          <Card className="border-primary/20 hover-elevate">
            <CardContent className="p-8 text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Gamepad2 className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3" data-testid="text-eaglercraft-title">
                  Eaglercraft Port
                </h3>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-eaglercraft-description">
                  Play Minecraft right in your browser with our custom Eaglercraft port. 
                  No downloads required - jump straight into the action.
                </p>
              </div>
              <Button 
                className="gap-2"
                onClick={() => window.open("/eaglercraft", "_blank")}
                data-testid="button-eaglercraft"
              >
                <ExternalLink className="h-4 w-4" />
                Play Eaglercraft
              </Button>
            </CardContent>
          </Card>

          {/* Chatroom */}
          <Card className="border-primary/20 hover-elevate">
            <CardContent className="p-8 text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3" data-testid="text-chatroom-title">
                  Community Chatroom
                </h3>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-chatroom-description">
                  Connect with fellow gamers in our live chatroom. Share tips, 
                  find gaming buddies, and stay updated on the latest discoveries.
                </p>
              </div>
              <Button 
                variant="outline"
                className="gap-2"
                onClick={() => window.open("/chat", "_blank")}
                data-testid="button-chatroom"
              >
                <MessageCircle className="h-4 w-4" />
                Join Chatroom
              </Button>
            </CardContent>
          </Card>

          {/* Discord Server */}
          <Card className="border-primary/20 hover-elevate">
            <CardContent className="p-8 text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3" data-testid="text-discord-title">
                  Discord Server
                </h3>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-discord-description">
                  Join the dubblebean Discord community! Chat with other members, 
                  get updates, and be part of our growing gaming community.
                </p>
              </div>
              <Button 
                variant="outline"
                className="gap-2"
                onClick={() => window.open("https://discord.gg/qzmtuTswy8", "_blank")}
                data-testid="button-discord"
              >
                <ExternalLink className="h-4 w-4" />
                Join Discord
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}