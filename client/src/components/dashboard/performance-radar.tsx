import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import type { StudentProgress } from "@/types/evaluation";

interface PerformanceRadarProps {
  progress: StudentProgress;
}

export function PerformanceRadar({ progress }: PerformanceRadarProps) {
  const domains = [
    { name: "History", score: progress.domainScores.historyTaking || 0 },
    { name: "PE", score: progress.domainScores.physicalExam || 0 },
    { name: "Diff Dx", score: progress.domainScores.differentialDx || 0 },
    { name: "DxJ", score: progress.domainScores.diagnosticJustification || 0 },
    { name: "Testing", score: progress.domainScores.testingStrategy || 0 },
    { name: "Mgmt", score: progress.domainScores.management || 0 }
  ];

  return (
    <Card className="lg:col-span-2" data-testid="performance-radar">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="text-primary" />
          Performance by Domain
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative h-80 flex items-center justify-center">
          {/* Simple bar chart representation instead of complex SVG radar */}
          <div className="w-full space-y-4">
            {domains.map((domain) => (
              <div key={domain.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">{domain.name}</span>
                  <span className="text-sm font-semibold text-primary">{domain.score}%</span>
                </div>
                <div className="w-full bg-muted/30 rounded-full h-2">
                  <div 
                    className="score-bar bg-primary h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${domain.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary"></div>
            <span className="text-muted-foreground">Your Performance</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-muted"></div>
            <span className="text-muted-foreground">Class Average (75%)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
