/**
 * Authentication Context
 * Manages user authentication state and operations
 */

import React, { createContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User, UserCreate, AuthContextType } from '../types';
import { authApi } from '../services/authApi';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Check if user is logged in on mount
    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            // In a real app, you might want to verify the token or fetch user data
            // For now, we'll just mark as authenticated
            setLoading(false);
        } else {
            setLoading(false);
        }
    }, []);

    /**
     * Login user
     */
    const login = useCallback(async (email: string, password: string) => {
        try {
            setError(null);
            setLoading(true);

            const response = await authApi.login(email, password);

            // Store tokens
            localStorage.setItem('access_token', response.access_token);
            localStorage.setItem('refresh_token', response.refresh_token);

            // Set user (we don't get user data from login, so we'll set a minimal user object)
            setUser({ email } as User);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Login failed';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Register new user
     * Note: Backend returns User without tokens, so we auto-login after registration
     */
    const register = useCallback(async (userData: UserCreate) => {
        try {
            setError(null);
            setLoading(true);

            // Register user
            const user = await authApi.register(userData);

            // Auto-login after registration
            await login(userData.email, userData.password);

            setUser(user);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Registration failed';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [login]);

    /**
     * Logout user
     */
    const logout = useCallback(async () => {
        try {
            await authApi.logout();
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            // Clear local state regardless of API call result
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            setUser(null);
        }
    }, []);

    /**
     * Clear error
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user || !!localStorage.getItem('access_token'),
        loading,
        error,
        login,
        register,
        logout,
        clearError,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
