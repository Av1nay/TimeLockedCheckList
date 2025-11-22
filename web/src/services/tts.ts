/**
 * Text-to-Speech Service using Web Speech API
 * Integrates with user voice settings for customized TTS
 */

import { VoiceSettings, VoiceType, VoiceSpeed, VoicePitch } from '../types';

class TTSService {
    private synth: SpeechSynthesis | null = null;
    private voices: SpeechSynthesisVoice[] = [];
    private isInitialized = false;

    constructor() {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            this.synth = window.speechSynthesis;
            this.loadVoices();
        }
    }

    /**
     * Load available voices
     */
    private loadVoices(): void {
        if (!this.synth) return;

        const loadVoicesCallback = () => {
            this.voices = this.synth!.getVoices();
            this.isInitialized = true;
        };

        // Chrome loads voices asynchronously
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = loadVoicesCallback;
        }

        // Try loading immediately (works in Firefox)
        loadVoicesCallback();
    }

    /**
     * Check if TTS is supported
     */
    isSupported(): boolean {
        return this.synth !== null;
    }

    /**
     * Get available voices
     */
    getAvailableVoices(): SpeechSynthesisVoice[] {
        return this.voices;
    }

    /**
     * Map voice type to actual voice
     */
    private selectVoice(voiceType: VoiceType, language: string): SpeechSynthesisVoice | null {
        if (this.voices.length === 0) return null;

        // Filter voices by language
        const langVoices = this.voices.filter((voice) => voice.lang.startsWith(language));

        if (langVoices.length === 0) {
            // Fallback to any voice if language not found
            return this.voices[0];
        }

        // Try to match voice type
        switch (voiceType) {
            case 'female':
                return (
                    langVoices.find((v) => v.name.toLowerCase().includes('female')) ||
                    langVoices.find((v) => v.name.toLowerCase().includes('zira')) ||
                    langVoices.find((v) => v.name.toLowerCase().includes('samantha')) ||
                    langVoices[0]
                );

            case 'male':
                return (
                    langVoices.find((v) => v.name.toLowerCase().includes('male')) ||
                    langVoices.find((v) => v.name.toLowerCase().includes('david')) ||
                    langVoices.find((v) => v.name.toLowerCase().includes('mark')) ||
                    langVoices[0]
                );

            case 'robotic':
                return (
                    langVoices.find((v) => v.name.toLowerCase().includes('robot')) ||
                    langVoices[0]
                );

            case 'natural':
            default:
                return (
                    langVoices.find((v) => v.name.toLowerCase().includes('natural')) ||
                    langVoices[0]
                );
        }
    }

    /**
     * Map speed setting to rate value
     */
    private getRate(speed: VoiceSpeed): number {
        switch (speed) {
            case 'slow':
                return 0.7;
            case 'fast':
                return 1.5;
            case 'normal':
            default:
                return 1.0;
        }
    }

    /**
     * Map pitch setting to pitch value
     */
    private getPitch(pitch: VoicePitch): number {
        switch (pitch) {
            case 'low':
                return 0.7;
            case 'high':
                return 1.3;
            case 'normal':
            default:
                return 1.0;
        }
    }

    /**
     * Speak text with given settings
     */
    speak(text: string, settings: VoiceSettings): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.synth) {
                reject(new Error('Speech synthesis not supported'));
                return;
            }

            if (!settings.tts_enabled) {
                resolve();
                return;
            }

            // Cancel any ongoing speech
            this.synth.cancel();

            const utterance = new SpeechSynthesisUtterance(text);

            // Select voice
            const voice = this.selectVoice(settings.voice_type, settings.language);
            if (voice) {
                utterance.voice = voice;
            }

            // Set parameters
            utterance.rate = this.getRate(settings.speed);
            utterance.pitch = this.getPitch(settings.pitch);
            utterance.volume = settings.volume / 100; // Convert 0-100 to 0-1

            // Event handlers
            utterance.onend = () => resolve();
            utterance.onerror = (event) => {
                console.error('Speech synthesis error:', event);
                reject(new Error('Speech synthesis failed'));
            };

            // Speak
            this.synth.speak(utterance);
        });
    }

    /**
     * Stop current speech
     */
    stop(): void {
        if (this.synth) {
            this.synth.cancel();
        }
    }

    /**
     * Check if currently speaking
     */
    isSpeaking(): boolean {
        return this.synth ? this.synth.speaking : false;
    }

    /**
     * Wait for voices to load
     */
    async waitForVoices(timeout: number = 3000): Promise<void> {
        if (this.isInitialized) return;

        const startTime = Date.now();
        while (!this.isInitialized && Date.now() - startTime < timeout) {
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
    }
}

// Export singleton instance
export const ttsService = new TTSService();
export default ttsService;
