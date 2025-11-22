/**
 * Tasks Page
 * Full task management with create/edit/delete
 */

import React, { useEffect, useState } from 'react';
import {
    Box,
    Container,
    Typography,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Grid,
    Card,
    CardContent,
    IconButton,
    CircularProgress,
    Alert,
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
} from '@mui/icons-material';
import { useTasks } from '../hooks/useTasks';
import { useVoice } from '../hooks/useVoice';
import { TaskCreate } from '../types';

export function TasksPage() {
    const { tasks, loading, error, fetchTasks, createTask, deleteTask, checkTask } = useTasks();
    const { speak } = useVoice();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        start_time: '06:00',
        end_time: '08:00',
    });

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleSubmit = async () => {
        try {
            const taskData: TaskCreate = {
                title: formData.title,
                description: formData.description || undefined,
                start_time: formData.start_time,
                end_time: formData.end_time,
                is_daily_repeating: true,
            };

            await createTask(taskData);
            setDialogOpen(false);
            setFormData({
                title: '',
                description: '',
                start_time: '06:00',
                end_time: '08:00',
            });
        } catch (err) {
            // Error handled by context
        }
    };

    const handleCheckTask = async (taskId: number, taskTitle: string) => {
        try {
            await checkTask(taskId);
            await speak(`You completed ${taskTitle}`);
        } catch (err) {
            // Error handled by context
        }
    };

    const handleDeleteTask = async (taskId: number) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await deleteTask(taskId);
            } catch (err) {
                // Error handled by context
            }
        }
    };

    if (loading && tasks.length === 0) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg">
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4" component="h1">
                    Tasks
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setDialogOpen(true)}
                >
                    Add Task
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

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
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="h6">{task.title}</Typography>
                                            {task.description && (
                                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                    {task.description}
                                                </Typography>
                                            )}
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                Time: {task.start_time} - {task.end_time}
                                            </Typography>
                                            <Box sx={{ mt: 2 }}>
                                                {!task.is_completed_today ? (
                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        onClick={() => handleCheckTask(task.id, task.title)}
                                                    >
                                                        Mark Complete
                                                    </Button>
                                                ) : (
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            px: 2,
                                                            py: 0.5,
                                                            borderRadius: 1,
                                                            bgcolor: 'success.light',
                                                            color: 'success.contrastText',
                                                            display: 'inline-block',
                                                        }}
                                                    >
                                                        ✓ Completed
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Box>
                                        <Box>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleDeleteTask(task.id)}
                                                color="error"
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* Create Task Dialog */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Create New Task</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="Task Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        margin="normal"
                        multiline
                        rows={3}
                    />
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label="Start Time"
                                type="time"
                                value={formData.start_time}
                                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label="End Time"
                                type="time"
                                value={formData.end_time}
                                onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained" disabled={!formData.title}>
                        Create
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
