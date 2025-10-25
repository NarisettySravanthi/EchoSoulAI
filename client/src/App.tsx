import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import "@/styles/emotions.css";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import Journal from "@/pages/journal";
import Chat from "@/pages/chat";
import Memories from "@/pages/memories";
import Letters from "@/pages/letters";
import Profile from "@/pages/profile";
import type { User, InsertUser } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

function AppContent() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const { data: currentUser, refetch: refetchUser } = useQuery<User>({
    queryKey: ["/api/user"],
    enabled: isAuthenticated,
    retry: false,
  });

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        setIsAuthenticated(false);
        setIsCheckingAuth(false);
        return;
      }

      try {
        const response = await fetch("/api/user", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem("auth_token");
          setIsAuthenticated(false);
        }
      } catch {
        localStorage.removeItem("auth_token");
        setIsAuthenticated(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogin = async (username: string, password: string) => {
    const result = await apiRequest("POST", "/api/auth/login", { username, password });
    if (result.ok && result.token) {
      localStorage.setItem("auth_token", result.token);
      setIsAuthenticated(true);
      await refetchUser();
      setLocation("/");
      toast({
        title: "Welcome back!",
        description: "You've successfully logged in",
      });
    } else {
      throw new Error(result.message || "Login failed");
    }
  };

  const handleSignup = async (data: InsertUser) => {
    const result = await apiRequest("POST", "/api/auth/signup", data);
    if (result.ok && result.token) {
      localStorage.setItem("auth_token", result.token);
      setIsAuthenticated(true);
      await refetchUser();
      setLocation("/");
      toast({
        title: "Welcome to EchoSoul!",
        description: "Your account has been created",
      });
    } else {
      throw new Error(result.message || "Signup failed");
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem("auth_token");
    await apiRequest("POST", "/api/auth/logout", {});
    setIsAuthenticated(false);
    setLocation("/auth");
    toast({
      title: "Logged out",
      description: "See you next time!",
    });
  };

  if (isCheckingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage onLogin={handleLogin} onSignup={handleSignup} />;
  }

  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          currentUser={currentUser}
          onLogout={handleLogout}
        />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-2 p-4 border-b shrink-0">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-y-auto">
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/journal" component={Journal} />
              <Route path="/chat" component={Chat} />
              <Route path="/memories" component={Memories} />
              <Route path="/letters" component={Letters} />
              <Route path="/profile" component={Profile} />
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
