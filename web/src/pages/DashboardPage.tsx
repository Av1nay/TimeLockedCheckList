/**
 * Dashboard Page
 * Main overview of tasks and progress
 */

import React, { useEffect } from 'react';
import {
    Box,
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    CircularProgress,
    Alert,
    Button,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useTasks } from '../hooks/useTasks';
import { useNavigate } from 'react-router-dom';

export function DashboardPage() {
    const { tasks, loading, error, fetchTasks } = useTasks();
    const navigate = useNavigate();

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    if (loading && tasks.length === 0) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
            </Box>
        );
    }

    const completedToday = tasks.filter((t) => t.is_completed_today).length;
    const totalTasks = tasks.length;
    const completionRate = totalTasks > 0 ? Math.round((completedToday / totalTasks) * 100) : 0;

    return (
        <Container maxWidth="lg">
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" component="h1" gutterBottom>
                    Dashboard
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Welcome to your daily checklist
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={4}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary" gutterBottom>
                                Today's Progress
                            </Typography>
                            <Typography variant="h3" component="div">
                                {completionRate}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {completedToday} of {totalTasks} tasks completed
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={4}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary" gutterBottom>
                                Current Streak
                            </Typography>
                            <Typography variant="h3" component="div">
                                0
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                consecutive days
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={4}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary" gutterBottom>
                                Tasks Completed
                            </Typography>
                            <Typography variant="h3" component="div">
                                {completedToday}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                today
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" component="h2">
                    Today's Tasks
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/tasks')}
                >
                    Add Task
                </Button>
            </Box>

            {tasks.length === 0 ? (
                <Card>
                    <CardContent>
                        <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 4 }}>
                            No tasks yet. Click "Add Task" to create your first task.
                        </Typography>
                    </CardContent>
                </Card>
            ) : (
                <Grid container spacing={2}>
                    {tasks.map((task) => (
                        <Grid item xs={12} key={task.id}>
                            <Card>
                                <CardContent>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box>
                                            <Typography variant="h6">{task.title}</Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {task.start_time} - {task.end_time}
                                            </Typography>
                                        </Box>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                px: 2,
                                                py: 0.5,
                                                borderRadius: 1,
                                                bgcolor: task.is_completed_today ? 'success.light' : 'grey.300',
                                                color: task.is_completed_today ? 'success.contrastText' : 'text.primary',
                                            }}
                                        >
                                            {task.is_completed_today ? 'Completed' : 'Pending'}
                                        </Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Container>
    );
}
