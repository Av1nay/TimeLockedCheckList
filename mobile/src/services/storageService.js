/**
 * AsyncStorage wrapper for offline persistence
 */
import AsyncStorage from "@react-native-community/async-storage";

export const storageService = {
  // Auth
  async setTokens(accessToken, refreshToken) {
    await AsyncStorage.multiSet([
      ["access_token", accessToken],
      ["refresh_token", refreshToken],
    ]);
  },

  async getAccessToken() {
    return await AsyncStorage.getItem("access_token");
  },

  async getRefreshToken() {
    return await AsyncStorage.getItem("refresh_token");
  },

  async clearTokens() {
    await AsyncStorage.multiRemove(["access_token", "refresh_token"]);
  },

  // Tasks
  async setTasks(tasks) {
    await AsyncStorage.setItem("tasks", JSON.stringify(tasks));
  },

  async getTasks() {
    const tasks = await AsyncStorage.getItem("tasks");
    return tasks ? JSON.parse(tasks) : [];
  },

  async addTask(task) {
    const tasks = await this.getTasks();
    tasks.push(task);
    await this.setTasks(tasks);
  },

  async updateTask(taskId, updates) {
    const tasks = await this.getTasks();
    const index = tasks.findIndex((t) => t.id === taskId);
    if (index !== -1) {
      tasks[index] = { ...tasks[index], ...updates };
      await this.setTasks(tasks);
    }
  },

  // Audio Settings
  async setAudioSettings(settings) {
    await AsyncStorage.setItem("audio_settings", JSON.stringify(settings));
  },

  async getAudioSettings() {
    const settings = await AsyncStorage.getItem("audio_settings");
    return settings ? JSON.parse(settings) : null;
  },

  // Sync Queue
  async addSyncQueue(item) {
    const queue = await this.getSyncQueue();
    queue.push(item);
    await AsyncStorage.setItem("sync_queue", JSON.stringify(queue));
  },

  async getSyncQueue() {
    const queue = await AsyncStorage.getItem("sync_queue");
    return queue ? JSON.parse(queue) : [];
  },

  async clearSyncQueue() {
    await AsyncStorage.removeItem("sync_queue");
  },
};

export default storageService;
