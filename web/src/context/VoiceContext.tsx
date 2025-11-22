/**
 * Voice Context
 * Manages voice settings and TTS operations
 */

import React, { createContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { VoiceSettings, VoiceSettingsUpdate, VoiceContextType } from '../types';
import { voiceApi } from '../services/voiceApi';
import ttsService from '../services/tts';

export const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

interface VoiceProviderProps {
    children: ReactNode;
}

export function VoiceProvider({ children }: VoiceProviderProps) {
    const [settings, setSettings] = useState<VoiceSettings | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Fetch voice settings on mount
     */
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setLoading(true);
                const fetchedSettings = await voiceApi.getVoiceSettings();
                setSettings(fetchedSettings);
            } catch (err) {
                console.error('Failed to fetch voice settings:', err);
                // Don't set error here, as this is initial load
            } finally {
                setLoading(false);
            }
        };

        // Only fetch if user is authenticated
        const token = localStorage.getItem('access_token');
        if (token) {
            fetchSettings();
        }
    }, []);

    /**
     * Speak text using current settings
     */
    const speak = useCallback(async (text: string) => {
        if (!settings) {
            console.warn('Voice settings not loaded');
            return;
        }

        if (!settings.tts_enabled) {
            return;
        }

        try {
            await ttsService.speak(text, settings);
        } catch (err) {
            console.error('TTS error:', err);
            // Don't throw error, just log it
        }
    }, [settings]);

    /**
     * Update voice settings
     */
    const updateSettings = useCallback(async (newSettings: VoiceSettingsUpdate) => {
        try {
            setError(null);
            setLoading(true);
            const updatedSettings = await voiceApi.updateVoiceSettings(newSettings);
            setSettings(updatedSettings);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to update settings';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Test voice with custom settings
     */
    const testVoice = useCallback(async (text: string, testSettings?: Partial<VoiceSettings>) => {
        const effectiveSettings = testSettings
            ? { ...settings, ...testSettings }
            : settings;

        if (!effectiveSettings) {
            throw new Error('Voice settings not loaded');
        }

        try {
            await ttsService.speak(text, effectiveSettings as VoiceSettings);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'TTS test failed';
            throw new Error(message);
        }
    }, [settings]);

    /**
     * Clear error
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const value: VoiceContextType = {
        settings,
        loading,
        error,
        speak,
        updateSettings,
        testVoice,
        clearError,
    };

    return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}
