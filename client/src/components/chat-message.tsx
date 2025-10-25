import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { ChatMessage } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ChatMessageProps {
  message: ChatMessage;
  userName?: string;
}

export function ChatMessageBubble({ message, userName }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
      data-testid={`message-${message.role}-${message.id}`}
    >
      {!isUser && (
        <Avatar className="h-8 w-8 shrink-0 mt-1 ring-2 ring-primary/20">
          <AvatarFallback className="bg-primary/10 text-primary">
            <Sparkles className="w-4 h-4" />
          </AvatarFallback>
        </Avatar>
      )}
      <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`px-4 py-3 rounded-2xl ${
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-card border border-card-border rounded-tl-sm"
          }`}
        >
          <p className="text-sm whitespace-pre-wrap" data-testid="text-message-content">
            {message.content}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
          </span>
          {message.referencedEntries && message.referencedEntries.length > 0 && !isUser && (
            <Badge variant="outline" className="text-xs">
              Referenced {message.referencedEntries.length} memories
            </Badge>
          )}
        </div>
      </div>
      {isUser && (
        <Avatar className="h-8 w-8 shrink-0 mt-1">
          <AvatarFallback className="bg-secondary text-secondary-foreground">
            {userName?.[0]?.toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
