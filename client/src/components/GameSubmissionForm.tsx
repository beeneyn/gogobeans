import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { GamepadIcon, Plus, X, Send, Link } from "lucide-react";

const submissionSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
  urls: z.array(z.string().url("Please provide a valid URL")).min(1, "At least one URL is required"),
  description: z.string().max(500, "Description must be less than 500 characters").optional(),
  thumbnail: z.string().url("Please provide a valid thumbnail URL").optional().or(z.literal("")),
  screenshot: z.string().url("Please provide a valid screenshot URL").optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
  submitter_name: z.string().max(50, "Name must be less than 50 characters").optional(),
  submitter_email: z.string().email("Please provide a valid email").optional().or(z.literal("")),
});

type SubmissionData = z.infer<typeof submissionSchema>;

export function GameSubmissionForm() {
  const { toast } = useToast();
  const [urls, setUrls] = useState<string[]>([""]);
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");

  const form = useForm<SubmissionData>({
    resolver: zodResolver(submissionSchema),
    defaultValues: {
      title: "",
      urls: [""],
      description: "",
      thumbnail: "",
      screenshot: "",
      tags: [],
      submitter_name: "",
      submitter_email: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: SubmissionData) => {
      const response = await apiRequest('/api/submissions', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to submit game');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Submission successful!",
        description: "Your game has been submitted for review. We'll review it soon!",
      });
      form.reset();
      setUrls([""]);
      setTags([]);
      setCurrentTag("");
    },
    onError: (error) => {
      toast({
        title: "Submission failed",
        description: error instanceof Error ? error.message : "Failed to submit game",
        variant: "destructive",
      });
    },
  });

  const addUrl = () => {
    const newUrls = [...urls, ""];
    setUrls(newUrls);
    form.setValue("urls", newUrls);
  };

  const removeUrl = (index: number) => {
    if (urls.length > 1) {
      const newUrls = urls.filter((_, i) => i !== index);
      setUrls(newUrls);
      form.setValue("urls", newUrls);
    }
  };

  const updateUrl = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
    form.setValue("urls", newUrls);
  };

  const addTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim())) {
      const newTags = [...tags, currentTag.trim()];
      setTags(newTags);
      form.setValue("tags", newTags);
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    form.setValue("tags", newTags);
  };

  const handleSubmit = (data: SubmissionData) => {
    // Filter out empty URLs
    const filteredUrls = data.urls.filter(url => url.trim() !== "");
    if (filteredUrls.length === 0) {
      toast({
        title: "Error",
        description: "Please provide at least one valid URL",
        variant: "destructive",
      });
      return;
    }

    // Clean up data
    const cleanedData = {
      ...data,
      urls: filteredUrls,
      thumbnail: data.thumbnail || null,
      screenshot: data.screenshot || null,
      submitter_name: data.submitter_name || null,
      submitter_email: data.submitter_email || null,
    };

    submitMutation.mutate(cleanedData);
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
          <GamepadIcon className="w-6 h-6 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold" data-testid="text-submission-title">
          Submit a Game
        </CardTitle>
        <p className="text-muted-foreground">
          Share a cool game website with the gogobeans community! Your submission will be reviewed by our team.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Game Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Game Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Cool Math Games, Krunker.io"
              {...form.register("title")}
              data-testid="input-title"
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          {/* URLs */}
          <div className="space-y-2">
            <Label>Game URLs * (Add multiple mirrors if available)</Label>
            {urls.map((url, index) => (
              <div key={index} className="flex gap-2">
                <div className="flex-1">
                  <Input
                    placeholder={`https://example.com/game${urls.length > 1 ? ` (Mirror ${index + 1})` : ""}`}
                    value={url}
                    onChange={(e) => updateUrl(index, e.target.value)}
                    data-testid={`input-url-${index}`}
                  />
                </div>
                {urls.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => removeUrl(index)}
                    data-testid={`button-remove-url-${index}`}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addUrl}
              className="mt-2"
              data-testid="button-add-url"
            >
              <Link className="w-4 h-4 mr-2" />
              Add Another URL
            </Button>
            {form.formState.errors.urls && (
              <p className="text-sm text-destructive">{form.formState.errors.urls.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the game (optional)"
              rows={3}
              {...form.register("description")}
              data-testid="input-description"
            />
            {form.formState.errors.description && (
              <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
            )}
          </div>

          {/* Visual Assets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="thumbnail">Thumbnail URL</Label>
              <Input
                id="thumbnail"
                placeholder="https://example.com/thumbnail.jpg"
                {...form.register("thumbnail")}
                data-testid="input-thumbnail"
              />
              {form.formState.errors.thumbnail && (
                <p className="text-sm text-destructive">{form.formState.errors.thumbnail.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="screenshot">Screenshot URL</Label>
              <Input
                id="screenshot"
                placeholder="https://example.com/screenshot.jpg"
                {...form.register("screenshot")}
                data-testid="input-screenshot"
              />
              {form.formState.errors.screenshot && (
                <p className="text-sm text-destructive">{form.formState.errors.screenshot.message}</p>
              )}
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g., puzzle, action, multiplayer"
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                data-testid="input-tag"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={addTag}
                data-testid="button-add-tag"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                    {tag}
                    <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
              </div>
            )}
            {form.formState.errors.tags && (
              <p className="text-sm text-destructive">{form.formState.errors.tags.message}</p>
            )}
          </div>

          {/* Submitter Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="submitter_name">Your Name (Optional)</Label>
              <Input
                id="submitter_name"
                placeholder="Your name"
                {...form.register("submitter_name")}
                data-testid="input-submitter-name"
              />
              {form.formState.errors.submitter_name && (
                <p className="text-sm text-destructive">{form.formState.errors.submitter_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="submitter_email">Your Email (Optional)</Label>
              <Input
                id="submitter_email"
                type="email"
                placeholder="your@email.com"
                {...form.register("submitter_email")}
                data-testid="input-submitter-email"
              />
              {form.formState.errors.submitter_email && (
                <p className="text-sm text-destructive">{form.formState.errors.submitter_email.message}</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t">
            <Button
              type="submit"
              className="w-full"
              disabled={submitMutation.isPending}
              data-testid="button-submit"
            >
              <Send className="w-4 h-4 mr-2" />
              {submitMutation.isPending ? "Submitting..." : "Submit Game"}
            </Button>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              By submitting, you confirm that you have permission to share this game and that it's appropriate for all audiences.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}