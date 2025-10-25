import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Letter } from "@shared/schema";
import { format, isBefore, differenceInDays } from "date-fns";
import { Mail, MailOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface LetterCardProps {
  letter: Letter;
  onClick?: () => void;
}

export function LetterCard({ letter, onClick }: LetterCardProps) {
  const isDelivered = letter.isDelivered === 1 || isBefore(new Date(letter.deliveryDate), new Date());
  const daysUntil = differenceInDays(new Date(letter.deliveryDate), new Date());

  return (
    <Card
      className="hover-elevate active-elevate-2 cursor-pointer transition-all duration-200"
      onClick={onClick}
      data-testid={`card-letter-${letter.id}`}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-semibold line-clamp-1 mb-2">
              {letter.title}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {isDelivered ? "Delivered" : `Delivers in ${daysUntil} days`}
            </p>
          </div>
          {isDelivered ? (
            <MailOpen className="w-6 h-6 text-chart-2 shrink-0" />
          ) : (
            <Mail className="w-6 h-6 text-primary shrink-0" />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {letter.content}
        </p>
        <div className="flex items-center justify-between">
          <Badge variant={isDelivered ? "default" : "secondary"}>
            {format(new Date(letter.deliveryDate), "PPP")}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {format(new Date(letter.createdAt), "PPP")}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
