import { useQuery } from "@tanstack/react-query";
import { StatCard } from "@/components/stat-card";
import { EmotionBadge } from "@/components/emotion-badge";
import { JournalEntryCard } from "@/components/journal-entry-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, TrendingUp, Mail, Sparkles, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { DashboardStats, EmotionData, JournalEntry, Reflection } from "@shared/schema";
import { getEmotionColor } from "@/components/emotion-badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: emotionData, isLoading: emotionLoading } = useQuery<EmotionData[]>({
    queryKey: ["/api/dashboard/emotions"],
  });

  const { data: recentEntries, isLoading: entriesLoading } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal/recent"],
  });

  const { data: latestReflection, isLoading: reflectionLoading } = useQuery<Reflection>({
    queryKey: ["/api/reflection/latest"],
  });

  if (statsLoading || emotionLoading || entriesLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Your emotional journey at a glance
          </p>
        </div>
        <Button onClick={() => setLocation("/journal")} data-testid="button-new-entry">
          <Plus className="w-4 h-4 mr-2" />
          New Entry
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Entries"
          value={stats?.totalEntries || 0}
          icon={BookOpen}
          description="Reflections captured"
        />
        <StatCard
          title="Current Streak"
          value={`${stats?.currentStreak || 0} days`}
          icon={TrendingUp}
          description="Keep it up!"
        />
        <StatCard
          title="Dominant Emotion"
          value={
            <div className="flex items-center gap-2">
              {stats?.dominantEmotion && <EmotionBadge emotion={stats.dominantEmotion} size="sm" />}
            </div>
          }
          icon={Sparkles}
        />
        <StatCard
          title="Upcoming Letters"
          value={stats?.upcomingLetters || 0}
          icon={Mail}
          description="Messages to future you"
        />
      </div>

      {/* Emotion Trend Chart */}
      {emotionData && emotionData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Emotion Trends</CardTitle>
            <CardDescription>Your emotional patterns over the past 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={emotionData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                  domain={[1, 5]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--primary))", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* AI Reflection */}
      {latestReflection && !reflectionLoading && (
        <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <CardTitle>Weekly Reflection</CardTitle>
            </div>
            <CardDescription>
              AI-generated insights from your recent entries
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed" data-testid="text-reflection-summary">
              {latestReflection.summary}
            </p>
            {latestReflection.insights && latestReflection.insights.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Key Insights:</p>
                <ul className="space-y-1 list-disc list-inside text-sm text-muted-foreground">
                  {latestReflection.insights.map((insight, i) => (
                    <li key={i}>{insight}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recent Entries */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold font-display">Recent Entries</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/journal")}
            data-testid="button-view-all-entries"
          >
            View All
          </Button>
        </div>
        {recentEntries && recentEntries.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentEntries.slice(0, 6).map((entry) => (
              <JournalEntryCard
                key={entry.id}
                entry={entry}
                onClick={() => setLocation(`/journal/${entry.id}`)}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No entries yet. Start journaling!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
