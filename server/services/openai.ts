import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface PatientResponse {
  text: string;
  emotion: string;
  nonVerbalCues?: string;
}

export interface VoiceMessage {
  role: 'student' | 'patient' | 'system';
  content: string;
  timestamp: Date;
}

export class OpenAIService {
  async generatePatientResponse(
    studentMessage: string,
    patientContext: any,
    conversationHistory: VoiceMessage[]
  ): Promise<PatientResponse> {
    const systemPrompt = `You are a standardized patient for medical education. 
Context: ${JSON.stringify(patientContext)}

You should respond as the patient would, staying in character. Be authentic and natural.
Consider the patient's condition, pain level, emotional state, and medical knowledge level.
Keep responses conversational and realistic for a patient encounter.

Conversation history: ${JSON.stringify(conversationHistory.slice(-5))}`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: studentMessage }
        ],
        max_completion_tokens: 300,
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return {
        text: result.text || "I'm not sure how to respond to that.",
        emotion: result.emotion || "neutral",
        nonVerbalCues: result.nonVerbalCues
      };
    } catch (error) {
      console.error("Error generating patient response:", error);
      return {
        text: "I'm sorry, I'm having trouble responding right now.",
        emotion: "confused"
      };
    }
  }

  async generateSpeech(text: string): Promise<ArrayBuffer> {
    try {
      const mp3 = await openai.audio.speech.create({
        model: "tts-1",
        voice: "nova",
        input: text,
      });

      return await mp3.arrayBuffer();
    } catch (error) {
      console.error("Error generating speech:", error);
      throw new Error("Failed to generate speech");
    }
  }

  async transcribeAudio(audioBuffer: ArrayBuffer): Promise<string> {
    try {
      // Convert ArrayBuffer to File-like object
      const audioFile = new File([audioBuffer], "audio.webm", { type: "audio/webm" });
      
      const transcription = await openai.audio.transcriptions.create({
        file: audioFile as any,
        model: "whisper-1",
      });

      return transcription.text;
    } catch (error) {
      console.error("Error transcribing audio:", error);
      throw new Error("Failed to transcribe audio");
    }
  }
}

export const openaiService = new OpenAIService();
