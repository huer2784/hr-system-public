import { Box, TextField, Typography } from "@mui/material";
import { getEmployee, type EmployeeType } from "../../page/employee/employeeApi";
import { useEffect, useId, useRef } from "react";

export type EmployeeSearchValue = 
    Pick<EmployeeType, "empno" | "name"> &
    Partial<Pick<EmployeeType, "deptId" | "positionCd" | "jobCd">>
;

type SearchEmployeeProps = {
    empno: string;
    name: string;
    onEmpChange : (employee : EmployeeSearchValue) => void;
    labelWidth?: number;
    layout?: "search" | "form";
}

export default function SearchEmployee({empno: employeeEmpno, name: employeeName, onEmpChange, labelWidth, layout = "search"} : SearchEmployeeProps) {
    const id = useId();
    const lastSearchEmpno = useRef("");

    useEffect(() => {
        lastSearchEmpno.current = "";
    }, [employeeEmpno]);

    const handleChange = (event : React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        onEmpChange({
            empno: event.target.value,
            name: "",
        });
    }


    /*
    사원번호 이벤트
    */

    const handleBlur = async () => {
        const empno = employeeEmpno.trim();
        if(!empno) {
            const next = {
                empno : "",
                name : ""
            };

            onEmpChange(next);

            return;
        }

        if (empno.length !== 8) return;

        if(lastSearchEmpno.current === empno) return;

        lastSearchEmpno.current = empno;

        try{
            const employee = await getEmployee({empno});

            if(!employee?.empno) {
                alert("해당하는 직원이 없습니다.");
                const next = {
                    empno : empno,
                    name : ""
                };

                onEmpChange(next);
                
                return;
            }

            const next = {
                empno : empno,
                name : employee?.name ?? "",
                deptId : employee.deptId,
                positionCd: employee.positionCd,
                jobCd: employee.jobCd,
            };

            onEmpChange(next);
        } catch (error) {
            lastSearchEmpno.current = "";
            console.log("error : "+error);

            alert("직원 조회 중 오류가 발생하였습니다.");
        }

    };

    if (layout === "form") {
        return (
            <>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, minWidth: 0 }}>
                    <Box component="label" htmlFor={`${id}-empno`} sx={{ width: 90, flexShrink: 0, textAlign: "right" }}>사번</Box>
                    <TextField id={`${id}-empno`} name="empno" size="small" fullWidth value={employeeEmpno}
                        onChange={handleChange} onBlur={handleBlur} slotProps={{ htmlInput: { maxLength: 8 } }} />
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, minWidth: 0 }}>
                    <Box component="label" htmlFor={`${id}-name`} sx={{ width: 90, flexShrink: 0, textAlign: "right" }}>이름</Box>
                    <TextField id={`${id}-name`} name="name" size="small" fullWidth value={employeeName}
                        slotProps={{ htmlInput: { readOnly: true } }}
                        sx={{
                            "& .MuiOutlinedInput-root": { bgcolor: "action.hover" },
                            "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                borderColor: "rgba(0, 0, 0, 0.23)",
                                borderWidth: 1,
                            },
                        }} />
                </Box>
            </>
        );
    }

    return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: labelWidth === undefined ? 4 : 0 }}>
                <Typography sx={{ minWidth: labelWidth ?? 60, width: labelWidth, flexShrink: 0, textAlign: 'right', mr: 2, whiteSpace: 'nowrap', fontWeight: 600, fontSize: 22, pr: labelWidth === undefined ? 2 : 0 }}>조직원</Typography>
                <TextField
                    size="small"
                    placeholder="사번"
                    name="empno"
                    value={employeeEmpno}
                    onChange={(event) => {handleChange(event)}}
                    onBlur={handleBlur}
                    slotProps={{ htmlInput: { 'aria-label': '사번', maxLength: 8 } }}
                    sx={{ width: 120 }}
                />
                <TextField
                    size="small"
                    // placeholder="이름"
                    name="name"
                    value={employeeName}
                    disabled
                    slotProps={{ htmlInput: { 'aria-label': '이름' } }}
                    sx={{ 
                        width: 120, 
                        '& .MuiOutlinedInput-root': {
                            bgcolor: 'action.hover',
                        },
                        '& .MuiInputBase-input.Mui-disabled': {
                            WebkitTextFillColor: 'currentColor',
                            color: 'text.primary',
                        },
                    }}
                />
            </Box>
    )
}
