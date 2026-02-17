import React from 'react';
import { Container, Typography, Paper, Box, Grid, Card, CardContent, CardActions, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
    People as PeopleIcon,
    Business as BusinessIcon,
    CalendarToday as CalendarIcon,
    Schedule as ScheduleIcon,
    Settings as SettingsIcon,
    Tune as TuneIcon,
} from '@mui/icons-material';

const Settings = () => {
    const navigate = useNavigate();

    const settingsCards = [
        {
            title: 'Department Management',
            description: 'Manage departments, HODs, and department configurations',
            icon: <BusinessIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
            path: '/settings/departments',
        },
        {
            title: 'User Management',
            description: 'Manage users, roles, and permissions',
            icon: <PeopleIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
            path: '/settings/users',
        },
        {
            title: 'Academic Year Setup',
            description: 'Configure academic years and session periods',
            icon: <CalendarIcon sx={{ fontSize: 40, color: 'success.main' }} />,
            path: '/settings/academic-years',
        },
        {
            title: 'Semester Management',
            description: 'Manage semesters and examination schedules',
            icon: <ScheduleIcon sx={{ fontSize: 40, color: 'info.main' }} />,
            path: '/settings/semesters',
        },
        {
            title: 'System Configuration',
            description: 'Configure system-wide settings and parameters',
            icon: <SettingsIcon sx={{ fontSize: 40, color: 'warning.main' }} />,
            path: '/settings/system-config',
        },
        {
            title: 'Module Settings',
            description: 'Enable/disable modules and customize workflows',
            icon: <TuneIcon sx={{ fontSize: 40, color: 'secondary.main' }} />,
            path: '/settings/modules',
            comingSoon: true,
        },
    ];

    return (
        <Container maxWidth="lg">
            <Typography variant="h4" gutterBottom>
                System Settings
            </Typography>

            <Grid container spacing={3} sx={{ mt: 2 }}>
                {settingsCards.map((card, index) => (
                    <Grid item xs={12} md={6} lg={4} key={index}>
                        <Card elevation={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <CardContent sx={{ flexGrow: 1 }}>
                                <Box display="flex" alignItems="center" mb={2}>
                                    {card.icon}
                                    <Typography variant="h6" sx={{ ml: 2 }}>
                                        {card.title}
                                    </Typography>
                                </Box>
                                <Typography variant="body2" color="textSecondary">
                                    {card.description}
                                </Typography>
                                {card.comingSoon && (
                                    <Box sx={{ mt: 1 }}>
                                        <Typography variant="caption" color="warning.main" fontWeight="bold">
                                            Coming Soon
                                        </Typography>
                                    </Box>
                                )}
                            </CardContent>
                            <CardActions>
                                <Button
                                    size="small"
                                    color="primary"
                                    onClick={() => navigate(card.path)}
                                    disabled={card.comingSoon}
                                >
                                    {card.comingSoon ? 'Coming Soon' : 'Manage'}
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Paper elevation={3} sx={{ p: 3, mt: 4, bgcolor: 'background.default' }}>
                <Typography variant="h6" gutterBottom color="text.secondary">
                    Future Enhancements
                </Typography>
                <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        The following features are planned for future releases:
                    </Typography>
                    <ul style={{ color: 'gray' }}>
                        <li>Workflow customization and approval chains</li>
                        <li>Email notification templates</li>
                        <li>Report customization and scheduling</li>
                        <li>Data backup and restore</li>
                        <li>Audit log configuration</li>
                    </ul>
                </Box>
            </Paper>
        </Container>
    );
};

export default Settings;
