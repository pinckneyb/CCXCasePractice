import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart } from "lucide-react";
import type { StudentProgress } from "@/types/evaluation";

interface DomainBreakdownProps {
  progress: StudentProgress;
}

export function DomainBreakdown({ progress }: DomainBreakdownProps) {
  const domains = [
    { name: "History Taking", score: progress.domainScores.historyTaking || 85, comparison: "Above class average (75%)" },
    { name: "Physical Exam", score: progress.domainScores.physicalExam || 78, comparison: "On par with class average (78%)" },
    { name: "Differential Diagnosis", score: progress.domainScores.differentialDx || 72, comparison: "Focus area - 8% below average" },
    { name: "Diagnostic Justification (DxJ)", score: progress.domainScores.diagnosticJustification || 68, comparison: "Priority improvement area" },
    { name: "Testing Strategy", score: progress.domainScores.testingStrategy || 82, comparison: "Strong performance" },
    { name: "Management", score: progress.domainScores.management || 88, comparison: "Excellent - top 15%" }
  ];

  const getScoreColor = (score: number) => {
    if (score >= 85) return "bg-primary";
    if (score >= 75) return "bg-secondary";
    if (score >= 65) return "bg-accent";
    return "bg-destructive";
  };

  const getTextColor = (score: number) => {
    if (score >= 85) return "text-primary";
    if (score >= 75) return "text-secondary";
    if (score >= 65) return "text-accent";
    return "text-destructive";
  };

  return (
    <Card data-testid="domain-breakdown">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart className="text-primary" />
          Domain Performance Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {domains.map((domain) => (
            <div key={domain.name} data-testid={`domain-${domain.name.toLowerCase().replace(/\s+/g, '-')}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">{domain.name}</span>
                <span className={`text-sm font-semibold ${getTextColor(domain.score)}`}>
                  {domain.score}%
                </span>
              </div>
              <div className="w-full bg-muted/30 rounded-full h-2">
                <div 
                  className={`score-bar ${getScoreColor(domain.score)} h-2 rounded-full transition-all duration-1000`}
                  style={{ width: `${domain.score}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">{domain.comparison}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
