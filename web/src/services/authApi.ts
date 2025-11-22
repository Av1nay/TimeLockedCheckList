/**
 * Authentication API service
 */

import apiClient, { getErrorMessage } from './api';
import { TokenResponse, User, UserCreate, UserLogin } from '../types';

export const authApi = {
    /**
     * Login user
     */
    async login(email: string, password: string): Promise<TokenResponse> {
        try {
            const credentials: UserLogin = { email, password };
            const response = await apiClient.post<TokenResponse>('/auth/login', credentials);
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Register new user
     */
    async register(userData: UserCreate): Promise<User> {
        try {
            const response = await apiClient.post<User>('/auth/register', userData);
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },

    /**
     * Logout user
     */
    async logout(): Promise<void> {
        try {
            await apiClient.post('/auth/logout');
        } catch (error) {
            // Logout should succeed even if API call fails
            console.error('Logout error:', error);
        }
    },

    /**
     * Refresh access token
     */
    async refreshToken(refreshToken: string): Promise<TokenResponse> {
        try {
            const response = await apiClient.post<TokenResponse>('/auth/refresh', {
                refresh_token: refreshToken,
            });
            return response.data;
        } catch (error) {
            throw new Error(getErrorMessage(error));
        }
    },
};
