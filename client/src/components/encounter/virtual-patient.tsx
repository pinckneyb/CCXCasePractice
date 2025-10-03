import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, Mic, MicOff, Pause, Square, Info } from "lucide-react";
import { useVoiceInteraction } from "@/hooks/use-voice-interaction";
import type { Case, TranscriptEntry } from "@/types/case";

interface VirtualPatientProps {
  case_: Case;
  transcript: TranscriptEntry[];
  onTranscriptUpdate: (entry: TranscriptEntry) => void;
}

export function VirtualPatient({ case_, transcript, onTranscriptUpdate }: VirtualPatientProps) {
  const { isListening, isProcessing, error, startListening, stopListening, playAudioResponse } = 
    useVoiceInteraction({
      caseContext: case_,
      conversationHistory: transcript,
      onResponse: (response) => {
        // Add patient response to transcript
        const patientEntry: TranscriptEntry = {
          id: `entry-${Date.now()}`,
          speaker: 'patient',
          message: response.patientResponse,
          timestamp: new Date()
        };
        onTranscriptUpdate(patientEntry);

        // Play audio response if available
        if (response.audioResponse) {
          playAudioResponse(response.audioResponse);
        }
      }
    });

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const lastPatientResponse = transcript
    .filter(entry => entry.speaker === 'patient')
    .slice(-1)[0]?.message || 
    "Hello, I'm here to see you about my symptoms. How can I help you understand what's going on?";

  return (
    <Card className="border border-border overflow-hidden" data-testid="virtual-patient">
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Video className="text-primary" />
            Patient Interview
          </h3>
          <div className="flex items-center gap-2">
            <Badge variant={isListening ? "destructive" : "secondary"}>
              {isListening ? "Recording" : "Idle"}
            </Badge>
          </div>
        </div>
      </div>
      
      <div className="relative aspect-video bg-gradient-to-br from-muted/5 to-muted/10">
        <img 
          src="https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=675" 
          alt="Virtual patient avatar in clinical encounter" 
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-semibold text-lg">
                {case_.patientProfile.name.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-white font-semibold" data-testid="text-patient-name">
                {case_.patientProfile.name}
              </p>
              <p className="text-white/80 text-sm" data-testid="text-patient-demographics">
                {case_.patientProfile.age} y/o {case_.patientProfile.gender}
              </p>
            </div>
          </div>
        </div>
        
        {/* Live transcription overlay */}
        <div className="absolute top-4 left-4 right-4 bg-black/70 backdrop-blur-sm rounded-lg p-3">
          <p className="text-white text-sm italic" data-testid="text-patient-response">
            "{lastPatientResponse}"
          </p>
        </div>

        {/* Voice wave indicator */}
        {isListening && (
          <div className="absolute bottom-20 right-4 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map(i => (
              <div 
                key={i}
                className={`w-1 bg-secondary rounded-full animate-pulse`}
                style={{ 
                  height: `${Math.random() * 20 + 16}px`,
                  animationDelay: `${i * 0.1}s`
                }}
              />
            ))}
          </div>
        )}

        {/* Error overlay */}
        {error && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-destructive text-destructive-foreground p-4 rounded-lg max-w-sm mx-4">
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Conversation Controls */}
      <div className="p-4 bg-muted/5 border-t border-border">
        <div className="flex items-center gap-3">
          <Button
            className="flex-1"
            onClick={handleVoiceToggle}
            disabled={isProcessing}
            data-testid="button-voice-toggle"
          >
            {isListening ? (
              <>
                <MicOff className="mr-2 h-4 w-4" />
                Stop Speaking
              </>
            ) : (
              <>
                <Mic className="mr-2 h-4 w-4" />
                {isProcessing ? "Processing..." : "Press to Speak"}
              </>
            )}
          </Button>
          <Button variant="outline" size="icon" data-testid="button-pause-encounter">
            <Pause className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" data-testid="button-end-encounter">
            <Square className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center flex items-center justify-center gap-1">
          <Info className="h-3 w-3" />
          Click the microphone button or press SPACE to speak with the patient
        </p>
      </div>
    </Card>
  );
}
