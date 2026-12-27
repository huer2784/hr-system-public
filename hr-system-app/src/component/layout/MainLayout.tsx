import { Box } from "@mui/material"
import TabBar from "./TabBar"
import MainOutlet from "./MainOutlet"
import LeftMenu from "./LeftMenu"
import { useState } from "react"
import {type CustomTab} from "../../types/common"
import SystemFooter from "./SystemFooter"
import { SystemMessageProvider } from "../../context/SystemMessageProvider";
import { LoadingProvider } from "../../context/LoadingProvider"
import { useSystemMessage } from "../../context/SystemMessageContext"

export default function MainLayout () {
    return (
        <SystemMessageProvider>
            <MainLayoutContent />
        </SystemMessageProvider>
    )
}

function MainLayoutContent () {
    const {setSystemMessage} = useSystemMessage();

    const [tabs, setTabs] = useState<CustomTab[]>([
                                        {
                                            id: '/dashboard',
                                            label: '대시보드',
                                            path: '/dashboard',
                                        }
                                    ]);
                                    
    const [activeTab, setActiveTab] = useState<string>('/dashboard');

    const handleMenuClick = (tab: CustomTab) => {
        //console.log("menu url : "+tab.path);
        if(tabs.some(itme => itme.id === tab.id)){
            setActiveTab(tab.id);
            return;
        }

        if(tabs.length >= 10){
            alert('탭은 최대 10개까지 열 수 있습니다.');
            return;
        }

        setTabs(prev => [...prev, tab]);
        setActiveTab(tab.id);
        
    }

    const handleTabClose = (tabId : string) => {
        setTabs(prev => {
            return prev.filter(item => item.id !== tabId);
        })
    }

    const handleTabClick = (tabId : string) => {
        if(tabId !== activeTab){
          setSystemMessage(null);
        }
        setActiveTab(tabId);
    }

    return (
        <Box sx={{
                    display: 'flex',
                    height: '100vh',
                    overflow: 'hidden',
                    //boxSizing: 'border-box',
                    //border: '1px solid red',
                }}
        >
            <LeftMenu onMenuClick={handleMenuClick}/>
            <Box sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    minHeight : 0,
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    boxSizing: 'border-box',
                }}
            >
                <TabBar tabs={tabs} activeTab={activeTab} handleTabClick={handleTabClick} handleTabClose={handleTabClose}/>
                <Box
                    sx={{
                        position: "relative",
                        flexGrow: 1,
                        minHeight: 0,
                    }}
                >
                    <LoadingProvider>
                        <MainOutlet tabs={tabs} activeTab={activeTab}/>
                    </LoadingProvider>
                </Box>
                <SystemFooter/>
            </Box>
        </Box>
    )
}
