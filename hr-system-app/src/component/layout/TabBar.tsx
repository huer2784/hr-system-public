import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { Box, Typography, IconButton } from '@mui/material';
import { HEADER_HEIGHT, type CustomTab } from '../../types/common';
import CloseIcon from '@mui/icons-material/Close';
import { useSession } from '../../context/SessionContext';
import { useNavigate } from 'react-router-dom';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

type TabBarProps = {
    tabs : CustomTab[];
    activeTab : string;
    handleTabClick : (tabId : string) => void;
    handleTabClose : (tabId : string) => void;
}

export default function TabBar ({ tabs, activeTab, handleTabClick, handleTabClose }: TabBarProps) {
    const { setIsAuthenticated } = useAuth();
    const {sessionUser, setSession} = useSession();

    const navigate = useNavigate();

    const handleLogout = async () => {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/token/auth/logout`,
                    null,
                    {
                        withCredentials: true,
                    }
        );

        setSession(false);
        setIsAuthenticated(false);
        
        sessionStorage.removeItem('sessionUser');
        sessionStorage.removeItem("jwt");

        navigate('/login',{replace: true})

    }

    return (
        <Box sx={{display:'flex', width:'100%'}}>
            <Box sx={{
                        height: HEADER_HEIGHT,
                        boxSizing: 'border-box',
                        display: 'flex',
                        alignItems: 'center',
                        borderBottom: 1,
                        borderColor: 'divider',
                        pl:'24px',
                        flex: 1 
            }}
            >
                <Tabs value={activeTab} onChange={(_, newValue) => handleTabClick(newValue)}
                    sx={{
                        '& .MuiTabs-indicator': {
                            transition: 'none',
                        },
                    }}
                >
                    {
                        tabs.map(tab => (
                            <Tab 
                                key={tab.id}
                                value={tab.id}
                                label={
                                    <Box sx={{display:'flex', alignItems:'center', gap:1, maxWidth:'150px', fontSize:'16px'}}>
                                        <span style={{
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}>{tab.label}
                                        </span>
                                        <Box
                                            component="span"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleTabClose(tab.id);
                                            }}
                                            sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    cursor: 'pointer',

                                                    '&:hover': {
                                                        backgroundColor: 'rgba(0, 0, 0, 0.15)',
                                                    },
                                                }}
                                        >
                                            <CloseIcon sx={{ fontSize: 20 }} />
                                        </Box>
                                    </Box>
                                }
                                sx={{
                                    '&:hover': {
                                        backgroundColor: 'rgba(0, 0, 0, 0.06)',
                                    },
                                    minHeight: '100%',
                                    height: '100%',
                                }}
                            />
                        ))
                    }
                </Tabs>
            </Box>
            <Box 
                sx={{
                    width: 180,
                    flexShrink: 0,
                    boxSizing: 'border-box',
                    height: HEADER_HEIGHT,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderBottom: 1,
                    borderColor: 'divider',
                    pl: 1,
                    gap: 2.5
                }}
            >
                <Typography
                    sx={{
                        fontSize: '1.05rem',
                        fontWeight: 500,
                    }}
                >
                    {sessionUser.userNm}
                    <Typography
                        component="span"
                        sx={{
                            fontSize: '14px',
                            ml: 0.25,
                        }}
                    >
                        님
                    </Typography>
                </Typography>
                <IconButton size='small' onClick={handleLogout}>
                    <LogoutIcon fontSize='small'/>
                </IconButton>
            </Box>
        </Box>
    )
}
