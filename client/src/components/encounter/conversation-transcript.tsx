import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, User, UserCog } from "lucide-react";
import type { TranscriptEntry } from "@/types/case";

interface ConversationTranscriptProps {
  transcript: TranscriptEntry[];
}

export function ConversationTranscript({ transcript }: ConversationTranscriptProps) {
  return (
    <Card data-testid="conversation-transcript">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="text-secondary" />
          Conversation Transcript
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {transcript.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Conversation will appear here as you interact with the patient.</p>
            </div>
          ) : (
            transcript.map((entry) => (
              <div 
                key={entry.id} 
                className="flex gap-3"
                data-testid={`transcript-entry-${entry.speaker}`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  entry.speaker === 'student' ? 'bg-primary' : 'bg-muted'
                }`}>
                  {entry.speaker === 'student' ? (
                    <UserCog className="text-primary-foreground text-xs" />
                  ) : (
                    <User className="text-muted-foreground text-xs" />
                  )}
                </div>
                <div className={`flex-1 rounded-lg p-3 ${
                  entry.speaker === 'student' ? 'bg-primary/5' : 'bg-muted/10'
                }`}>
                  <p className={`text-xs font-medium mb-1 ${
                    entry.speaker === 'student' ? 'text-primary' : 'text-muted-foreground'
                  }`}>
                    {entry.speaker === 'student' ? 'You' : 'Patient'}
                  </p>
                  <p className="text-sm text-foreground" data-testid="text-transcript-message">
                    {entry.message}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
