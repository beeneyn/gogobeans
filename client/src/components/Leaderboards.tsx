import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award, Crown, Star } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  game_name: string;
  score: number;
  level?: number;
  achieved_at: string;
  user: {
    id: string;
    username: string;
    email: string;
    password_hash: string;
    is_admin: boolean;
    created_at: string;
  };
}

interface LeaderboardsProps {
  gameName: "snake" | "2048" | "tetris" | "breakout" | "pong" | "frogger" | "asteroids" | "pacman" | "space-invaders";
  title: string;
  maxEntries?: number;
}

const getRankIcon = (position: number) => {
  switch (position) {
    case 1:
      return <Crown className="h-5 w-5 text-yellow-500" />;
    case 2:
      return <Medal className="h-5 w-5 text-gray-400" />;
    case 3:
      return <Award className="h-5 w-5 text-amber-600" />;
    default:
      return <Star className="h-4 w-4 text-muted-foreground" />;
  }
};

const getRankColor = (position: number) => {
  switch (position) {
    case 1:
      return "bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-yellow-500/30";
    case 2:
      return "bg-gradient-to-r from-gray-400/20 to-gray-500/20 border-gray-400/30";
    case 3:
      return "bg-gradient-to-r from-amber-600/20 to-amber-700/20 border-amber-600/30";
    default:
      return "bg-card/50 border-border/50";
  }
};

export function Leaderboards({ gameName, title, maxEntries = 10 }: LeaderboardsProps) {
  const { user } = useAuth();
  
  const { data: leaderboard, isLoading, error } = useQuery<LeaderboardEntry[]>({
    queryKey: ['/api/leaderboards', gameName],
    enabled: true,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#7C3626]" />
            {title} Leaderboards
          </CardTitle>
          <CardDescription>Top players and high scores</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16 ml-auto" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error || !leaderboard) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#7C3626]" />
            {title} Leaderboards
          </CardTitle>
          <CardDescription>Top players and high scores</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No scores yet. Be the first to set a record!
          </p>
        </CardContent>
      </Card>
    );
  }

  const topEntries = leaderboard.slice(0, maxEntries);
  const userEntry = user ? leaderboard.find(entry => entry.user_id === user.id) : null;
  const userRank = userEntry && user ? leaderboard.findIndex(entry => entry.user_id === user.id) + 1 : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#7C3626]" />
          {title} Leaderboards
        </CardTitle>
        <CardDescription>
          Top players and high scores • {leaderboard.length} total entries
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {topEntries.map((entry, index) => {
          const position = index + 1;
          const isCurrentUser = user?.id === entry.user_id;
          
          return (
            <div
              key={entry.id}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                getRankColor(position)
              } ${isCurrentUser ? 'ring-1 ring-[#7C3626]/50' : ''}`}
              data-testid={`leaderboard-entry-${position}`}
            >
              <div className="flex items-center justify-center w-8 h-8">
                {getRankIcon(position)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium truncate" data-testid={`player-name-${entry.user_id}`}>
                    {entry.user.username}
                  </span>
                  {isCurrentUser && (
                    <Badge variant="secondary" className="text-xs px-2 py-0">
                      You
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {new Date(entry.achieved_at).toLocaleDateString()}
                  {entry.level && ` • Level ${entry.level}`}
                </div>
              </div>
              
              <div className="text-right">
                <div className="font-mono font-bold text-lg" data-testid={`score-${entry.user_id}`}>
                  {entry.score.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">
                  #{position}
                </div>
              </div>
            </div>
          );
        })}

        {/* Show current user's position if not in top entries */}
        {user && userRank && userRank > maxEntries && userEntry && (
          <>
            <div className="border-t pt-2 mt-4">
              <p className="text-sm text-muted-foreground text-center mb-2">Your ranking:</p>
              <div
                className="flex items-center gap-3 p-3 rounded-lg bg-card border ring-1 ring-[#7C3626]/50"
                data-testid="user-ranking"
              >
                <div className="flex items-center justify-center w-8 h-8">
                  <span className="font-bold text-sm">#{userRank}</span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{userEntry.user.username}</span>
                    <Badge variant="secondary" className="text-xs px-2 py-0">
                      You
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(userEntry.achieved_at).toLocaleDateString()}
                    {userEntry.level && ` • Level ${userEntry.level}`}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-mono font-bold text-lg">
                    {userEntry.score.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}