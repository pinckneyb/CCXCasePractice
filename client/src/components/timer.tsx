import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square } from "lucide-react";

interface TimerProps {
  phase: 'encounter' | 'documentation' | 'completed';
  encounterDuration: number; // minutes
  documentationDuration: number; // minutes
  onPhaseComplete?: (phase: 'encounter' | 'documentation') => void;
  onTimeUpdate?: (phase: string, seconds: number) => void;
}

export function Timer({ 
  phase, 
  encounterDuration, 
  documentationDuration, 
  onPhaseComplete,
  onTimeUpdate 
}: TimerProps) {
  const [encounterTime, setEncounterTime] = useState(0);
  const [documentationTime, setDocumentationTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const maxEncounterSeconds = encounterDuration * 60;
  const maxDocumentationSeconds = documentationDuration * 60;

  useEffect(() => {
    if (phase === 'completed' || isPaused) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      if (phase === 'encounter') {
        setEncounterTime(prev => {
          const newTime = prev + 1;
          onTimeUpdate?.('encounter', newTime);
          
          if (newTime >= maxEncounterSeconds) {
            onPhaseComplete?.('encounter');
          }
          
          return newTime;
        });
      } else if (phase === 'documentation') {
        setDocumentationTime(prev => {
          const newTime = prev + 1;
          onTimeUpdate?.('documentation', newTime);
          
          if (newTime >= maxDocumentationSeconds) {
            onPhaseComplete?.('documentation');
          }
          
          return newTime;
        });
      }
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [phase, isPaused, maxEncounterSeconds, maxDocumentationSeconds, onPhaseComplete, onTimeUpdate]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = (currentSeconds: number, maxSeconds: number) => {
    const percentage = currentSeconds / maxSeconds;
    if (percentage >= 0.9) return 'text-red-500';
    if (percentage >= 0.75) return 'text-orange-500';
    return 'text-primary';
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  const resetTimer = () => {
    if (phase === 'encounter') {
      setEncounterTime(0);
    } else if (phase === 'documentation') {
      setDocumentationTime(0);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Case Timer</h3>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={togglePause}
              disabled={phase === 'completed'}
              data-testid="button-timer-pause"
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={resetTimer}
              disabled={phase === 'completed'}
              data-testid="button-timer-reset"
            >
              <Square className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Encounter Timer</p>
            <p 
              className={`text-3xl font-mono font-bold ${getTimeColor(encounterTime, maxEncounterSeconds)}`}
              data-testid="text-encounter-timer"
            >
              {formatTime(encounterTime)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              / {formatTime(maxEncounterSeconds)}
            </p>
            <div className="w-full bg-muted/30 rounded-full h-2 mt-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min((encounterTime / maxEncounterSeconds) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Documentation Timer</p>
            <p 
              className={`text-3xl font-mono font-bold ${phase === 'documentation' ? getTimeColor(documentationTime, maxDocumentationSeconds) : 'text-muted'}`}
              data-testid="text-documentation-timer"
            >
              {phase === 'encounter' ? '--:--' : formatTime(documentationTime)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              / {formatTime(maxDocumentationSeconds)}
            </p>
            <div className="w-full bg-muted/30 rounded-full h-2 mt-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  phase === 'documentation' ? 'bg-primary' : 'bg-muted'
                }`}
                style={{ 
                  width: phase === 'documentation' 
                    ? `${Math.min((documentationTime / maxDocumentationSeconds) * 100, 100)}%`
                    : '0%'
                }}
              />
            </div>
          </div>
        </div>

        {/* Phase Indicator */}
        <div className="mt-6 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              phase === 'encounter' ? 'bg-primary text-primary-foreground' : 
              encounterTime > 0 ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
            }`}>
              1
            </div>
            <span className={`text-sm font-medium ${
              phase === 'encounter' ? 'text-primary' : 'text-muted-foreground'
            }`}>
              Patient Encounter
            </span>
          </div>

          <div className="flex-1 h-1 bg-muted/30 rounded-full">
            <div 
              className="h-1 bg-primary rounded-full transition-all duration-300"
              style={{ width: encounterTime > 0 ? '100%' : '0%' }}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              phase === 'documentation' ? 'bg-primary text-primary-foreground' : 
              documentationTime > 0 ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
            }`}>
              2
            </div>
            <span className={`text-sm font-medium ${
              phase === 'documentation' ? 'text-primary' : 'text-muted-foreground'
            }`}>
              Documentation
            </span>
          </div>

          <div className="flex-1 h-1 bg-muted/30 rounded-full">
            <div 
              className="h-1 bg-primary rounded-full transition-all duration-300"
              style={{ width: documentationTime > 0 ? '100%' : '0%' }}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              phase === 'completed' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>
              3
            </div>
            <span className={`text-sm font-medium ${
              phase === 'completed' ? 'text-primary' : 'text-muted-foreground'
            }`}>
              Evaluation
            </span>
          </div>
        </div>

        {isPaused && (
          <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
            <p className="text-sm text-orange-700 dark:text-orange-300 text-center font-medium">
              Timer Paused
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
