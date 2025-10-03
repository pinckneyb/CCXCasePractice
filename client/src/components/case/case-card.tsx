import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, FileText, Signal, Users, Play, ArrowRight } from "lucide-react";
import type { Case } from "@/types/case";

interface CaseCardProps {
  case_: Case;
  onStart?: () => void;
  onContinue?: () => void;
  onReview?: () => void;
  status?: 'not_started' | 'in_progress' | 'completed';
  score?: number;
}

export function CaseCard({ case_, onStart, onContinue, onReview, status = 'not_started', score }: CaseCardProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'low': return 'bg-secondary/10 text-secondary';
      case 'medium': return 'bg-accent/10 text-accent';
      case 'high': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted/10 text-muted-foreground';
    }
  };

  const getClerkshipColor = (clerkship?: string) => {
    switch (clerkship) {
      case 'Internal Medicine': return 'bg-secondary/10 text-secondary';
      case 'Surgery': return 'bg-destructive/10 text-destructive';
      case 'Pediatrics': return 'bg-secondary/10 text-secondary';
      case 'Psychiatry': return 'bg-primary/10 text-primary';
      default: return 'bg-primary/10 text-primary';
    }
  };

  const getStatusDisplay = () => {
    switch (status) {
      case 'completed':
        return {
          dot: 'bg-secondary',
          text: `Completed - ${score}%`,
          textColor: 'text-secondary',
          action: 'Review',
          icon: ArrowRight,
          onClick: onReview
        };
      case 'in_progress':
        return {
          dot: 'bg-accent animate-pulse',
          text: 'In Progress - 40%',
          textColor: 'text-accent',
          action: 'Continue',
          icon: ArrowRight,
          onClick: onContinue
        };
      default:
        return {
          dot: 'bg-muted animate-pulse',
          text: 'Not Started',
          textColor: 'text-muted-foreground',
          action: 'Start',
          icon: Play,
          onClick: onStart
        };
    }
  };

  const statusDisplay = getStatusDisplay();

  return (
    <Card 
      className="overflow-hidden hover-lift cursor-pointer border border-border"
      data-testid={`case-card-${case_.id}`}
    >
      <div className={`bg-gradient-to-r p-4 ${
        case_.difficulty === 'high' ? 'from-destructive to-destructive/80' :
        case_.difficulty === 'medium' ? 'from-accent to-accent/80' :
        'from-primary to-primary/80'
      }`}>
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white mb-1" data-testid="text-case-title">
              {case_.title}
            </h3>
            <p className="text-sm text-white/90" data-testid="text-case-complaint">
              Chief Complaint: {case_.complaint}
            </p>
          </div>
          <Badge className="bg-white/20 text-white" data-testid="text-case-year">
            {case_.yearLevel}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          {case_.clerkship && (
            <Badge className={getClerkshipColor(case_.clerkship)} data-testid="text-case-clerkship">
              {case_.clerkship}
            </Badge>
          )}
          <Badge className={getDifficultyColor(case_.difficulty)} data-testid="text-case-difficulty">
            {case_.difficulty.charAt(0).toUpperCase() + case_.difficulty.slice(1)}
          </Badge>
        </div>
        
        <p className="text-sm text-muted-foreground mb-4" data-testid="text-case-description">
          {case_.description}
        </p>
        
        <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
          <div className="flex items-center gap-2">
            <Clock className="text-muted-foreground h-3 w-3" />
            <span className="text-foreground">{case_.encounterTimeMinutes} min encounter</span>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="text-muted-foreground h-3 w-3" />
            <span className="text-foreground">{case_.documentationTimeMinutes} min note</span>
          </div>
          <div className="flex items-center gap-2">
            <Signal className="text-muted-foreground h-3 w-3" />
            <span className="text-foreground">Difficulty: {case_.difficulty}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="text-muted-foreground h-3 w-3" />
            <span className="text-foreground">523 attempts</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${statusDisplay.dot}`}></div>
            <span className={`text-xs font-medium ${statusDisplay.textColor}`} data-testid="text-case-status">
              {statusDisplay.text}
            </span>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={statusDisplay.onClick}
            data-testid={`button-case-${statusDisplay.action.toLowerCase()}`}
          >
            {statusDisplay.action} <statusDisplay.icon className="ml-1 h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
