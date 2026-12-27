import { createContext, useContext } from "react";

export type AuthContextType = {
    isInitialized: boolean;
    isAuthenticated: boolean;
    setIsAuthenticated: (value: boolean) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
    const context = useContext(AuthContext);

    if(!context){
        throw new Error("AuthProvider is missing");
    }

    return context;
}