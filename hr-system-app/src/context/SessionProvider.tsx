import {useState, type ReactNode } from 'react';
import {type SessionUser, 
        SessionContext
} from './SessionContext';

export function SessionProvider({ children }: { children: ReactNode }) {

    const savedUser = sessionStorage.getItem("sessionUser");

    const [sessionUser, setSessionUser] = useState<SessionUser>(
        savedUser ? JSON.parse(savedUser) : null
    );

    const [session, setSession] = useState<boolean>(!!savedUser);

    return (
        <SessionContext.Provider value={{ sessionUser, setSessionUser, session, setSession }}>
            {children}
        </SessionContext.Provider>
    );
}