import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmotionBadge } from "./emotion-badge";
import type { JournalEntry } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { FileText, Mic, Image as ImageIcon, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface JournalEntryCardProps {
  entry: JournalEntry;
  onClick?: () => void;
}

const entryTypeIcons = {
  text: FileText,
  voice: Mic,
  image: ImageIcon,
};

export function JournalEntryCard({ entry, onClick }: JournalEntryCardProps) {
  const Icon = entryTypeIcons[entry.entryType as keyof typeof entryTypeIcons];

  return (
    <Card
      className="hover-elevate active-elevate-2 cursor-pointer transition-all duration-200"
      onClick={onClick}
      data-testid={`card-journal-entry-${entry.id}`}
    >
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <EmotionBadge emotion={entry.emotion as any} size="sm" />
          <div className="flex items-center gap-2">
            {entry.isPrivate === 1 && (
              <Badge variant="outline" className="gap-1 text-xs">
                <Lock className="w-3 h-3" />
                Private
              </Badge>
            )}
            <Badge variant="secondary" className="gap-1 text-xs">
              <Icon className="w-3 h-3" />
              {entry.entryType}
            </Badge>
          </div>
        </div>
        <CardDescription className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(entry.createdAt), { addSuffix: true })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm line-clamp-3 text-foreground" data-testid="text-entry-preview">
          {entry.content}
        </p>
        {entry.tags && entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {entry.tags.slice(0, 3).map((tag, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
