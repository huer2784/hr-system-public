import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, MenuItem, Radio, RadioGroup, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CloseIcon from "@mui/icons-material/Close";
import { useId, useState, type ChangeEvent } from "react";
import SearchDepartment from "../../layout/search/SearchDepartment";
import type { DepartmentType } from "../department/departmentApi";
import { useQuery } from "@tanstack/react-query";
import { getEmployeesByDepartment, type EmployeeType } from "../employee/employeeApi";
import { useSession } from "../../../context/SessionContext";
import { useAppMutation } from "../../../util/useAppMutation";
import { saveApprovalLineDtail, type ApprovalLineDetailType, type ApprovalLineType } from "./approvalLineApi";

type ApprovalLineDetailProps = {
    open: boolean;
    onClose: () => void;
} & ({ mode: "new" } | { mode: "edit"; row: ApprovalLineType });

const initialApprovalLineForm: ApprovalLineType = {
    approvalLineId: null,
    approvalLineType: "01",
    deptId: null,
    deptNm: null,
    empno: null,
    name: null,
    approvalName: "",
    statusCd: "01",
    lineDetail: null,
};

export default function ApprovalLineDetail(props: ApprovalLineDetailProps) {
    const { open, onClose, mode } = props;
    const row = props.mode === "edit" ? props.row : null;
    const id = useId();
    const { sessionUser } = useSession();
    const [deptId, setDeptId] = useState<string | null>(null);

    const [approvalLineForm, setApprovalLineForm] = useState<ApprovalLineType>(row ?? initialApprovalLineForm);
    const [approvalLineDetailsForm, setApprovalLineDetailsForm] =
        useState<ApprovalLineDetailType[]>(() => {
            const details = row?.lineDetail ?? [];
            const sortedDetails = [...details];

            // 오름차순
            sortedDetails.sort((left, right) => {
                const leftOrder = left.lineOrder ?? 0;
                const rightOrder = right.lineOrder ?? 0;

                return leftOrder - rightOrder;
            });

            return sortedDetails;
        });

    const { data: employees = [] } = useQuery({
        queryKey: ["employeesByDepartment", deptId],
        queryFn: () => getEmployeesByDepartment(deptId!),
        enabled: open && deptId !== null,
    });

    // 결재선명, 상태
    const handleFormChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target;
        setApprovalLineForm(form => ({ ...form, [name]: value }));
    };

    // 조직도
    const onDeptClick = (department: DepartmentType) => {
        setDeptId(department.deptId);
    }

    // 사원추가
    const onAddClick = (employee: EmployeeType) => {
        // 중복사번 제외
        if (approvalLineDetailsForm.some(detail => detail.empno === employee.empno)) {
            alert("중복된 결재자입니다.");
            return;
        }

        setApprovalLineDetailsForm(details => [...details, {
            approvalLineDetailId: null,
            lineOrder: details.length + 1,
            empno: employee.empno,
            name: employee.name,
        }]);
    };

    // 결재순서변경
    const moveDetail = (index: number, direction: -1 | 1) => {
        //index : 현재위치, target : 이동할위치
        setApprovalLineDetailsForm(details => {
            const target = index + direction;
            if (target < 0 || target >= details.length) return details;

            const reordered = [...details]; // 얕은복사 -> 배열 안에서 두 직원의 자리만 바꾸면 원본 배열의 순서는 그대로
            [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
            return reordered.map((detail, position) => ({ ...detail, lineOrder: position + 1 }));
        });
    };

    // 결재순서삭제
    const removeDetail = (index: number) => {
        setApprovalLineDetailsForm(details => details
            .filter((_, position) => position !== index)
            .map((detail, position) => ({ ...detail, lineOrder: position + 1 })));
    };

    const handleClose = () => {
        setDeptId(null);
        setApprovalLineForm(initialApprovalLineForm);
        setApprovalLineDetailsForm([]);
        onClose();
    };

    const saveMutation = useAppMutation({
        mutationFn: saveApprovalLineDtail,
        queryKey: ["approvalLineList"],
        onSuccess: handleClose,
    });

    const handleSave = () => {
        const approvalName = approvalLineForm.approvalName?.trim();
        if (!approvalName) {
            window.alert("결재선명을 입력하세요.");
            return;
        }

        const form: ApprovalLineType = {
            ...approvalLineForm,
            approvalName,
            empno: mode === "new" ? sessionUser.empno?.trim() || null : approvalLineForm.empno,
            lineDetail: approvalLineDetailsForm,
        };
        saveMutation.mutate(form);
    };

    return (
        <Dialog open={open} onClose={saveMutation.isPending ? undefined : handleClose} fullWidth maxWidth="lg" aria-labelledby={`${id}-title`}>
            <DialogTitle id={`${id}-title`}>{mode === "edit" ? "결재선 수정" : "결재선"}</DialogTitle>
            <DialogContent dividers>
                <Box sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "auto minmax(0, 1fr)", sm: "120px minmax(0, 1fr)" },
                    alignItems: "center",
                    gap: 2,
                    mb: 2,
                }}>
                    <Typography component="label" htmlFor={`${id}-approval-name`}>
                        결재선명
                    </Typography>
                    <TextField id={`${id}-approval-name`} name="approvalName" size="small" fullWidth
                        value={approvalLineForm.approvalName ?? ""}
                        onChange={handleFormChange}
                        sx={{ maxWidth: 480 }}
                    />
                    <Typography id={`${id}-approval-line-type`}>
                        결재선 유형
                    </Typography>
                    <RadioGroup row name="approvalLineType" value={approvalLineForm.approvalLineType} aria-labelledby={`${id}-approval-line-type`}>
                        <FormControlLabel value="01" control={<Radio size="small" />} label="개인" />
                        <FormControlLabel value="02" control={<Radio size="small" />} label="부서" disabled />
                    </RadioGroup>
                    <Typography id={`${id}-status-label`}>상태</Typography>
                    <TextField select size="small" fullWidth
                        id={`${id}-status`}
                        name="statusCd"
                        value={approvalLineForm.statusCd ?? ""}
                        onChange={handleFormChange}
                        sx={{ maxWidth: 240 }}
                        slotProps={{ select: { labelId: `${id}-status-label` } }}
                    >
                        <MenuItem value="01">사용</MenuItem>
                        <MenuItem value="02">미사용</MenuItem>
                    </TextField>
                </Box>
                <Box sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 0.9fr) minmax(0, 1.6fr)" },
                    gap: 2,
                    minHeight: { md: 480 },
                }}>
                    {/* 조직도 */}
                    <Box component="section" aria-labelledby={`${id}-section-0`} sx={{
                        display: "flex",
                        flexDirection: "column",
                        minWidth: 0,
                        height: { xs: 200, md: 480 },
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1,
                        overflow: "hidden",
                    }}>
                        <Typography id={`${id}-section-0`} component="h2" sx={{
                            px: 2, py: 1.5, fontSize: 18, fontWeight: 600, flexShrink: 0,
                            bgcolor: "action.hover", borderBottom: "1px solid", borderColor: "divider",
                        }}>
                            조직도
                        </Typography>
                        <Box sx={{ flex: 1, minHeight: 0, p: 2, overflow: "auto" }}>
                            <SearchDepartment
                                treeOnly
                                deptId={deptId}
                                title={null}
                                onDeptClick={onDeptClick}
                            />
                        </Box>
                    </Box>

                    {/* 직원목록 */}
                    <Box component="section" aria-labelledby={`${id}-section-1`} sx={{
                        display: "flex",
                        flexDirection: "column",
                        minWidth: 0,
                        height: { xs: 200, md: 480 },
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1,
                        overflow: "hidden",
                    }}>
                        <Typography id={`${id}-section-1`} component="h2" sx={{
                            px: 2, py: 1.5, fontSize: 18, fontWeight: 600, flexShrink: 0,
                            bgcolor: "action.hover", borderBottom: "1px solid", borderColor: "divider",
                        }}>
                            직원 목록
                        </Typography>
                        <Box sx={{ flex: 1, minHeight: 0, p: 2, overflow: "auto" }}>
                            {!deptId ? (
                                <Typography sx={{ fontSize: 14 }} color="text.secondary">조직을 선택해주세요.</Typography>
                            ) : employees.length === 0 ? (
                                <Typography sx={{ fontSize: 14 }} color="text.secondary">해당 부서에 직원이 없습니다.</Typography>
                            ) : employees.map(employee => (
                                <Box key={employee.empno} sx={{ display: "flex", alignItems: "center", gap: 1, py: 1, whiteSpace: "nowrap", borderBottom: "1px solid", borderColor: "divider" }}>
                                    <Typography sx={{ fontSize: 14, minWidth: 70, flexShrink: 0 }}>{employee.name}</Typography>
                                    <Typography sx={{ fontSize: 14, flexShrink: 0 }} color="text.secondary">{employee.empno}</Typography>
                                    <IconButton size="small" aria-label={`${employee.name} 추가`} sx={{ ml: "auto", flexShrink: 0 }} onClick={() => onAddClick(employee)}>
                                        <AddIcon fontSize="small" />
                                    </IconButton>
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    {/* 결재순서 */}
                    <Box component="section" aria-labelledby={`${id}-section-2`} sx={{
                        display: "flex",
                        flexDirection: "column",
                        minWidth: 0,
                        height: { xs: 200, md: 480 },
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1,
                        overflow: "hidden",
                    }}>
                        <Typography id={`${id}-section-2`} component="h2" sx={{
                            px: 2, py: 1.5, fontSize: 18, fontWeight: 600, flexShrink: 0,
                            bgcolor: "action.hover", borderBottom: "1px solid", borderColor: "divider",
                        }}>
                            결재 순서
                        </Typography>
                        <Box sx={{ flex: 1, minHeight: 0, p: 2, overflow: "auto" }}>
                            {approvalLineDetailsForm.map((detail, index) => (
                                <Box key={`${detail.empno}-${index}`} sx={{
                                    display: "flex", alignItems: "center", gap: 1, py: 1,
                                    whiteSpace: "nowrap", borderBottom: "1px solid", borderColor: "divider",
                                }}>
                                    <Typography sx={{ fontSize: 14 }}>{detail.lineOrder}</Typography>
                                    <Typography sx={{ fontSize: 14 }}>{detail.name}</Typography>
                                    <Typography sx={{ fontSize: 14 }} color="text.secondary">{detail.empno}</Typography>
                                    <Box sx={{ display: "flex", ml: "auto" }}>
                                        <IconButton size="small" aria-label={`${detail.name} 위로 이동`} disabled={index === 0} onClick={() => moveDetail(index, -1)}>
                                            <ArrowUpwardIcon fontSize="small" />
                                        </IconButton>
                                        <IconButton size="small" aria-label={`${detail.name} 아래로 이동`} disabled={index === approvalLineDetailsForm.length - 1} onClick={() => moveDetail(index, 1)}>
                                            <ArrowDownwardIcon fontSize="small" />
                                        </IconButton>
                                        <IconButton size="small" aria-label={`${detail.name} 삭제`} onClick={() => removeDetail(index)}>
                                            <CloseIcon fontSize="small" />
                                        </IconButton>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
                <Button variant="outlined" onClick={handleClose} disabled={saveMutation.isPending}>취소</Button>
                <Button variant="contained" onClick={handleSave} disabled={saveMutation.isPending}>저장</Button>
            </DialogActions>
        </Dialog>
    );
}
