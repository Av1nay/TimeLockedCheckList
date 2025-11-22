/**
 * Voice Settings Page
 * Configure TTS preferences
 */

import React, { useEffect, useState } from 'react';
import {
    Box,
    Container,
    Typography,
    Card,
    CardContent,
    FormControl,
    FormLabel,
    RadioGroup,
    FormControlLabel,
    Radio,
    Slider,
    Switch,
    Button,
    Alert,
    CircularProgress,
    Grid,
} from '@mui/material';
import { useVoice } from '../hooks/useVoice';
import { VoiceSettingsUpdate } from '../types';

export function VoiceSettingsPage() {
    const { settings, loading, error, updateSettings, testVoice } = useVoice();
    const [localSettings, setLocalSettings] = useState<VoiceSettingsUpdate>({});
    const [testText, setTestText] = useState('You completed your morning workout');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (settings) {
            setLocalSettings({
                voice_type: settings.voice_type,
                language: settings.language,
                volume: settings.volume,
                speed: settings.speed,
                pitch: settings.pitch,
                tts_enabled: settings.tts_enabled,
                notification_tts: settings.notification_tts,
                checklist_tts: settings.checklist_tts,
            });
        }
    }, [settings]);

    const handleSave = async () => {
        try {
            setSaving(true);
            await updateSettings(localSettings);
        } catch (err) {
            // Error handled by context
        } finally {
            setSaving(false);
        }
    };

    const handleTest = async () => {
        try {
            await testVoice(testText, localSettings);
        } catch (err) {
            console.error('Test failed:', err);
        }
    };

    if (loading && !settings) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="md">
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" component="h1" gutterBottom>
                    Voice Settings
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Configure text-to-speech preferences
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Grid container spacing={3}>
                        {/* TTS Enabled */}
                        <Grid item xs={12}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={localSettings.tts_enabled ?? true}
                                        onChange={(e) =>
                                            setLocalSettings({ ...localSettings, tts_enabled: e.target.checked })
                                        }
                                    />
                                }
                                label="Enable Text-to-Speech"
                            />
                        </Grid>

                        {/* Voice Type */}
                        <Grid item xs={12}>
                            <FormControl component="fieldset">
                                <FormLabel component="legend">Voice Type</FormLabel>
                                <RadioGroup
                                    row
                                    value={localSettings.voice_type ?? 'natural'}
                                    onChange={(e) =>
                                        setLocalSettings({ ...localSettings, voice_type: e.target.value as any })
                                    }
                                >
                                    <FormControlLabel value="male" control={<Radio />} label="Male" />
                                    <FormControlLabel value="female" control={<Radio />} label="Female" />
                                    <FormControlLabel value="robotic" control={<Radio />} label="Robotic" />
                                    <FormControlLabel value="natural" control={<Radio />} label="Natural" />
                                </RadioGroup>
                            </FormControl>
                        </Grid>

                        {/* Volume */}
                        <Grid item xs={12}>
                            <FormLabel component="legend">Volume: {localSettings.volume ?? 80}%</FormLabel>
                            <Slider
                                value={localSettings.volume ?? 80}
                                onChange={(_, value) =>
                                    setLocalSettings({ ...localSettings, volume: value as number })
                                }
                                min={0}
                                max={100}
                                marks={[
                                    { value: 0, label: '0%' },
                                    { value: 50, label: '50%' },
                                    { value: 100, label: '100%' },
                                ]}
                            />
                        </Grid>

                        {/* Speed */}
                        <Grid item xs={12}>
                            <FormControl component="fieldset">
                                <FormLabel component="legend">Speed</FormLabel>
                                <RadioGroup
                                    row
                                    value={localSettings.speed ?? 'normal'}
                                    onChange={(e) =>
                                        setLocalSettings({ ...localSettings, speed: e.target.value as any })
                                    }
                                >
                                    <FormControlLabel value="slow" control={<Radio />} label="Slow" />
                                    <FormControlLabel value="normal" control={<Radio />} label="Normal" />
                                    <FormControlLabel value="fast" control={<Radio />} label="Fast" />
                                </RadioGroup>
                            </FormControl>
                        </Grid>

                        {/* Pitch */}
                        <Grid item xs={12}>
                            <FormControl component="fieldset">
                                <FormLabel component="legend">Pitch</FormLabel>
                                <RadioGroup
                                    row
                                    value={localSettings.pitch ?? 'normal'}
                                    onChange={(e) =>
                                        setLocalSettings({ ...localSettings, pitch: e.target.value as any })
                                    }
                                >
                                    <FormControlLabel value="low" control={<Radio />} label="Low" />
                                    <FormControlLabel value="normal" control={<Radio />} label="Normal" />
                                    <FormControlLabel value="high" control={<Radio />} label="High" />
                                </RadioGroup>
                            </FormControl>
                        </Grid>

                        {/* Notification TTS */}
                        <Grid item xs={12}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={localSettings.notification_tts ?? true}
                                        onChange={(e) =>
                                            setLocalSettings({ ...localSettings, notification_tts: e.target.checked })
                                        }
                                    />
                                }
                                label="Speak Notifications"
                            />
                        </Grid>

                        {/* Checklist TTS */}
                        <Grid item xs={12}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={localSettings.checklist_tts ?? true}
                                        onChange={(e) =>
                                            setLocalSettings({ ...localSettings, checklist_tts: e.target.checked })
                                        }
                                    />
                                }
                                label="Speak Task Completions"
                            />
                        </Grid>
                    </Grid>

                    <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                        <Button variant="outlined" onClick={handleTest}>
                            Test Voice
                        </Button>
                        <Button variant="contained" onClick={handleSave} disabled={saving}>
                            {saving ? 'Saving...' : 'Save Settings'}
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
}
