import { Box } from "@mui/material"
import type { CustomTab } from "../../types/common"
import componentMap from "../../routes/componentMap";

type MainOutletProps = {
    tabs : CustomTab[];
    activeTab : string;
}
export default function MainOutlet ({tabs, activeTab} : MainOutletProps) {

    return (
        <Box
            component="main"
            sx={{
                height: '100%',
                width : '100%',
                minHeight : 0,
                p: 3,
                boxSizing: 'border-box',
                maxWidth: '1500px',
            }}
        >
            {
                tabs.map(tab => {
                    const Component = componentMap[tab.path];
                    
                    if (!Component) {
                        return null;
                    }

                    return (
                        <Box
                            key={tab.id}
                            sx={{
                                display: tab.id === activeTab ? 'block' : 'none',
                                width: '100%',
                                height: "100%",
                                minHeight: 0,
                            }}
                        >
                            <Component />
                        </Box>
                    )
                })
            }
        </Box>
    )
}
