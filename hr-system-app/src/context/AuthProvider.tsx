import axios from "axios";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import { useSession, type SessionUser } from "./SessionContext";

export function AuthProvider({children} : {children : ReactNode}){
    const [isInitialized, setIsInitialized] = useState(
        () => window.location.pathname === "/login",
    );
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const { setSession, setSessionUser } = useSession();

    const initializedRef = useRef(isInitialized);

    useEffect(() => {
        if(initializedRef.current) return;
        
        initializedRef.current = true;

        const initialze = async() => {
            try {
                const res = await axios.post<SessionUser>(`${import.meta.env.VITE_API_URL}/api/token/auth`,
                    null,
                    {withCredentials : true }
                );

                const token = res.headers.authorization;
                if (!token || !res.data?.menu) throw new Error("Invalid session response");

                sessionStorage.setItem("jwt", token);
                sessionStorage.setItem("sessionUser", JSON.stringify(res.data));
                setSessionUser(res.data);
                setSession(true);
                setIsAuthenticated(true);
            } catch {
                sessionStorage.removeItem("jwt");
                sessionStorage.removeItem("sessionUser");
                setSession(false);
                setIsAuthenticated(false);
            } finally {
                setIsInitialized(true);
            }
        }

        initialze();
    }, [setSession, setSessionUser]);

    return (
        <AuthContext.Provider value={{isInitialized, isAuthenticated, setIsAuthenticated}}>
            {children}
        </AuthContext.Provider>
    )
}
