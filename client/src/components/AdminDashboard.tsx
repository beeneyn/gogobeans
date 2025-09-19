import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  Users, 
  GamepadIcon, 
  FileText, 
  CheckCircle, 
  XCircle, 
  LogOut,
  Trash2,
  Edit,
  ExternalLink,
  Camera
} from "lucide-react";
import type { Game, Submission } from "@shared/schema";
import { captureScreenshot, generateThumbnailUrl } from "@/utils/screenshotCapture";
import { AnnouncementManagement } from "@/components/AnnouncementManagement";

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', tags: '', urls: '' });

  // Queries
  const { data: games = [], refetch: refetchGames } = useQuery<Game[]>({
    queryKey: ['/api/games'],
  });

  const { data: submissions = [], refetch: refetchSubmissions } = useQuery<Submission[]>({
    queryKey: ['/api/admin/submissions'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/submissions');
      if (!response.ok) throw new Error('Failed to fetch submissions');
      return response.json();
    },
  });

  const { data: pendingSubmissions = [] } = useQuery<Submission[]>({
    queryKey: ['/api/admin/submissions/pending'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/submissions/pending');
      if (!response.ok) throw new Error('Failed to fetch pending submissions');
      return response.json();
    },
  });

  // Mutations
  const approveSubmissionMutation = useMutation({
    mutationFn: async (submissionId: string) => {
      const response = await apiRequest('POST', `/api/admin/submissions/${submissionId}/approve`);
      if (!response.ok) throw new Error('Failed to approve submission');
      return response.json();
    },
    onSuccess: () => {
      refetchSubmissions();
      refetchGames();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/submissions/pending'] });
      toast({ title: "Success", description: "Submission approved and game created!" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "Failed to approve submission",
        variant: "destructive" 
      });
    },
  });

  const rejectSubmissionMutation = useMutation({
    mutationFn: async (submissionId: string) => {
      const response = await apiRequest('POST', `/api/admin/submissions/${submissionId}/reject`);
      if (!response.ok) throw new Error('Failed to reject submission');
      return response.json();
    },
    onSuccess: () => {
      refetchSubmissions();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/submissions/pending'] });
      toast({ title: "Submission rejected", description: "Submission has been rejected" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "Failed to reject submission",
        variant: "destructive" 
      });
    },
  });

  const deleteGameMutation = useMutation({
    mutationFn: async (gameId: string) => {
      const response = await apiRequest('DELETE', `/api/admin/games/${gameId}`);
      if (!response.ok) throw new Error('Failed to delete game');
    },
    onSuccess: () => {
      refetchGames();
      toast({ title: "Game deleted", description: "Game has been removed from the archive" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "Failed to delete game",
        variant: "destructive" 
      });
    },
  });

  const editGameMutation = useMutation({
    mutationFn: async ({ gameId, gameData }: { gameId: string; gameData: any }) => {
      const response = await apiRequest('PATCH', `/api/admin/games/${gameId}`, gameData);
      if (!response.ok) throw new Error('Failed to update game');
      return response.json();
    },
    onSuccess: () => {
      refetchGames();
      setEditingGame(null);
      toast({
        title: "Game updated!",
        description: "Game has been successfully updated",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update game",
        variant: "destructive"
      });
    },
  });

  const captureScreenshotMutation = useMutation({
    mutationFn: async ({ gameId, gameUrl }: { gameId: string; gameUrl: string }) => {
      // Generate thumbnail URL using screenshot service
      const thumbnailUrl = generateThumbnailUrl(gameUrl);
      
      // Update game with thumbnail URL
      const response = await apiRequest('PATCH', `/api/admin/games/${gameId}`, { thumbnail: thumbnailUrl });
      
      if (!response.ok) throw new Error('Failed to update game with thumbnail');
      return response.json();
    },
    onSuccess: () => {
      refetchGames();
      toast({ 
        title: "Success", 
        description: "Thumbnail generated and saved successfully!" 
      });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "Failed to generate thumbnail",
        variant: "destructive" 
      });
    },
  });

  const handleLogout = async () => {
    await logout();
    toast({ title: "Logged out", description: "See you later!" });
  };

  const handleEditGame = (game: Game) => {
    setEditingGame(game);
    setEditForm({
      title: game.title,
      description: game.description || '',
      tags: game.tags?.join(', ') || '',
      urls: game.urls.join('\n')
    });
  };

  const handleSaveEdit = () => {
    if (!editingGame) return;
    
    const gameData = {
      title: editForm.title,
      description: editForm.description || null,
      tags: editForm.tags ? editForm.tags.split(',').map(t => t.trim()).filter(t => t) : [],
      urls: editForm.urls.split('\n').map(url => url.trim()).filter(url => url)
    };
    
    editGameMutation.mutate({ gameId: editingGame.id, gameData });
  };

  const stats = {
    totalGames: games.length,
    totalSubmissions: submissions.length,
    pendingSubmissions: pendingSubmissions.length,
    totalClicks: games.reduce((sum, game) => sum + (game.click_count || 0), 0),
    totalFavorites: games.reduce((sum, game) => sum + (game.favorites_count || 0), 0),
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="text-admin-title">
              <Shield className="w-8 h-8" />
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Welcome back, {user?.username}! Manage your game archive.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <a href="/" data-testid="link-back-home">
                <ExternalLink className="w-4 h-4 mr-2" />
                View Site
              </a>
            </Button>
            <Button variant="outline" onClick={handleLogout} data-testid="button-logout">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="submissions" data-testid="tab-submissions">
              Submissions {pendingSubmissions.length > 0 && (
                <Badge variant="destructive" className="ml-2">{pendingSubmissions.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="games" data-testid="tab-games">Games</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
            <TabsTrigger value="announcements" data-testid="tab-announcements">Announcements</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Games</CardTitle>
                  <GamepadIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-games">{stats.totalGames}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Submissions</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-pending-submissions">{stats.pendingSubmissions}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-clicks">{stats.totalClicks}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Favorites</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-favorites">{stats.totalFavorites}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">All Submissions</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-all-submissions">{stats.totalSubmissions}</div>
                </CardContent>
              </Card>
            </div>

            {pendingSubmissions.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Recent Submissions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pendingSubmissions.slice(0, 3).map((submission) => (
                      <div key={submission.id} className="flex justify-between items-center p-3 border rounded-lg">
                        <div>
                          <h4 className="font-medium" data-testid={`text-submission-title-${submission.id}`}>
                            {submission.title}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {submission.submitter_name || submission.submitter_email || 'Anonymous'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => approveSubmissionMutation.mutate(submission.id)}
                            disabled={approveSubmissionMutation.isPending}
                            data-testid={`button-approve-${submission.id}`}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => rejectSubmissionMutation.mutate(submission.id)}
                            disabled={rejectSubmissionMutation.isPending}
                            data-testid={`button-reject-${submission.id}`}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {pendingSubmissions.length > 3 && (
                    <Button 
                      variant="outline" 
                      className="w-full mt-4"
                      onClick={() => setActiveTab("submissions")}
                      data-testid="button-view-all-submissions"
                    >
                      View All {pendingSubmissions.length} Submissions
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="submissions" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Game Submissions</CardTitle>
              </CardHeader>
              <CardContent>
                {submissions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No submissions yet.</p>
                ) : (
                  <div className="space-y-4">
                    {submissions.map((submission) => (
                      <div key={submission.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h3 className="font-semibold" data-testid={`text-submission-title-${submission.id}`}>
                              {submission.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {submission.description}
                            </p>
                            <div className="flex flex-wrap gap-1 mb-2">
                              {submission.tags?.map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Submitted by: {submission.submitter_name || submission.submitter_email || 'Anonymous'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant={
                                submission.status === 'approved' ? 'default' :
                                submission.status === 'rejected' ? 'destructive' : 'secondary'
                              }
                            >
                              {submission.status}
                            </Badge>
                            {submission.status === 'pending' && (
                              <div className="flex gap-1">
                                <Button 
                                  size="sm"
                                  onClick={() => approveSubmissionMutation.mutate(submission.id)}
                                  disabled={approveSubmissionMutation.isPending}
                                  data-testid={`button-approve-${submission.id}`}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => rejectSubmissionMutation.mutate(submission.id)}
                                  disabled={rejectSubmissionMutation.isPending}
                                  data-testid={`button-reject-${submission.id}`}
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-sm">
                          <strong>URLs:</strong> {submission.urls.join(', ')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="games" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Manage Games</CardTitle>
              </CardHeader>
              <CardContent>
                {games.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No games in the archive yet.</p>
                ) : (
                  <div className="space-y-4">
                    {games.map((game) => (
                      <div key={game.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-semibold mb-2" data-testid={`text-game-title-${game.id}`}>
                              {game.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {game.description}
                            </p>
                            <div className="flex flex-wrap gap-1 mb-2">
                              {game.tags?.map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                            <div className="flex gap-4 text-xs text-muted-foreground">
                              <span>Clicks: {game.click_count || 0}</span>
                              <span>Favorites: {game.favorites_count || 0}</span>
                              <span>URLs: {game.urls.length}</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {!game.thumbnail && !game.screenshot && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => captureScreenshotMutation.mutate({ 
                                  gameId: game.id, 
                                  gameUrl: game.urls[0] 
                                })}
                                disabled={captureScreenshotMutation.isPending}
                                data-testid={`button-screenshot-${game.id}`}
                                title="Generate thumbnail from website"
                              >
                                <Camera className="w-4 h-4" />
                              </Button>
                            )}
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleEditGame(game)}
                                  data-testid={`button-edit-${game.id}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Edit Game</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <Label htmlFor="title">Title</Label>
                                    <Input
                                      id="title"
                                      value={editForm.title}
                                      onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                      id="description"
                                      value={editForm.description}
                                      onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                                    <Input
                                      id="tags"
                                      value={editForm.tags}
                                      onChange={(e) => setEditForm({...editForm, tags: e.target.value})}
                                      placeholder="racing, 3d, adventure"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="urls">URLs (one per line)</Label>
                                    <Textarea
                                      id="urls"
                                      value={editForm.urls}
                                      onChange={(e) => setEditForm({...editForm, urls: e.target.value})}
                                      placeholder="https://example.com/game1
https://example.com/game2"
                                      rows={4}
                                    />
                                  </div>
                                  <div className="flex gap-2">
                                    <Button 
                                      onClick={handleSaveEdit}
                                      disabled={editGameMutation.isPending}
                                    >
                                      Save Changes
                                    </Button>
                                    <Button 
                                      variant="outline"
                                      onClick={() => setEditingGame(null)}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => deleteGameMutation.mutate(game.id)}
                              disabled={deleteGameMutation.isPending}
                              data-testid={`button-delete-${game.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Most Popular Games</h4>
                      {games
                        .sort((a, b) => (b.click_count || 0) - (a.click_count || 0))
                        .slice(0, 5)
                        .map((game) => (
                          <div key={game.id} className="flex justify-between items-center py-1">
                            <span className="text-sm" data-testid={`text-popular-game-${game.id}`}>
                              {game.title}
                            </span>
                            <Badge variant="secondary">{game.click_count || 0} clicks</Badge>
                          </div>
                        ))}
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Most Favorited Games</h4>
                      {games
                        .sort((a, b) => (b.favorites_count || 0) - (a.favorites_count || 0))
                        .slice(0, 5)
                        .map((game) => (
                          <div key={game.id} className="flex justify-between items-center py-1">
                            <span className="text-sm" data-testid={`text-favorited-game-${game.id}`}>
                              {game.title}
                            </span>
                            <Badge variant="secondary">{game.favorites_count || 0} favorites</Badge>
                          </div>
                        ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="announcements" className="mt-6">
            <AnnouncementManagement />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}