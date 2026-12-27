import { Alert, Box } from "@mui/material"
import { useSystemMessage } from "../../context/SystemMessageContext";

export default function SystemFooter () {
    const { systemMessage } = useSystemMessage();

    return (
        <Box
            sx={{
                height: "36px",
                flexShrink: 0,
                boxSizing: 'border-box',
            }}
        >
            {
            systemMessage && (
                <Alert
                    severity={systemMessage.severity}
                    sx={{
                        height: "100%",
                        alignItems: "center",
                        py: 0,
                    }}
                >
                    {systemMessage.message}
                </Alert>
            )
            }
        </Box>
    )
}
