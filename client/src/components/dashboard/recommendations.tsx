import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, AlertTriangle, TrendingUp, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Recommendations() {
  const recommendations = [
    {
      title: "Diagnostic Justification Practice",
      description: "Your DxJ scores are below target. Focus on articulating key discriminatory features.",
      priority: "Priority",
      cases: "5 recommended cases",
      icon: AlertTriangle,
      priorityColor: "bg-destructive/10 text-destructive"
    },
    {
      title: "Complex Differential Diagnosis",
      description: "Practice cases with multiple potential diagnoses and overlapping symptoms.",
      priority: "Moderate",
      cases: "8 recommended cases", 
      icon: TrendingUp,
      priorityColor: "bg-accent/10 text-accent"
    },
    {
      title: "Communication Skills",
      description: "Work on patient counseling and shared decision-making scenarios.",
      priority: "Enhancement",
      cases: "6 recommended cases",
      icon: UserCheck,
      priorityColor: "bg-secondary/10 text-secondary"
    }
  ];

  return (
    <Card data-testid="recommendations">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="text-accent" />
          Recommended Practice
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-6">
          Based on your performance, we recommend focusing on these areas:
        </p>
        
        <div className="space-y-4 mb-6">
          {recommendations.map((rec, index) => (
            <div 
              key={index} 
              className="bg-muted/10 rounded-lg p-4 border border-border hover-lift cursor-pointer"
              data-testid={`recommendation-${rec.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-opacity-10 flex items-center justify-center">
                  <rec.icon className="text-current" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-foreground mb-1">{rec.title}</h4>
                  <p className="text-xs text-muted-foreground mb-2">{rec.description}</p>
                  <div className="flex items-center gap-2">
                    <Badge className={rec.priorityColor}>{rec.priority}</Badge>
                    <span className="text-xs text-muted-foreground">{rec.cases}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <Button className="w-full" data-testid="button-start-recommended-practice">
          Start Recommended Practice
        </Button>
      </CardContent>
    </Card>
  );
}
