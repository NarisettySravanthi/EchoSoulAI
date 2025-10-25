import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChatMessageBubble } from "@/components/chat-message";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Send, Loader2 } from "lucide-react";
import type { ChatMessage, InsertChatMessage } from "@shared/schema";
import { insertChatMessageSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";

export default function Chat() {
  const [chatMode, setChatMode] = useState<"younger" | "future">("younger");
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: messages, isLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat", chatMode],
  });

  const { data: currentUser } = useQuery<{ username: string; name?: string }>({
    queryKey: ["/api/user"],
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      return await apiRequest("POST", "/api/chat", {
        chatMode,
        content,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat", chatMode] });
      setMessage("");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to send message",
        description: error.message,
      });
    },
  });

  const handleSend = () => {
    if (!message.trim()) return;
    sendMutation.mutate(message);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="h-full flex flex-col p-6">
        <Skeleton className="h-12 w-64 mb-6" />
        <Skeleton className="h-10 w-full mb-6" />
        <div className="flex-1 space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="border-b p-6 space-y-4">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">AI Chat</h1>
          <p className="text-muted-foreground mt-1">
            Converse with your past and future self
          </p>
        </div>

        <Tabs value={chatMode} onValueChange={(v) => setChatMode(v as any)} className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="younger" data-testid="tab-younger-self">
              Younger Self
            </TabsTrigger>
            <TabsTrigger value="future" data-testid="tab-future-self">
              Future Self
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <p className="text-sm">
              {chatMode === "younger"
                ? "Chat with your younger self based on your past journal entries. Reflect on your emotional journey and growth."
                : "Talk to your future self - get motivation, advice, and encouragement for your goals and dreams."}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages && messages.length > 0 ? (
            <>
              {messages.map((msg) => (
                <ChatMessageBubble
                  key={msg.id}
                  message={msg}
                  userName={currentUser?.name || currentUser?.username}
                />
              ))}
              {sendMutation.isPending && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Loader2 className="w-4 h-4 text-primary animate-spin" />
                  </div>
                  <div className="text-sm text-muted-foreground">Thinking...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          ) : (
            <EmptyState
              icon={MessageCircle}
              title={`Start a conversation with your ${chatMode} self`}
              description={
                chatMode === "younger"
                  ? "Ask about your past experiences and see how you've grown"
                  : "Seek guidance and motivation from your future self"
              }
            />
          )}
        </div>
      </div>

      <div className="border-t p-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3">
            <Textarea
              placeholder={`Message your ${chatMode} self...`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              className="resize-none min-h-[60px]"
              disabled={sendMutation.isPending}
              data-testid="input-chat-message"
            />
            <Button
              onClick={handleSend}
              disabled={!message.trim() || sendMutation.isPending}
              size="icon"
              className="shrink-0 h-[60px]"
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}
