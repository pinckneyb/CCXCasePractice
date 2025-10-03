import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, FileText, Users, BarChart3, Play, RotateCcw, Eye } from "lucide-react";
import { type CaseData } from "@/types/case";

interface CaseCardProps {
  case: CaseData;
  status?: 'not_started' | 'in_progress' | 'completed';
  score?: number;
  attempts?: number;
  onStart?: () => void;
  onContinue?: () => void;
  onReview?: () => void;
}

const difficultyColors = {
  low: 'bg-green-500/10 text-green-700 dark:text-green-400',
  medium: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400', 
  high: 'bg-red-500/10 text-red-700 dark:text-red-400'
};

const statusColors = {
  not_started: 'bg-muted text-muted-foreground',
  in_progress: 'bg-orange-500 text-white',
  completed: 'bg-green-500 text-white'
};

export function CaseCard({ case: caseData, status = 'not_started', score, attempts = 0, onStart, onContinue, onReview }: CaseCardProps) {
  const getDifficultyColor = (difficulty: string) => {
    return difficultyColors[difficulty as keyof typeof difficultyColors] || difficultyColors.medium;
  };

  const getStatusColor = (currentStatus: string) => {
    return statusColors[currentStatus as keyof typeof statusColors] || statusColors.not_started;
  };

  const renderActionButton = () => {
    switch (status) {
      case 'in_progress':
        return (
          <Button 
            onClick={onContinue}
            className="text-sm font-medium text-primary hover:text-primary/80"
            variant="ghost"
            data-testid={`button-continue-${caseData.id}`}
          >
            Continue <RotateCcw className="ml-1 h-3 w-3" />
          </Button>
        );
      case 'completed':
        return (
          <Button
            onClick={onReview}
            className="text-sm font-medium text-primary hover:text-primary/80"
            variant="ghost"
            data-testid={`button-review-${caseData.id}`}
          >
            Review <Eye className="ml-1 h-3 w-3" />
          </Button>
        );
      default:
        return (
          <Button
            onClick={onStart}
            className="text-sm font-medium text-primary hover:text-primary/80"
            variant="ghost"
            data-testid={`button-start-${caseData.id}`}
          >
            Start <Play className="ml-1 h-3 w-3" />
          </Button>
        );
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return score ? `Completed - ${score}%` : 'Completed';
      default:
        return 'Not Started';
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200" data-testid={`card-case-${caseData.id}`}>
      <div className="bg-gradient-to-r from-primary to-primary/80 p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-primary-foreground mb-1" data-testid={`text-case-title-${caseData.id}`}>
              {caseData.title}
            </h3>
            <p className="text-sm text-primary-foreground/90" data-testid={`text-case-complaint-${caseData.id}`}>
              Chief Complaint: {caseData.chiefComplaint}
            </p>
          </div>
          <Badge className="bg-primary-foreground/20 text-primary-foreground" data-testid={`badge-year-${caseData.id}`}>
            {caseData.yearLevel}
          </Badge>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          {caseData.clerkship && (
            <Badge variant="secondary" data-testid={`badge-clerkship-${caseData.id}`}>
              {caseData.clerkship.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Badge>
          )}
          <Badge className={getDifficultyColor(caseData.difficulty)} data-testid={`badge-difficulty-${caseData.id}`}>
            {caseData.difficulty.charAt(0).toUpperCase() + caseData.difficulty.slice(1)}
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground mb-4" data-testid={`text-case-description-${caseData.id}`}>
          {caseData.patientData.presentation}
        </p>

        <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-foreground" data-testid={`text-encounter-duration-${caseData.id}`}>
              {caseData.encounterDuration} min encounter
            </span>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-foreground" data-testid={`text-documentation-duration-${caseData.id}`}>
              {caseData.documentationDuration} min note
            </span>
          </div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
            <span className="text-foreground" data-testid={`text-difficulty-${caseData.id}`}>
              Difficulty: {caseData.difficulty}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-foreground" data-testid={`text-attempts-${caseData.id}`}>
              {attempts} attempts
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getStatusColor(status).split(' ')[0]}`} />
            <span className={`text-xs font-medium ${getStatusColor(status).split(' ').slice(1).join(' ')}`} data-testid={`text-status-${caseData.id}`}>
              {getStatusText()}
            </span>
          </div>
          {renderActionButton()}
        </div>
      </CardContent>
    </Card>
  );
}
