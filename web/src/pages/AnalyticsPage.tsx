/**
 * Analytics Page (Placeholder)
 */

import React from 'react';
import { Container, Typography, Card, CardContent } from '@mui/material';

export function AnalyticsPage() {
    return (
        <Container maxWidth="lg">
            <Typography variant="h4" component="h1" gutterBottom>
                Analytics
            </Typography>
            <Card>
                <CardContent>
                    <Typography variant="body1" color="text.secondary">
                        Analytics dashboard coming soon...
                    </Typography>
                </CardContent>
            </Card>
        </Container>
    );
}
