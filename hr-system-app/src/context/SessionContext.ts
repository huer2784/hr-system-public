import { createContext, useContext} from 'react';
import type { Menu } from '../types/common';

export type SessionUser = {
    userId: number;
    empno: string;
    userNm: string;
    deptId: string;
    role: string[];
    permission: string[];
    menu: Menu[];
};

type SessionContextType = {
    sessionUser: SessionUser;
    setSessionUser: (user: SessionUser) => void;

    session: boolean;
    setSession: (auth: boolean) => void;
};

export const SessionContext = createContext<SessionContextType | null>(null);

export function useSession() {
    const context = useContext(SessionContext);

    if (!context) {
        throw new Error("useSession must be used within SessionProvider");
    }

    return context;
}