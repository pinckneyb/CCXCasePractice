import { useState, useRef, useCallback } from 'react';
import { useWebSocket } from './use-websocket';

interface UseVoiceInteractionOptions {
  caseContext?: any;
  conversationHistory?: any[];
  onResponse?: (response: any) => void;
}

export function useVoiceInteraction(options: UseVoiceInteractionOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const { sendMessage } = useWebSocket({
    onMessage: (data) => {
      if (data.type === 'voice_response') {
        setIsProcessing(false);
        options.onResponse?.(data.payload);
      } else if (data.type === 'error') {
        setIsProcessing(false);
        setError(data.payload.message);
      }
    }
  });

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const arrayBuffer = await audioBlob.arrayBuffer();
        const base64Audio = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

        setIsProcessing(true);
        sendMessage({
          type: 'voice_interaction',
          payload: {
            audio: base64Audio,
            caseContext: options.caseContext,
            conversationHistory: options.conversationHistory || []
          }
        });

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsListening(true);
      setError(null);
    } catch (error) {
      setError('Failed to start audio recording');
    }
  }, [sendMessage, options.caseContext, options.conversationHistory]);

  const stopListening = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsListening(false);
    }
  }, []);

  const playAudioResponse = useCallback((base64Audio: string) => {
    try {
      const audioBytes = atob(base64Audio);
      const audioArray = new Uint8Array(audioBytes.length);
      for (let i = 0; i < audioBytes.length; i++) {
        audioArray[i] = audioBytes.charCodeAt(i);
      }
      
      const audioBlob = new Blob([audioArray], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audio.play().catch(error => {
        console.error('Failed to play audio:', error);
      });
    } catch (error) {
      console.error('Failed to process audio response:', error);
    }
  }, []);

  return {
    isListening,
    isProcessing,
    error,
    startListening,
    stopListening,
    playAudioResponse
  };
}
