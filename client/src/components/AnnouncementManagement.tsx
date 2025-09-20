import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Megaphone, Plus, Pencil, Trash2 } from "lucide-react";
import type { Announcement } from "@shared/schema";

export function AnnouncementManagement() {
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMessage, setEditMessage] = useState("");

  const { data: announcements = [], isLoading } = useQuery<Announcement[]>({
    queryKey: ["/api/admin/announcements"],
  });

  const createMutation = useMutation({
    mutationFn: (data: { message: string; is_active: boolean }) =>
      apiRequest("POST", "/api/admin/announcements", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements/active"] });
      setNewMessage("");
      setIsCreating(false);
      toast({
        title: "Success",
        description: "Announcement created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create announcement",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string; message?: string; is_active?: boolean }) =>
      apiRequest("PATCH", `/api/admin/announcements/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements/active"] });
      setEditingId(null);
      setEditMessage("");
      toast({
        title: "Success",
        description: "Announcement updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update announcement",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/announcements/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements/active"] });
      toast({
        title: "Success",
        description: "Announcement deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete announcement",
        variant: "destructive",
      });
    },
  });

  const handleCreate = async () => {
    if (!newMessage.trim()) {
      toast({
        title: "Error",
        description: "Please enter an announcement message",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      message: newMessage.trim(),
      is_active: true,
    });
  };

  const handleEdit = (announcement: Announcement) => {
    setEditingId(announcement.id);
    setEditMessage(announcement.message);
  };

  const handleUpdate = (id: string) => {
    if (!editMessage.trim()) {
      toast({
        title: "Error",
        description: "Please enter an announcement message",
        variant: "destructive",
      });
      return;
    }

    updateMutation.mutate({
      id,
      message: editMessage.trim(),
    });
  };

  const handleToggleActive = (id: string, is_active: boolean) => {
    updateMutation.mutate({
      id,
      is_active,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this announcement?")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <div data-testid="loading-announcements">Loading announcements...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5" />
            Announcement Management
          </CardTitle>
          <CardDescription>
            Create and manage announcement banners that appear at the top of the site
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Create New Announcement */}
          {!isCreating ? (
            <Button
              onClick={() => setIsCreating(true)}
              className="w-full"
              data-testid="button-create-announcement"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create New Announcement
            </Button>
          ) : (
            <div className="space-y-3 p-4 border rounded-md bg-muted/50">
              <Label htmlFor="new-message">New Announcement Message</Label>
              <Input
                id="new-message"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Enter announcement message..."
                data-testid="input-new-announcement"
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleCreate}
                  disabled={createMutation.isPending}
                  data-testid="button-save-announcement"
                >
                  {createMutation.isPending ? "Creating..." : "Create & Activate"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsCreating(false);
                    setNewMessage("");
                  }}
                  data-testid="button-cancel-announcement"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Existing Announcements */}
          <div className="space-y-3" data-testid="announcements-list">
            {announcements.map((announcement) => (
              <div key={announcement.id} className="p-4 border rounded-md space-y-3">
                {editingId === announcement.id ? (
                  <div className="space-y-3">
                    <Label htmlFor={`edit-message-${announcement.id}`}>Edit Message</Label>
                    <Input
                      id={`edit-message-${announcement.id}`}
                      value={editMessage}
                      onChange={(e) => setEditMessage(e.target.value)}
                      data-testid={`input-edit-announcement-${announcement.id}`}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleUpdate(announcement.id)}
                        disabled={updateMutation.isPending}
                        size="sm"
                        data-testid={`button-save-edit-${announcement.id}`}
                      >
                        {updateMutation.isPending ? "Saving..." : "Save"}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setEditingId(null);
                          setEditMessage("");
                        }}
                        size="sm"
                        data-testid={`button-cancel-edit-${announcement.id}`}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="font-medium" data-testid={`text-announcement-${announcement.id}`}>
                        {announcement.message}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`active-${announcement.id}`} className="text-sm">
                            Active
                          </Label>
                          <Switch
                            id={`active-${announcement.id}`}
                            checked={announcement.is_active}
                            onCheckedChange={(checked) => handleToggleActive(announcement.id, checked)}
                            disabled={updateMutation.isPending}
                            data-testid={`switch-active-${announcement.id}`}
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(announcement)}
                          data-testid={`button-edit-${announcement.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(announcement.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${announcement.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Created: {new Date(announcement.created_at).toLocaleDateString()}{" "}
                      {new Date(announcement.created_at).toLocaleTimeString()}
                      {announcement.updated_at !== announcement.created_at && (
                        <span className="ml-4">
                          Updated: {new Date(announcement.updated_at).toLocaleDateString()}{" "}
                          {new Date(announcement.updated_at).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
            {announcements.length === 0 && (
              <div className="text-center py-8 text-muted-foreground" data-testid="no-announcements">
                No announcements yet. Create one to get started.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}