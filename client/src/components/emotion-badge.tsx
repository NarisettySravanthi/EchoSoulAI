import { Badge } from "@/components/ui/badge";
import { Smile, Frown, Heart, CloudRain, Sparkles, Minus } from "lucide-react";
import type { EmotionType } from "@shared/schema";

const emotionConfig: Record<
  EmotionType,
  { label: string; icon: typeof Smile; className: string }
> = {
  joy: {
    label: "Joy",
    icon: Smile,
    className: "emotion-badge bg-[hsl(var(--emotion-joy))] text-[hsl(var(--emotion-joy-text))] border-[hsl(var(--emotion-joy))]",
  },
  sadness: {
    label: "Sadness",
    icon: Frown,
    className: "emotion-badge bg-[hsl(var(--emotion-sadness))] text-[hsl(var(--emotion-sadness-text))] border-[hsl(var(--emotion-sadness))]",
  },
  hope: {
    label: "Hope",
    icon: Sparkles,
    className: "emotion-badge bg-[hsl(var(--emotion-hope))] text-[hsl(var(--emotion-hope-text))] border-[hsl(var(--emotion-hope))]",
  },
  anxiety: {
    label: "Anxiety",
    icon: CloudRain,
    className: "emotion-badge bg-[hsl(var(--emotion-anxiety))] text-[hsl(var(--emotion-anxiety-text))] border-[hsl(var(--emotion-anxiety))]",
  },
  peace: {
    label: "Peace",
    icon: Heart,
    className: "emotion-badge bg-[hsl(var(--emotion-peace))] text-[hsl(var(--emotion-peace-text))] border-[hsl(var(--emotion-peace))]",
  },
  neutral: {
    label: "Neutral",
    icon: Minus,
    className: "emotion-badge bg-muted/80 text-muted-foreground border-muted hover:bg-muted",
  },
};

interface EmotionBadgeProps {
  emotion: EmotionType;
  showIcon?: boolean;
  size?: "sm" | "default";
}

export function EmotionBadge({ emotion, showIcon = true, size = "default" }: EmotionBadgeProps) {
  const config = emotionConfig[emotion];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`${config.className} ${size === "sm" ? "text-xs py-0.5" : ""} font-medium uppercase tracking-wide`}
      data-testid={`badge-emotion-${emotion}`}
    >
      {showIcon && <Icon className={`${size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"} mr-1`} />}
      {config.label}
    </Badge>
  );
}

export function getEmotionColor(emotion: EmotionType): string {
  const colors: Record<EmotionType, string> = {
    joy: "hsl(var(--chart-2))",
    sadness: "hsl(var(--chart-3))",
    hope: "hsl(var(--chart-1))",
    anxiety: "hsl(var(--chart-4))",
    peace: "hsl(var(--chart-5))",
    neutral: "hsl(var(--muted-foreground))",
  };
  return colors[emotion];
}
