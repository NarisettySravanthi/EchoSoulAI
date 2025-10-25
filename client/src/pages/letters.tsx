import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LetterCard } from "@/components/letter-card";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Plus } from "lucide-react";
import type { Letter, InsertLetter } from "@shared/schema";
import { insertLetterSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function Letters() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  const { toast } = useToast();

  const { data: letters, isLoading } = useQuery<Letter[]>({
    queryKey: ["/api/letters"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertLetter) => {
      return await apiRequest("POST", "/api/letters", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/letters"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      setIsCreateOpen(false);
      form.reset();
      toast({
        title: "Letter sealed",
        description: "Your letter to future self has been saved",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to save letter",
        description: error.message,
      });
    },
  });

  const form = useForm<InsertLetter>({
    resolver: zodResolver(insertLetterSchema),
    defaultValues: {
      title: "",
      content: "",
      deliveryDate: "",
    },
  });

  const handleSubmit = (data: InsertLetter) => {
    createMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-12 w-48" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">
            Letters to Future Self
          </h1>
          <p className="text-muted-foreground mt-1">
            Write messages to your future self and unlock them later
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-letter">
              <Plus className="w-4 h-4 mr-2" />
              Write Letter
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Write to Your Future Self</DialogTitle>
              <DialogDescription>
                Compose a letter that will be delivered on a specific date
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="What's this letter about?"
                          {...field}
                          data-testid="input-letter-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Dear future me,&#10;&#10;How are you? I hope you're doing well..."
                          className="min-h-[200px] resize-none"
                          {...field}
                          data-testid="input-letter-content"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="deliveryDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delivery Date</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          {...field}
                          min={new Date().toISOString().split("T")[0]}
                          data-testid="input-delivery-date"
                        />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">
                        Choose when this letter should be delivered to you
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2 justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-seal-letter">
                    {createMutation.isPending ? "Sealing..." : "Seal & Save"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {letters && letters.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {letters.map((letter) => (
            <LetterCard key={letter.id} letter={letter} onClick={() => setSelectedLetter(letter)} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Mail}
          title="No letters yet"
          description="Write your first letter to your future self - share your hopes, dreams, or advice"
          actionLabel="Write Letter"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      {/* Letter Detail Modal */}
      <Dialog open={!!selectedLetter} onOpenChange={() => setSelectedLetter(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">{selectedLetter?.title}</DialogTitle>
            <DialogDescription>
              {selectedLetter &&
                new Date(selectedLetter.deliveryDate).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
            </DialogDescription>
          </DialogHeader>
          <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
            <CardContent className="p-6">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {selectedLetter?.content}
              </p>
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>
    </div>
  );
}
