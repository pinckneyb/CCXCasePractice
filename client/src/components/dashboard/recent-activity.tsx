import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RecentActivityProps {
  activities: Array<{
    encounterId: string;
    caseId: string;
    score: number;
    completedAt: string;
  }>;
}

export function RecentActivity({ activities }: RecentActivityProps) {
  const mockActivities = [
    { title: "Chest Pain Case", type: "NSTE-ACS Scenario", score: 82, timeAgo: "2 hours ago" },
    { title: "Abdominal Pain", type: "Appendicitis Case", score: 76, timeAgo: "1 day ago" },
    { title: "Cough & Dyspnea", type: "Pneumonia Scenario", score: 88, timeAgo: "2 days ago" },
    { title: "Headache", type: "Migraine Case", score: 72, timeAgo: "3 days ago" }
  ];

  return (
    <Card data-testid="recent-activity">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="text-secondary" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockActivities.map((activity, index) => (
            <div key={index} className="flex gap-3 pb-4 border-b border-border last:border-0">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckCircle className="text-primary text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{activity.title}</p>
                <p className="text-xs text-muted-foreground">{activity.type}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-medium text-secondary">{activity.score}%</span>
                  <span className="text-xs text-muted-foreground">{activity.timeAgo}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button variant="ghost" className="w-full mt-4 text-sm" data-testid="button-view-all-activity">
          View All Activity
        </Button>
      </CardContent>
    </Card>
  );
}
