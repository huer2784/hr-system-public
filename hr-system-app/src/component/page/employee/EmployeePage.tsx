import { Box } from "@mui/material";
import { useRef, useState } from "react";
import EmployeeDetail from "./EmployeeDetail";
import EmployeeList from "./EmployeeList";

export default function EmployeePage() {
    const [selectedEmpno, setSelectedEmpno] = useState<string | null>(null);
    const [mode, setMode] = useState<"new" | "edit" | null>(null);
    const [refreshVersion, setRefreshVersion] = useState(0);
    const saved = useRef(false);

    const handleBack = () => {
        setSelectedEmpno(null);
        setMode(null);
        if (saved.current) {
            setRefreshVersion(previous => previous + 1);
            saved.current = false;
        }
    };

    return (
        <>
            <Box sx={{ display: mode === null ? "block" : "none", height:"100%" }}>
                <EmployeeList 
                onOpenDetail={empno => {
                    setSelectedEmpno(empno);
                    setMode("edit");
                }} 
                onNew={() => {
                    setSelectedEmpno(null);
                    setMode("new");
                }} 
                refreshVersion={refreshVersion} />
            </Box>

            {mode !== null && (
                <EmployeeDetail
                    mode={mode}
                    empno={selectedEmpno ?? undefined}
                    onBack={handleBack}
                    onSaved={() => { saved.current = true; }}
                />
            )}
        </>
    );
}
