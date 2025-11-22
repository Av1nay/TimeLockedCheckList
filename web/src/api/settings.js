import client from './client';

export const settingsAPI = {
  getAudioSettings: () => client.get('/settings/audio'),
  updateAudioSettings: (data) => client.put('/settings/audio', data),
  getAvailableVoices: () => client.get('/settings/audio/voices'),
  testAudio: (data) => client.post('/settings/audio/test', data),
};

export default settingsAPI;
