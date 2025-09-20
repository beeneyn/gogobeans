import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useState } from "react";
import type { Announcement } from "@shared/schema";

export function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState(false);
  
  const { data: announcement } = useQuery<Announcement | null>({
    queryKey: ["/api/announcements/active"],
    refetchInterval: 30000, // Refetch every 30 seconds to pick up changes
  });

  // Don't show banner if no announcement, dismissed, or not active
  if (!announcement || dismissed) {
    return null;
  }

  return (
    <div className="bg-[#7C3626] text-white py-2 px-4 relative" data-testid="announcement-banner">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex-1 text-center">
          <span className="text-sm font-medium" data-testid="text-announcement-message">
            {announcement?.message}
          </span>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="ml-4 hover:bg-white/10 rounded-full p-1 transition-colors"
          data-testid="button-dismiss-announcement"
          aria-label="Dismiss announcement"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}