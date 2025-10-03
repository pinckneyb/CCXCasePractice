import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useVoice } from "@/hooks/use-voice";
import { useWebSocket } from "@/hooks/use-websocket";
import { useToast } from "@/hooks/use-toast";
import { Mic, MicOff, Pause, Square, Volume2 } from "lucide-react";

interface VoiceInterfaceProps {
  caseId: string;
  patientName: string;
  patientImage?: string;
  onTranscriptUpdate: (message: { role: 'student' | 'patient'; content: string; timestamp: Date }) => void;
}

interface ConversationMessage {
  role: 'student' | 'patient';
  content: string;
  timestamp: Date;
}

export function VoiceInterface({ caseId, patientName, patientImage, onTranscriptUpdate }: VoiceInterfaceProps) {
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  const [currentPatientResponse, setCurrentPatientResponse] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { isRecording, isPlaying, startRecording, stopRecording, playAudio, transcribeAudio } = useVoice();
  const { isConnected, lastMessage, sendMessage } = useWebSocket("");
  const { toast } = useToast();

  const handleStartRecording = useCallback(async () => {
    if (isRecording) {
      try {
        setIsProcessing(true);
        const audioBlob = await stopRecording();
        const transcription = await transcribeAudio(audioBlob);
        
        const studentMessage: ConversationMessage = {
          role: 'student',
          content: transcription,
          timestamp: new Date()
        };

        setConversationHistory(prev => [...prev, studentMessage]);
        onTranscriptUpdate(studentMessage);

        // Send to WebSocket for patient response
        sendMessage({
          type: 'voice_message',
          caseId,
          message: transcription,
          conversationHistory
        });

      } catch (error) {
        console.error("Recording error:", error);
        toast({
          title: "Recording Failed",
          description: "Could not process your message. Please try again.",
          variant: "destructive"
        });
      } finally {
        setIsProcessing(false);
      }
    } else {
      await startRecording();
    }
  }, [isRecording, stopRecording, transcribeAudio, caseId, conversationHistory, onTranscriptUpdate, sendMessage, toast]);

  // Handle WebSocket messages
  useState(() => {
    if (lastMessage?.type === 'patient_response') {
      const patientMessage: ConversationMessage = {
        role: 'patient',
        content: lastMessage.text,
        timestamp: new Date()
      };

      setConversationHistory(prev => [...prev, patientMessage]);
      onTranscriptUpdate(patientMessage);
      setCurrentPatientResponse(lastMessage.text);

      // Play audio response
      if (lastMessage.audioBuffer) {
        const audioArray = new Uint8Array(lastMessage.audioBuffer);
        playAudio(audioArray.buffer);
      }
    }
  }, [lastMessage, onTranscriptUpdate, playAudio]);

  return (
    <Card className="overflow-hidden">
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-primary" />
            Patient Interview
          </h3>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-muted-foreground">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Patient Avatar Display */}
      <div className="relative aspect-video bg-gradient-to-br from-muted/5 to-muted/10">
        {patientImage ? (
          <img src={patientImage} alt={`${patientName} avatar`} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted/20">
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-semibold text-primary">
                  {patientName.charAt(0)}
                </span>
              </div>
              <p className="text-lg font-semibold text-foreground">{patientName}</p>
            </div>
          </div>
        )}
        
        {/* Live transcription overlay */}
        {currentPatientResponse && (
          <div className="absolute top-4 left-4 right-4 bg-black/70 backdrop-blur-sm rounded-lg p-3">
            <p className="text-white text-sm italic">"{currentPatientResponse}"</p>
          </div>
        )}

        {/* Voice activity indicator */}
        {(isRecording || isPlaying) && (
          <div className="absolute bottom-4 right-4 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="w-1 bg-secondary rounded-full animate-pulse"
                style={{ 
                  height: `${12 + (i * 4)}px`,
                  animationDelay: `${i * 0.1}s` 
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Conversation Controls */}
      <CardContent className="p-4 bg-muted/5 border-t border-border">
        <div className="flex items-center gap-3">
          <Button
            onClick={handleStartRecording}
            disabled={isProcessing || !isConnected}
            className="flex-1"
            variant={isRecording ? "destructive" : "default"}
            data-testid="button-voice-record"
          >
            {isRecording ? (
              <>
                <MicOff className="h-4 w-4 mr-2" />
                Stop Speaking
              </>
            ) : (
              <>
                <Mic className="h-4 w-4 mr-2" />
                Press to Speak
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            size="icon"
            disabled
            data-testid="button-pause-encounter"
          >
            <Pause className="h-4 w-4" />
          </Button>
          
          <Button
            variant="outline" 
            size="icon"
            disabled
            data-testid="button-stop-encounter"
          >
            <Square className="h-4 w-4" />
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground mt-2 text-center">
          {isProcessing ? "Processing your message..." : 
           isRecording ? "Listening... Click again to stop" :
           "Click the microphone button to speak with the patient"}
        </p>
      </CardContent>

      {/* Conversation History */}
      <CardContent className="p-4">
        <h4 className="text-sm font-semibold text-foreground mb-3">Conversation Transcript</h4>
        <div className="space-y-3 max-h-64 overflow-y-auto" data-testid="conversation-transcript">
          {conversationHistory.map((message, index) => (
            <div key={index} className="flex gap-3">
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.role === 'student' ? 'bg-primary' : 'bg-muted'
              }`}>
                <span className={`text-xs font-medium ${
                  message.role === 'student' ? 'text-primary-foreground' : 'text-muted-foreground'
                }`}>
                  {message.role === 'student' ? 'You' : 'P'}
                </span>
              </div>
              <div className={`flex-1 rounded-lg p-3 ${
                message.role === 'student' ? 'bg-primary/5' : 'bg-muted/10'
              }`}>
                <p className={`text-xs font-medium mb-1 ${
                  message.role === 'student' ? 'text-primary' : 'text-muted-foreground'
                }`}>
                  {message.role === 'student' ? 'You' : 'Patient'}
                </p>
                <p className="text-sm text-foreground">{message.content}</p>
              </div>
            </div>
          ))}
          {conversationHistory.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Start the conversation by pressing the microphone button
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
