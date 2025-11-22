/**
 * Main Application Component
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import { VoiceProvider } from './context/VoiceContext';
import { ProtectedRoute } from './components/Layout/ProtectedRoute';
import { AppLayout } from './components/Layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { TasksPage } from './pages/TasksPage';
import { VoiceSettingsPage } from './pages/VoiceSettingsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import theme from './theme/theme';

function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <AuthProvider>
                <TaskProvider>
                    <VoiceProvider>
                        <BrowserRouter>
                            <Routes>
                                {/* Public routes */}
                                <Route path="/login" element={<LoginPage />} />
                                <Route path="/register" element={<RegisterPage />} />

                                {/* Protected routes */}
                                <Route
                                    path="/"
                                    element={
                                        <ProtectedRoute>
                                            <AppLayout />
                                        </ProtectedRoute>
                                    }
                                >
                                    <Route index element={<DashboardPage />} />
                                    <Route path="tasks" element={<TasksPage />} />
                                    <Route path="analytics" element={<AnalyticsPage />} />
                                    <Route path="settings/voice" element={<VoiceSettingsPage />} />
                                </Route>

                                {/* Catch all */}
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                        </BrowserRouter>
                    </VoiceProvider>
                </TaskProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
