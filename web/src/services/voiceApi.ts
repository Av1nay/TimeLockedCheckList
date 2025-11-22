/**
 * Voice Settings API service
 */

import apiClient, { getErrorMessage } from './api';
import { VoiceSettings, VoiceSettingsUpdate, VoiceOption } from '../types';

export const voiceApi = {
    /**
     * Get user's voice settings
     */
    async getVoiceSettings(): Promise<VoiceSettings> {
        try {
            const response = await apiClient.get<VoiceSettings>('/settings/audio');
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Update voice settings
     */
    async updateVoiceSettings(settings: VoiceSettingsUpdate): Promise<VoiceSettings> {
        try {
            const response = await apiClient.put<VoiceSettings>('/settings/audio', settings);
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Get available voices
     */
    async getAvailableVoices(): Promise<VoiceOption[]> {
        try {
            const response = await apiClient.get<{ voices: VoiceOption[] }>('/settings/audio/voices');
            return response.data.voices;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Test voice settings
     */
    async testVoice(text: string, settings?: Partial<VoiceSettings>): Promise<void> {
        try {
            await apiClient.post('/settings/audio/test', {
                text,
                ...settings,
            });
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },
};
