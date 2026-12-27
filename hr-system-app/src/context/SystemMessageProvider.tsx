import {useState, type ReactNode } from 'react';
import { SystemMessageContext, type SystemMessage } from './SystemMessageContext';

export function SystemMessageProvider({children} : {children : ReactNode}){
    const [systemMessage, setSystemMessage] = useState<SystemMessage | null>(null);

    return (
        <SystemMessageContext.Provider value={{systemMessage, setSystemMessage}}>
            {children}
        </SystemMessageContext.Provider>
    )

}