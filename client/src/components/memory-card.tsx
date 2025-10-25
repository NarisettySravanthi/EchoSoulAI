import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Memory } from "@shared/schema";
import { formatDistanceToNow, format, isBefore } from "date-fns";
import { FileText, Mic, Image as ImageIcon, Video, Lock, Unlock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface MemoryCardProps {
  memory: Memory;
  onClick?: () => void;
}

const memoryTypeIcons = {
  text: FileText,
  voice: Mic,
  image: ImageIcon,
  video: Video,
};

export function MemoryCard({ memory, onClick }: MemoryCardProps) {
  const Icon = memoryTypeIcons[memory.type as keyof typeof memoryTypeIcons];
  const isLocked = memory.unlockDate && isBefore(new Date(), new Date(memory.unlockDate));

  return (
    <Card
      className="hover-elevate active-elevate-2 cursor-pointer transition-all duration-200 relative overflow-hidden"
      onClick={onClick}
      data-testid={`card-memory-${memory.id}`}
    >
      {isLocked && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
          <div className="text-center space-y-2">
            <Lock className="w-8 h-8 mx-auto text-primary" />
            <p className="text-sm font-medium">Locked until</p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(memory.unlockDate!), "PPP")}
            </p>
          </div>
        </div>
      )}
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base font-semibold line-clamp-1">
            {memory.title}
          </CardTitle>
          <Badge variant="secondary" className="gap-1 text-xs shrink-0">
            <Icon className="w-3 h-3" />
            {memory.type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {memory.content && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {memory.content}
          </p>
        )}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{formatDistanceToNow(new Date(memory.createdAt), { addSuffix: true })}</span>
          {isLocked ? (
            <Lock className="w-3 h-3" />
          ) : (
            <Unlock className="w-3 h-3 text-chart-2" />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
