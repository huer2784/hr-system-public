import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useId, useState } from "react";
import dayjs from "dayjs";
import SearchEmployee, { type EmployeeSearchValue } from "../../layout/search/SearchEmployee";
import DateField from "../../element/DateField";
import { insertAppointment, type AppointmentForm } from "./appointmentApi";
import { useAppMutation } from "../../../util/useAppMutation";
import { useSystemMessage } from "../../../context/SystemMessageContext";

type AppointmentDetailProps = {
    open: boolean;
    onClose: () => void;
};

const fields: { name: keyof AppointmentForm; label: string; readOnly?: boolean }[] = [
    { name: "prevDeptId", label: "발령전 부서", readOnly: true },
    { name: "nextDeptId", label: "발령후 부서" },
    { name: "prevPositionCd", label: "발령전 직급", readOnly: true },
    { name: "nextPositionCd", label: "발령후 직급" },
    { name: "prevJobId", label: "발령전 직책", readOnly: true },
    { name: "nextJobId", label: "발령후 직책" },
];

const initialForm: AppointmentForm = {
        empno: "", 
        appointmentDt: "", 
        appointmentTypeCd: "",
        prevDeptId: "", 
        nextDeptId: "", 
        prevPositionCd: "", 
        nextPositionCd: "",
        prevJobId: "", 
        nextJobId: "", 
        reason: "", 
        statusCd: "",
};

export default function AppointmentDetail({ open, onClose }: AppointmentDetailProps) {
    const id = useId();
    const [form, setForm] = useState<AppointmentForm>(initialForm);
    const [employeeName, setEmployeeName] = useState("");
    const { setSystemMessage } = useSystemMessage();
    
    const saveMutation = useAppMutation({
        mutationFn: insertAppointment,
        queryKey: ["AppointmentList"],
        onSuccess: () => {
            setForm(initialForm);
            setEmployeeName("");
            setSystemMessage({ severity: "success", message: "발령 정보가 저장되었습니다." });
            onClose();
        },
    });

    const handleEmployeeChange = (employee: EmployeeSearchValue) => {
        setEmployeeName(employee.name);
        setForm(prev => ({
            ...prev,
            empno: employee.empno,
            prevDeptId: employee.deptId ?? "",
            prevPositionCd: employee.positionCd ?? "",
            prevJobId: employee.jobCd ?? "",
        }));
    };

    return (
        <Dialog open={open} onClose={() => { if (!saveMutation.isPending) onClose(); }} 
            fullWidth maxWidth="md" aria-labelledby={`${id}-title`}>
            <DialogTitle id={`${id}-title`}>발령 등록</DialogTitle>
            <DialogContent dividers>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2.5, py: 1 }}>
                    <SearchEmployee layout="form" empno={form.empno} name={employeeName} onEmpChange={handleEmployeeChange} />
                    {fields.map(field => (
                        <Box key={field.name} sx={{ display: "flex", alignItems: "center", gap: 2, minWidth: 0 }}>
                            <Box component="label" htmlFor={`${id}-${field.name}`} sx={{ width: 90, flexShrink: 0, whiteSpace: "nowrap", textAlign: "right" }}>
                                {field.label}
                            </Box>
                            <TextField id={`${id}-${field.name}`} name={field.name} size="small" fullWidth
                                value={form[field.name]}
                                onChange={event => setForm(prev => ({ ...prev, [field.name]: event.target.value }))}
                                slotProps={{ htmlInput: { readOnly: field.readOnly } }}
                                sx={field.readOnly ? {
                                    "& .MuiOutlinedInput-root": { bgcolor: "action.hover" },
                                    "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "rgba(0, 0, 0, 0.23)",
                                        borderWidth: 1,
                                    },
                                } : undefined} />
                        </Box>
                    ))}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Box component="span" sx={{ width: 90, flexShrink: 0, textAlign: "right" }}>발령일자</Box>
                        <DateField name="appointmentDt" value={form.appointmentDt ? dayjs(form.appointmentDt) : null}
                            onChange={value => setForm(prev => ({ ...prev, appointmentDt: value?.isValid() ? value.format("YYYY-MM-DD") : "" }))} />
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
                <Button variant="outlined" onClick={onClose} disabled={saveMutation.isPending}>취소</Button>
                <Button variant="contained" disabled={saveMutation.isPending}
                    onClick={() => { if (!saveMutation.isPending) saveMutation.mutate(form); }}>
                    {saveMutation.isPending ? "저장 중..." : "저장"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
