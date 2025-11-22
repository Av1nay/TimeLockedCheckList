/**
 * Context for audio/voice settings
 */
import React, { createContext, useState, useCallback, useEffect } from 'react';
import settingsAPI from '../api/settings';

export const AudioContext = createContext();

export function AudioProvider({ children }) {
  const [audioSettings, setAudioSettings] = useState(null);
  const [availableVoices, setAvailableVoices] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch audio settings on mount
  useEffect(() => {
    fetchAudioSettings();
    fetchAvailableVoices();
  }, []);

  const fetchAudioSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await settingsAPI.getAudioSettings();
      setAudioSettings(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAvailableVoices = useCallback(async () => {
    try {
      const response = await settingsAPI.getAvailableVoices();
      setAvailableVoices(response.data);
    } catch (err) {
      console.error('Failed to fetch voices:', err);
    }
  }, []);

  const updateAudioSettings = useCallback(async (settings) => {
    try {
      setError(null);
      const response = await settingsAPI.updateAudioSettings(settings);
      setAudioSettings(response.data);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const testAudio = useCallback(async (text, settings) => {
    try {
      setError(null);
      await settingsAPI.testAudio({
        text,
        ...settings,
      });
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const value = {
    audioSettings,
    availableVoices,
    loading,
    error,
    fetchAudioSettings,
    updateAudioSettings,
    testAudio,
  };

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}
