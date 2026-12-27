import { createContext, useContext} from 'react';

export type SystemMessage = {
    severity: "success" | "info" | "warning" | "error";
    message: string;
}

export type SystemMessageType = {
    systemMessage : SystemMessage | null;
    setSystemMessage : (message : SystemMessage | null) => void;
}

export const SystemMessageContext = createContext<SystemMessageType | null>(null);

export const useSystemMessage = () => {
    const context = useContext(SystemMessageContext);

    if(!context) {
        throw new Error("SystemMessageProvider is missing");
    }

    return context;
}