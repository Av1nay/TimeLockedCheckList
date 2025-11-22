/**
 * React hook for TTS functionality
 */
import { useCallback, useState } from 'react';
import ttsEngine from '../services/ttsEngine';

export function useTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState(null);

  const speak = useCallback(async (text, settings = {}) => {
    try {
      setError(null);
      setIsSpeaking(true);

      await new Promise((resolve, reject) => {
        ttsEngine.speak(text, {
          ...settings,
          onEnd: () => {
            setIsSpeaking(false);
            resolve();
          },
          onError: (err) => {
            setIsSpeaking(false);
            setError(err);
            reject(err);
          },
        });
      });
    } catch (err) {
      setIsSpeaking(false);
      setError(err);
      throw err;
    }
  }, []);

  const stop = useCallback(() => {
    ttsEngine.stop();
    setIsSpeaking(false);
  }, []);

  const pause = useCallback(() => {
    ttsEngine.pause();
  }, []);

  const resume = useCallback(() => {
    ttsEngine.resume();
  }, []);

  return {
    speak,
    stop,
    pause,
    resume,
    isSpeaking,
    error,
  };
}

export default useTTS;
