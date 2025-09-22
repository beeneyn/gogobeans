import { LogIn, User, LogOut, Trophy, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function AuthButtons() {
  const { user, login, logout, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const handleLogin = () => {
    login(); // Direct redirect to Replit Auth
  };

  const handleLogout = () => {
    logout(); // Direct redirect to Replit logout
  };

  if (isLoading) {
    return <div className="w-8 h-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />;
  }

  if (isAuthenticated && user) {
    const displayName = user.firstName && user.lastName 
      ? `${user.firstName} ${user.lastName}`
      : user.username || user.email || 'User';

    return (
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2" data-testid="button-user-menu">
              {user.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile" 
                  className="h-4 w-4 rounded-full object-cover"
                />
              ) : (
                <User className="h-4 w-4" />
              )}
              {displayName}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="flex items-center justify-start gap-2 p-2">
              <div className="flex flex-col space-y-1 leading-none">
                <p className="font-medium">{displayName}</p>
                {user.email && (
                  <p className="w-[200px] truncate text-sm text-muted-foreground">{user.email}</p>
                )}
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem data-testid="menu-item-favorites">
              <Heart className="mr-2 h-4 w-4" />
              My Favorites
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="menu-item-leaderboards">
              <Trophy className="mr-2 h-4 w-4" />
              My Scores
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} data-testid="menu-item-logout">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <Button 
      variant="default" 
      className="gap-2" 
      onClick={handleLogin}
      data-testid="button-auth"
    >
      <LogIn className="h-4 w-4" />
      Login
    </Button>
  );
}