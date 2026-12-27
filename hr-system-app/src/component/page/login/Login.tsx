import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { Box, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Snackbar } from "@mui/material";
import InputAdornment from '@mui/material/InputAdornment';
import AccountCircle from '@mui/icons-material/AccountCircle';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {useSession, type SessionUser} from '../../../context/SessionContext';
import { useAuth } from '../../../context/AuthContext';

type User = {
    username: string;
    password: string;
    remember: string;
}


export default function Login() {
    const { setIsAuthenticated } = useAuth();

    const loginIdRef = useRef<HTMLInputElement>(null);

    useEffect(()=>{
        loginIdRef.current?.focus();
    },[]);

    const {setSession, setSessionUser} = useSession();
    
    const navigate = useNavigate();

    const [user, setUser] = useState<User>({
        username: '',
        password: '',
        remember:'0'
    });

    const [open, setOpen] = useState(false);

    const handleChange = (event : React.ChangeEvent<HTMLInputElement>) => {
        setUser({
            ...user,
            [event.target.name] : event.target.value
        });
    }

    const handleLogin = () => {
        // call login api
        axios.post(`${import.meta.env.VITE_API_URL}/api/login`,
                    user,
                    {
                        withCredentials: true,
                        headers: {
                            'Content-Type' : 'application/json'
                        }
                    }
        ).then((res) => {

            const sessionUser: SessionUser = {
                userId: res.data.userId,
                empno: res.data.empno,
                userNm: res.data.userNm,
                deptId: res.data.deptId,
                role: res.data.role,
                permission: res.data.permission,
                menu: res.data.menu,
            };

            setSessionUser(sessionUser);
            setSession(true);

            sessionStorage.setItem("sessionUser", JSON.stringify(sessionUser));
            sessionStorage.setItem("jwt", res.headers.authorization);

            setIsAuthenticated(true);

            //로그인 후 뒤로가기 방지
            navigate('/main', { replace: true });
        }).catch((err) => {
            console.log(err);
            setOpen(true);
        });
    }

    const [sessionExpiredMessage, setSessionExpiredMessage] = useState(
        () => sessionStorage.getItem("message"),
    );

    const closeSessionExpiredDialog = () => {
        sessionStorage.removeItem("message");
        setSessionExpiredMessage(null);
    };

    return (
        <Box sx={{
                minHeight:"100vh",
                display:"flex",
                alignItems:"center",
                justifyContent:"center",
        }}>
            <Box>
                <Stack spacing={2} sx={{mt:2, alignItems: "center"}}>
                    <TextField  label="Username" 
                                name="username" 
                                inputRef={loginIdRef}
                                onChange={handleChange}
                                slotProps={{
                                                input: {
                                                    startAdornment: (
                                                    <InputAdornment position="start">
                                                        <AccountCircle />
                                                    </InputAdornment>
                                                    ),
                                                },
                                            }}

                    />
                    <TextField  label="Password" 
                                name="password" 
                                type="password" 
                                onChange={handleChange}
                                slotProps={{
                                            input: {
                                                    startAdornment: (
                                                    <InputAdornment position="start">
                                                        <LockOpenIcon />
                                                    </InputAdornment>
                                                    ),
                                                },
                                            }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        handleLogin();
                                    }
                                }}
                    />
                    <Box sx={{width:'100%'}}>
                        <FormControlLabel 
                                    control={
                                        <Checkbox
                                            name="remember"
                                            checked={user.remember === '1'}
                                            onChange={(event) => {
                                                const remember = event.target.checked ? '1' : '0';
                                                setUser(previous => ({ ...previous, remember }));
                                            }}
                                            sx={{
                                                '& .MuiSvgIcon-root': {
                                                    fontSize: 19,
                                                },
                                            }}
                                        />
                                    }
                                    sx={{ml:'-5px', mt:'-12px' }}
                                    label={
                                        <span style={{fontSize:'14px'}}>로그인 상태 유지</span>
                                    }
                        />
                    </Box>
                    <Box sx={{width:'100%', textAlign: 'center'}}>
                        <Button variant="outlined" 
                                color="primary" 
                                onClick={handleLogin} 
                                size='large'
                                sx={{mt:'-6px'}}
                            >
                            Login
                        </Button>
                    </Box>
                </Stack>
                <Snackbar
                    open={open}
                    autoHideDuration={4000}
                    onClose={() => setOpen(false)}
                    message="로그인 실패"
                />
                <Dialog
                    open={Boolean(sessionExpiredMessage)}
                    onClose={closeSessionExpiredDialog}
                    aria-label="세션 만료"
                    aria-describedby="session-expired-message"
                >
                    <DialogTitle sx={{ display: "flex", justifyContent: "center", pt: 3 }}>
                        <WarningAmberIcon color="warning" aria-hidden="true" sx={{ fontSize: 34 }} />
                    </DialogTitle>

                    <DialogContent sx={{ pb: 1 }}>
                        <DialogContentText id="session-expired-message" sx={{ fontSize: 18 }}>
                            {sessionExpiredMessage}
                        </DialogContentText>
                    </DialogContent>

                    <DialogActions sx={{ justifyContent: "center", pt: 1, pb: 2 }}>
                        <Button variant="outlined" onClick={closeSessionExpiredDialog} autoFocus>확인</Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Box>
    )
}
