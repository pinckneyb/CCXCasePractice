export class VoiceManager {
  private isSupported: boolean;
  private synthesis: SpeechSynthesis | null;

  constructor() {
    this.isSupported = 'speechSynthesis' in window;
    this.synthesis = this.isSupported ? window.speechSynthesis : null;
  }

  speak(text: string, options: { voice?: string; rate?: number; pitch?: number } = {}) {
    if (!this.synthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options.rate || 1;
    utterance.pitch = options.pitch || 1;
    
    if (options.voice) {
      const voices = this.synthesis.getVoices();
      const voice = voices.find(v => v.name === options.voice);
      if (voice) utterance.voice = voice;
    }

    this.synthesis.speak(utterance);
  }

  stop() {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  getVoices() {
    return this.synthesis ? this.synthesis.getVoices() : [];
  }

  get isVoiceSupported() {
    return this.isSupported;
  }
}

export const voiceManager = new VoiceManager();
