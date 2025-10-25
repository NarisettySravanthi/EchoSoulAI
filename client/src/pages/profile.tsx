import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User as UserIcon, Calendar, Heart, TrendingUp } from "lucide-react";
import type { User, DashboardStats } from "@shared/schema";
import { EmotionBadge } from "@/components/emotion-badge";

export default function Profile() {
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (userLoading || statsLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-12 w-48" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold font-display tracking-tight">Profile</h1>
        <p className="text-muted-foreground mt-1">Your emotional journey overview</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-6">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                {user?.name?.[0]?.toUpperCase() || user?.username[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle className="text-2xl" data-testid="text-profile-name">
                {user?.name || user?.username}
              </CardTitle>
              <CardDescription className="text-base mt-1">
                @{user?.username}
              </CardDescription>
              {user?.age && (
                <Badge variant="secondary" className="mt-2">
                  {user.age} years old
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        {user?.interests && (
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Interests</p>
              <p className="text-sm">{user.interests}</p>
            </div>
          </CardContent>
        )}
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <CardTitle>Journey Stats</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Entries</span>
              <span className="text-2xl font-bold">{stats?.totalEntries || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Current Streak</span>
              <span className="text-2xl font-bold">{stats?.currentStreak || 0} days</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Upcoming Letters</span>
              <span className="text-2xl font-bold">{stats?.upcomingLetters || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              <CardTitle>Emotional Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Dominant Emotion</p>
              {stats?.dominantEmotion && <EmotionBadge emotion={stats.dominantEmotion} />}
            </div>
            <p className="text-sm leading-relaxed">
              You've been on a beautiful journey of self-discovery. Keep reflecting, growing, and
              connecting with your inner self through EchoSoul.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <CardTitle>Account Information</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-sm text-muted-foreground">Member Since</span>
            <span className="text-sm font-medium">
              {user?.createdAt &&
                new Date(user.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-muted-foreground">User ID</span>
            <span className="text-sm font-mono">{user?.id.slice(0, 8)}...</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
