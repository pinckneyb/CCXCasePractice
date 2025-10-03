import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Star, Clock, Trophy } from "lucide-react";
import type { StudentProgress } from "@/types/evaluation";

interface StatsGridProps {
  progress: StudentProgress;
}

export function StatsGrid({ progress }: StatsGridProps) {
  const stats = [
    {
      title: "Cases Completed",
      value: progress.casesCompleted,
      change: "+3 this week",
      icon: CheckCircle,
      color: "text-primary"
    },
    {
      title: "Average Score",
      value: `${progress.averageScore}%`,
      change: "+2.3% improvement",
      icon: Star,
      color: "text-accent"
    },
    {
      title: "Practice Hours",
      value: progress.practiceHours.toFixed(1),
      change: "Last 30 days",
      icon: Clock,
      color: "text-secondary"
    },
    {
      title: "SCCX Ready",
      value: `${Math.min(100, progress.averageScore + 5)}%`,
      change: "On track",
      icon: Trophy,
      color: "text-accent"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat) => (
        <Card key={stat.title} className="hover-lift" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">{stat.title}</span>
              <stat.icon className={`text-xl ${stat.color}`} />
            </div>
            <p className="text-3xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-secondary">{stat.change}</span>
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
