import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
    AppBar,
    Box,
    CssBaseline,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
    Menu,
    MenuItem,
    Avatar,
} from '@mui/material';
import {
    Menu as MenuIcon,
    Dashboard as DashboardIcon,
    People as PeopleIcon,
    School as SchoolIcon,
    Assignment as AssignmentIcon,
    Settings as SettingsIcon,
    AccountCircle,
    CheckCircle as ApprovalIcon,
    RateReview as RevaluationIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 240;

const Layout = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
        { text: 'My Profile', icon: <AccountCircle />, path: '/my-profile', roles: ['STUDENT'] },
        { text: 'My Exams', icon: <AssignmentIcon />, path: '/student/exams', roles: ['STUDENT'] },
        { text: 'Students', icon: <SchoolIcon />, path: '/students', roles: ['ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL'] },
        { text: 'Staff', icon: <PeopleIcon />, path: '/staff', roles: ['ADMIN', 'HOD'] },
        { text: 'Examinations', icon: <AssignmentIcon />, path: '/examinations', roles: ['ADMIN', 'FACULTY', 'HOD', 'EXAM_CELL'] },
        { text: 'Approvals', icon: <ApprovalIcon />, path: '/approvals', roles: ['ADMIN', 'HOD', 'EXAM_CELL', 'FACULTY'] },
        { text: 'Revaluations', icon: <RevaluationIcon />, path: '/revaluations', roles: ['ADMIN', 'EXAM_CELL', 'STUDENT'] },
        { text: 'Settings', icon: <SettingsIcon />, path: '/settings', roles: ['ADMIN'] },
    ];

    const drawer = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Toolbar
                sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        width: '100%',
                    }}
                >
                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            background: 'rgba(255, 255, 255, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(10px)',
                        }}
                    >
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 800,
                                color: 'white',
                            }}
                        >
                            E
                        </Typography>
                    </Box>
                    <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 700 }}>
                        ERP System
                    </Typography>
                </Box>
            </Toolbar>
            <List sx={{ flex: 1, pt: 2 }}>
                {menuItems.map((item) => {
                    if (item.roles && !item.roles.some(role => user?.roles?.includes(role))) {
                        return null;
                    }
                    return (
                        <ListItem key={item.text} disablePadding sx={{ px: 2, mb: 0.5 }}>
                            <ListItemButton
                                onClick={() => navigate(item.path)}
                                sx={{
                                    borderRadius: 2,
                                    transition: 'all 0.2s',
                                    '&:hover': {
                                        backgroundColor: 'rgba(99, 102, 241, 0.08)',
                                        transform: 'translateX(4px)',
                                    },
                                    '&:active': {
                                        transform: 'translateX(2px)',
                                    },
                                }}
                            >
                                <ListItemIcon
                                    sx={{
                                        color: 'primary.main',
                                        minWidth: 40,
                                    }}
                                >
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.text}
                                    primaryTypographyProps={{
                                        fontWeight: 500,
                                        fontSize: '0.95rem',
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <AppBar
                position="fixed"
                sx={{
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    ml: { sm: `${drawerWidth}px` },
                    backgroundColor: 'background.paper',
                    color: 'text.primary',
                }}
            >
                <Toolbar sx={{ justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <IconButton
                            color="inherit"
                            aria-label="open drawer"
                            edge="start"
                            onClick={handleDrawerToggle}
                            sx={{ mr: 2, display: { sm: 'none' } }}
                        >
                            <MenuIcon />
                        </IconButton>
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                Welcome back, {user?.firstName}!
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {user?.roles?.join(', ')}
                            </Typography>
                        </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <IconButton
                            size="large"
                            aria-label="account of current user"
                            aria-controls="menu-appbar"
                            aria-haspopup="true"
                            onClick={handleMenu}
                            color="inherit"
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #5568d3 0%, #6a3d91 100%)',
                                },
                            }}
                        >
                            <Avatar
                                sx={{
                                    width: 36,
                                    height: 36,
                                    bgcolor: 'transparent',
                                    color: 'white',
                                    fontWeight: 600,
                                }}
                            >
                                {user?.firstName?.charAt(0)}
                            </Avatar>
                        </IconButton>
                        <Menu
                            id="menu-appbar"
                            anchorEl={anchorEl}
                            anchorOrigin={{
                                vertical: 'bottom',
                                horizontal: 'right',
                            }}
                            keepMounted
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            open={Boolean(anchorEl)}
                            onClose={handleClose}
                            sx={{
                                '& .MuiPaper-root': {
                                    mt: 1,
                                    minWidth: 200,
                                    borderRadius: 2,
                                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                                },
                            }}
                        >
                            <MenuItem onClick={handleClose} sx={{ py: 1.5 }}>
                                <AccountCircle sx={{ mr: 2, color: 'primary.main' }} />
                                Profile
                            </MenuItem>
                            <MenuItem
                                onClick={handleLogout}
                                sx={{
                                    py: 1.5,
                                    color: 'error.main',
                                    '&:hover': {
                                        backgroundColor: 'error.lighter',
                                    },
                                }}
                            >
                                Logout
                            </MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </AppBar>
            <Box
                component="nav"
                sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{
                        keepMounted: true,
                    }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': {
                            boxSizing: 'border-box',
                            width: drawerWidth,
                            borderRight: 'none',
                            boxShadow: '4px 0 6px rgba(0, 0, 0, 0.05)',
                        },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    width: { sm: `calc(100% - ${drawerWidth}px)` },
                    backgroundColor: 'background.default',
                    minHeight: '100vh',
                }}
            >
                <Toolbar />
                <Outlet />
            </Box>
        </Box>
    );
};

export default Layout;
