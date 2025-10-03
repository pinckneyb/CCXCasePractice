import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PerformanceRadar } from "@/components/performance-radar";
import { 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Lightbulb, 
  RotateCcw, 
  ArrowRight, 
  Download,
  Trophy,
  Book,
  Video,
  FileText,
  Target
} from "lucide-react";
import { type EvaluationData } from "@/types/evaluation";

interface CompletedEncounter {
  id: string;
  caseTitle: string;
  encounterTime: number; // seconds
  documentationTime: number; // seconds
  totalTime: number; // seconds
}

export default function Results() {
  const { id } = useParams();

  const { data: evaluation, isLoading } = useQuery<EvaluationData>({
    queryKey: ['/api/encounters', id, 'evaluation'],
  });

  const mockEncounter: CompletedEncounter = {
    id: id!,
    caseTitle: "Chest Pain - NSTE-ACS Scenario",
    encounterTime: 1114, // 18:34
    documentationTime: 2535, // 42:15  
    totalTime: 3649 // 60:49
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDomainIcon = (domain: string) => {
    const icons: Record<string, any> = {
      historyTaking: FileText,
      physicalExam: Target,
      differentialDx: TrendingUp,
      diagnosticJustification: Book,
      testingStrategy: CheckCircle,
      management: Trophy,
      communication: CheckCircle,
      timeManagement: Clock,
      professionalism: CheckCircle,
      documentation: FileText
    };
    return icons[domain] || CheckCircle;
  };

  const getDomainColor = (score: number) => {
    if (score >= 85) return 'text-green-500';
    if (score >= 75) return 'text-blue-500';
    if (score >= 65) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getDomainBackground = (score: number) => {
    if (score >= 85) return 'bg-green-500';
    if (score >= 75) return 'bg-blue-500';
    if (score >= 65) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'low': return 'bg-green-500/10 text-green-600 border-green-500/20';
      default: return 'bg-muted/10 text-muted-foreground border-border';
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-48 bg-muted rounded-lg" />
        <div className="h-96 bg-muted rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-muted rounded-lg" />
          <div className="h-96 bg-muted rounded-lg" />
        </div>
      </div>
    );
  }

  if (!evaluation) {
    return (
      <div className="text-center py-8">
        <AlertTriangle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-2">Evaluation Not Found</h2>
        <p className="text-muted-foreground">The evaluation results could not be loaded.</p>
      </div>
    );
  }

  const criticalActionsCompleted = evaluation.criticalActionsCompleted || [];
  const criticalActionsMissed = (evaluation as any).criticalActionsMissed || [];
  const totalCriticalActions = criticalActionsCompleted.length + criticalActionsMissed.length;

  return (
    <div className="space-y-8">
      {/* Overall Performance Summary */}
      <div className="bg-gradient-to-r from-primary to-blue-600 rounded-lg shadow-md p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">Case Evaluation Complete</h2>
            <p className="text-white/90 mb-4" data-testid="text-case-title">
              {mockEncounter.caseTitle}
            </p>
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-white/80 mb-1">Encounter Time</p>
                <p className="text-2xl font-semibold" data-testid="text-encounter-time">
                  {formatTime(mockEncounter.encounterTime)}
                </p>
              </div>
              <div>
                <p className="text-sm text-white/80 mb-1">Documentation Time</p>
                <p className="text-2xl font-semibold" data-testid="text-documentation-time">
                  {formatTime(mockEncounter.documentationTime)}
                </p>
              </div>
              <div>
                <p className="text-sm text-white/80 mb-1">Total Time</p>
                <p className="text-2xl font-semibold" data-testid="text-total-time">
                  {formatTime(mockEncounter.totalTime)}
                </p>
              </div>
            </div>
          </div>
          <div className="text-center">
            <div className="relative inline-block">
              <svg width="180" height="180" viewBox="0 0 180 180" className="transform -rotate-90">
                <circle 
                  cx="90" 
                  cy="90" 
                  r="70" 
                  fill="none" 
                  stroke="rgba(255,255,255,0.2)" 
                  strokeWidth="12"
                />
                <circle 
                  cx="90" 
                  cy="90" 
                  r="70" 
                  fill="none" 
                  stroke="white" 
                  strokeWidth="12"
                  strokeDasharray={`${2 * Math.PI * 70}`}
                  strokeDashoffset={`${2 * Math.PI * 70 * (1 - evaluation.overallScore / 100)}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <p className="text-5xl font-bold" data-testid="text-overall-score">
                  {evaluation.overallScore}
                </p>
                <p className="text-lg">/ 100</p>
              </div>
            </div>
            <p className="text-sm text-white/90 mt-2">Overall Score</p>
          </div>
        </div>
      </div>

      {/* Domain Scores Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Performance by Domain
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Object.entries(evaluation.domainScores).map(([domain, domainData]) => {
              const Icon = getDomainIcon(domain);
              const readableDomain = domain
                .replace(/([A-Z])/g, ' $1')
                .replace(/^./, str => str.toUpperCase())
                .replace('Dx', 'Diagnosis')
                .trim();

              return (
                <div key={domain}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center`}>
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-foreground" data-testid={`domain-name-${domain}`}>
                          {readableDomain}
                        </h4>
                        <p className="text-xs text-muted-foreground">Weight: 12%</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${getDomainColor(domainData.score)}`} data-testid={`domain-score-${domain}`}>
                        {domainData.score}<span className="text-base">/100</span>
                      </p>
                      <p className="text-xs text-green-500">+5 vs avg</p>
                    </div>
                  </div>
                  <Progress 
                    value={domainData.score} 
                    className="h-3"
                  />
                  <div className="mt-2 flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground" data-testid={`domain-feedback-${domain}`}>
                      {domainData.feedback}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Critical Actions & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Critical Actions Checklist */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Critical Actions Checklist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {criticalActionsCompleted.map((action, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground" data-testid={`critical-action-completed-${index}`}>
                      {action}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Successfully completed</p>
                  </div>
                </div>
              ))}

              {criticalActionsMissed.map((action, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
                  <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground" data-testid={`critical-action-missed-${index}`}>
                      {action}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Action not completed</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-muted/10 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">Critical Actions Score</span>
                <span className="text-lg font-bold text-primary">
                  {criticalActionsCompleted.length}/{totalCriticalActions}
                </span>
              </div>
              <Progress 
                value={(criticalActionsCompleted.length / totalCriticalActions) * 100}
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        {/* Improvement Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              Key Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {evaluation.feedback.recommendations.map((rec, index) => (
                <div 
                  key={index}
                  className={`border rounded-lg p-4 ${getPriorityColor(rec.priority)}`}
                  data-testid={`recommendation-${index}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg ${
                      rec.priority === 'high' ? 'bg-red-500/10' :
                      rec.priority === 'medium' ? 'bg-yellow-500/10' : 'bg-green-500/10'
                    } flex items-center justify-center`}>
                      <AlertTriangle className={`h-4 w-4 ${
                        rec.priority === 'high' ? 'text-red-500' :
                        rec.priority === 'medium' ? 'text-yellow-500' : 'text-green-500'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={`text-xs ${
                          rec.priority === 'high' ? 'bg-red-500/10 text-red-600' :
                          rec.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-600' : 
                          'bg-green-500/10 text-green-600'
                        }`}>
                          {rec.priority.charAt(0).toUpperCase() + rec.priority.slice(1)} Priority
                        </Badge>
                        <h4 className="text-sm font-semibold text-foreground">
                          {rec.domain.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </h4>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {rec.description}
                      </p>
                      {rec.actionItems.length > 0 && (
                        <ul className="text-xs space-y-1">
                          {rec.actionItems.map((item, itemIndex) => (
                            <li key={itemIndex} className="flex items-start gap-2">
                              <span className="text-muted-foreground">•</span>
                              <span className="text-muted-foreground">{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <h4 className="text-sm font-semibold text-primary mb-2 flex items-center gap-2">
                <Book className="h-4 w-4" />
                Learning Resources
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Book className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Review NSTE-ACS guidelines and diagnostic criteria</span>
                </li>
                <li className="flex items-start gap-2">
                  <Video className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Watch: "Diagnostic Justification in Clinical Reasoning"</span>
                </li>
                <li className="flex items-start gap-2">
                  <FileText className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Practice: 5 similar chest pain cases with DxJ focus</span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Radar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Performance Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <PerformanceRadar 
              scores={Object.fromEntries(
                Object.entries(evaluation.domainScores).map(([domain, data]) => [domain, data.score])
              )}
              classAverage={{
                historyTaking: 75,
                physicalExam: 78, 
                differentialDx: 76,
                diagnosticJustification: 76,
                testingStrategy: 74,
                management: 85,
                communication: 80,
                timeManagement: 75,
                professionalism: 90,
                documentation: 79
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button className="flex-1" data-testid="button-retry-case">
          <RotateCcw className="h-4 w-4 mr-2" />
          Retry This Case
        </Button>
        <Button className="flex-1" variant="secondary" data-testid="button-next-case">
          <ArrowRight className="h-4 w-4 mr-2" />
          Next Recommended Case
        </Button>
        <Button variant="outline" data-testid="button-export-report">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>
    </div>
  );
}
