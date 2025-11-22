/**
 * Web Speech API wrapper for Text-to-Speech
 * Uses browser's native speechSynthesis API
 */

class TTSEngine {
  constructor() {
    this.synth = window.speechSynthesis;
    this.currentUtterance = null;
    this.isSupported = !!this.synth;
  }

  /**
   * Speak text with custom settings
   */
  speak(text, options = {}) {
    if (!this.isSupported) {
      console.error('Speech Synthesis not supported');
      return false;
    }

    // Cancel any ongoing speech
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    // Apply settings
    utterance.rate = this.getRate(options.speed || 'normal');
    utterance.pitch = this.getPitch(options.pitch || 'normal');
    utterance.volume = (options.volume || 80) / 100;
    utterance.lang = options.language || 'en-US';

    // Set voice if available
    if (options.voiceType) {
      const voices = this.synth.getVoices();
      const selectedVoice = this.selectVoice(voices, options.voiceType);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    // Callbacks
    utterance.onstart = options.onStart;
    utterance.onend = options.onEnd;
    utterance.onerror = options.onError;

    this.currentUtterance = utterance;
    this.synth.speak(utterance);

    return true;
  }

  /**
   * Stop current speech
   */
  stop() {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  /**
   * Pause current speech
   */
  pause() {
    if (this.synth) {
      this.synth.pause();
    }
  }

  /**
   * Resume paused speech
   */
  resume() {
    if (this.synth) {
      this.synth.resume();
    }
  }

  /**
   * Get available voices
   */
  getAvailableVoices() {
    const voices = this.synth.getVoices();
    return voices.map((voice) => ({
      id: voice.name,
      label: voice.name,
      lang: voice.lang,
    }));
  }

  /**
   * Select voice by type
   */
  selectVoice(voices, voiceType) {
    const typeMap = {
      male: 'male',
      female: 'female',
      robotic: 'Google UK English Male', // Fallback
      natural: 'Google US English',
    };

    const target = typeMap[voiceType];
    return voices.find((v) => v.name.includes(target)) || voices[0];
  }

  /**
   * Convert speed string to rate value
   */
  getRate(speed) {
    const speedMap = {
      slow: 0.7,
      normal: 1.0,
      fast: 1.5,
    };
    return speedMap[speed] || 1.0;
  }

  /**
   * Convert pitch string to pitch value
   */
  getPitch(pitch) {
    const pitchMap = {
      low: 0.7,
      normal: 1.0,
      high: 1.3,
    };
    return pitchMap[pitch] || 1.0;
  }

  /**
   * Test audio with all current settings
   */
  async testAudio(text, settings) {
    return new Promise((resolve, reject) => {
      this.speak(text, {
        ...settings,
        onEnd: () => resolve(),
        onError: (error) => reject(error),
      });
    });
  }
}

export default new TTSEngine();
