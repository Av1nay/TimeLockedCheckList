/**
 * Expo Speech API wrapper for Text-to-Speech
 */
import * as Speech from "expo-speech";

class MobileTTSEngine {
  constructor() {
    this.isSupported = true;
    this.isSpeaking = false;
    this.availableVoices = [];
    this.loadVoices();
  }

  async loadVoices() {
    try {
      this.availableVoices = await Speech.getAvailableVoicesAsync();
    } catch (error) {
      console.error("Failed to load voices:", error);
    }
  }

  /**
   * Speak text with custom settings
   */
  async speak(text, options = {}) {
    try {
      await Speech.stop();

      const rate = this.getRate(options.speed || "normal");
      const pitch = this.getPitch(options.pitch || "normal");
      const volume = (options.volume || 80) / 100;
      const language = options.language || "en-US";

      this.isSpeaking = true;

      await Speech.speak(text, {
        language,
        rate,
        pitch,
        volume,
        onStart: options.onStart,
        onDone: options.onEnd,
        onError: options.onError,
      });

      this.isSpeaking = false;
      if (options.onEnd) options.onEnd();
    } catch (error) {
      this.isSpeaking = false;
      console.error("Speech error:", error);
      if (options.onError) options.onError(error);
    }
  }

  /**
   * Stop current speech
   */
  async stop() {
    try {
      await Speech.stop();
      this.isSpeaking = false;
    } catch (error) {
      console.error("Error stopping speech:", error);
    }
  }

  /**
   * Convert speed string to rate value
   */
  getRate(speed) {
    const speedMap = {
      slow: 0.5,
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
      low: 0.8,
      normal: 1.0,
      high: 1.2,
    };
    return pitchMap[pitch] || 1.0;
  }

  /**
   * Get available voices
   */
  getVoices() {
    return this.availableVoices.map((voice) => ({
      id: voice.identifier,
      label: voice.name,
      lang: voice.language,
    }));
  }
}

export default new MobileTTSEngine();
