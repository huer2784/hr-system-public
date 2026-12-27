import { Box, Button, MenuItem, Paper, TextField, Typography } from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import { useEffect, useId, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppMutation } from "../../../util/useAppMutation";
import { getEmployee, insertEmployee, updateEmployee, type EmployeeForm, type EmployeeType } from "./employeeApi";
import { useSystemMessage } from "../../../context/SystemMessageContext";
import { getActiveCodes } from "../../../util/codeUtil";
import { codeDetailQueryKey, type CodeDTO } from "../system/code/codeApi";

type EmployeeDetailProps = {
    mode: "new" | "edit";
    empno?: string;
    onBack: () => void;
    employee?: EmployeeType;
    onSaved?: () => void;
};

function FormField({ label, name, type = "text", value, onChange, readOnly = false, options }: {
    label: string;
    name: string;
    type?: string;
    value: string;
    onChange: (value: string) => void;
    readOnly?: boolean;
    options?: CodeDTO[];
}) {
    const inputId = useId();
    const isSelect = type === "select";

    return (
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, minWidth: 0 }}>
            <Box component="label" htmlFor={inputId}
                sx={{ width: 90, flexShrink: 0, whiteSpace: "nowrap" }}>
                {label}
            </Box>
            <TextField id={inputId} name={name} type={isSelect ? undefined : type} value={value} select={isSelect}
                onChange={event => onChange(event.target.value)}
                slotProps={{ htmlInput: { readOnly } }}
                size="small" sx={{ width: 220, maxWidth: "100%", minWidth: 0,
                    ...(readOnly ? { "& .MuiOutlinedInput-root": { bgcolor: "grey.200" } } : {}) }}>
                {isSelect && options && [
                    <MenuItem key="" value="">선택 안 함</MenuItem>,
                    ...options.map(({ code, codeNm }) => <MenuItem key={code} value={code}>{codeNm}</MenuItem>),
                    ...(value && !options.some(({ code }) => code === value)
                        ? [<MenuItem key={value} value={value} disabled>{value}</MenuItem>]
                        : []),
                ]}
            </TextField>
        </Box>
    );
}
function FormSection({ title, icon, children }: { title: string; icon?: ReactNode; children?: ReactNode }) {
    return (
        <Paper variant="outlined" sx={{ borderRadius: 1, overflow: "hidden" }}>
            <Typography
                component="h2"
                sx={{ px: 2, py: 1.5, fontSize: 22, fontWeight: 600,
                    display: "flex", alignItems: "center", gap: 1, lineHeight: 1,
                    borderBottom: "1px solid", borderColor: "divider", bgcolor: "grey.50" }}
            >
                {icon}
                {title}
            </Typography>
            <Box sx={{ p: 2, display: "grid",
                gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 326px))" },
                justifyContent: "center",
                justifyItems: "center",
                columnGap: 8, rowGap: 2, minHeight: 120 }}>
                {children}
            </Box>
        </Paper>
    );
}

export default function EmployeeDetail({mode, empno, onBack, onSaved} : EmployeeDetailProps) {
    const { setSystemMessage } = useSystemMessage();
    const saveMutation = useAppMutation({
        mutationFn: mode === "new" ? insertEmployee : updateEmployee,
        queryKey: ["EmployeeList"],
        onSuccess: () => {
            onSaved?.();
            setSystemMessage({ severity: "success", message: "직원 정보가 저장되었습니다." });
            if (mode === "new") onBack();
        },
    });
    const { data, isFetching, error, refetch } = useQuery({
        queryKey: ["EmployeeDetail", empno],
        queryFn: () => getEmployee({ empno }),
        enabled: mode === "edit" && Boolean(empno),
        retry: false,
        refetchOnMount: "always",
        refetchOnWindowFocus: false,
    });

    useEffect(() => {
        setSystemMessage(error ? {
            severity: "error",
            message: "직원 조회 중 오류가 발생하였습니다.",
        } : null);
    }, [mode, empno, error, setSystemMessage]);

    if (isFetching) return <Typography sx={{ p: 2 }}>직원 정보를 불러오는 중입니다.</Typography>;
    if (error) return (
        <Box>
            <Button onClick={onBack}>취소</Button>
            <Button onClick={() => refetch()}>다시 조회</Button>
        </Box>
    );

    return <EmployeeDetailForm key={`${mode}-${empno ?? ""}`} mode={mode} empno={empno} onBack={onBack}
        employee={mode === "edit" ? data : undefined}
        onSave={form => saveMutation.mutate(form)} />;
}

function toInputDate(value?: string) {
    if (!value) return "";
    return /^\d{8}$/.test(value)
        ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
        : value.slice(0, 10);
}

type EmployeeDetailFormProps = EmployeeDetailProps & {
    onSave: (form: EmployeeForm) => void;
};

function EmployeeDetailForm({ mode, empno, onBack, employee, onSave }: EmployeeDetailFormProps) {
    const { data: jobCodes = [] } = useQuery({
        queryKey: [...codeDetailQueryKey("JOB_CD"), "1"],
        queryFn: () => getActiveCodes("JOB_CD"),
        retry: false,
    });
    const { data: positionCodes = [] } = useQuery({
        queryKey: [...codeDetailQueryKey("POSITION_CD"), "1"],
        queryFn: () => getActiveCodes("POSITION_CD"),
        retry: false,
    });

    const [form, setForm] = useState<EmployeeForm>(() => ({
        empno: employee?.empno ?? empno ?? "",
        name: employee?.name ?? "",
        deptId: employee?.deptId ?? "",
        deptNm: employee?.deptNm ?? "",
        jobCd: employee?.jobCd ?? "",
        positionCd: employee?.positionCd ?? "",
        hireDt: toInputDate(employee?.hireDt),
        retireDt: toInputDate(employee?.retireDt),
        statusCd: employee?.statusCd ?? "",
        telNo: employee?.telNo ?? "",
        phoneNo: employee?.phoneNo ?? "",
        email: "",
        role: "",
    }));

    const handleFieldChange = (name: keyof EmployeeForm, value: string) => {
        setForm(previous => ({ ...previous, [name]: value }));
    };

    const field = (name: keyof EmployeeForm) => ({
        value: form[name],
        onChange: (value: string) => handleFieldChange(name, value),
    });
    return (
        <Box sx={{ height: "100%", overflow: "auto" }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 3 }}>
                <FormSection title="기본정보" icon={<PersonOutlineIcon />}>
                    <FormField label="사번" name="empno" {...field("empno")} readOnly={mode === "edit"} />
                    <FormField label="이름" name="name" {...field("name")} />
                    <FormField label="부서" name="deptId" {...field("deptId")} />
                    <Box sx={{ display: { xs: "none", md: "block" } }} />
                    <FormField label="직급" name="jobCd" type="select" options={jobCodes} {...field("jobCd")} />
                    <FormField label="직책" name="positionCd" type="select" options={positionCodes} {...field("positionCd")} />
                    
                    <FormField label="전화번호" name="telNo" type="tel" {...field("telNo")} />
                    <FormField label="휴대번호" name="phoneNo" type="tel" {...field("phoneNo")} />
                    <FormField label="이메일" name="email" type="email" {...field("email")} />
                    <Box sx={{ display: { xs: "none", md: "block" } }} />
                    
                    <FormField label="입사일" name="hireDt" type="date" {...field("hireDt")} />
                    <FormField label="퇴사일" name="retireDt" type="date" {...field("retireDt")} />
                    <FormField label="상태" name="statusCd" {...field("statusCd")} />
                    <Box sx={{ display: { xs: "none", md: "block" } }} />
                    
                    
                    <FormField label="권한" name="role" {...field("role")} />
                </FormSection>

                {/* <FormSection title="조직정보" icon={<ContentCopySharpIcon />}>
                    <FormField label="부서" name="deptId" {...field("deptId")} />
                    <Box sx={{ display: { xs: "none", md: "block" } }} />
                    <FormField label="직급" name="positionCd" {...field("positionCd")} />
                    <FormField label="직책" name="jobCd" {...field("jobCd")} />
                    <FormField label="권한" name="role" {...field("role")} />
                </FormSection> */}

                {/* <FormSection title="연차/휴가" icon={<EventOutlinedIcon />} /> */}

                <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5 }}>
                    <Button variant="outlined" onClick={onBack} sx={{ minWidth: 100 }}>취소</Button>
                    <Button variant="contained" onClick={() => onSave(form)} disabled={!form.empno.trim()}
                        sx={{ minWidth: 100 }}>저장</Button>
                </Box>
            </Box>
        </Box>
    )
}
