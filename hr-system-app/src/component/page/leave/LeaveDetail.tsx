import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { useId, useState } from "react";
import dayjs from "dayjs";
import DateField from "../../element/DateField";
import type { LeaveType } from "./leaveApi";
import LeaveApprovalLineDialog from "./LeaveApprovalLineDialog";
import type { ApprovalLineDetailType } from "../approvalLine/approvalLineApi";

export type LeaveDetailForm = Pick<LeaveType, "typeCd" | "leaveStrDt" | "leaveFinDt" | "reason"> & {
    approvalLineId: number | null;
    statusCd: string;
};

type LeaveDetailProps = {
    open: boolean;
    mode: "new" | "edit";
    leave: LeaveType | null;
    onClose: () => void;
    onSave?: (form: LeaveDetailForm) => void;
};

const rowSx = { display: "flex", alignItems: "center", gap: 2, minWidth: 0 };
const labelSx = { width: 90, flexShrink: 0, whiteSpace: "nowrap", textAlign: "right" };

export default function LeaveDetail({ open, mode, leave, onClose, onSave }: LeaveDetailProps) {
    const id = useId();
    const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
    const [approvalLineName, setApprovalLineName] = useState(mode === "edit" ? leave?.approvalName ?? "" : "");
    const [approvalLineDetails, setApprovalLineDetails] = useState<ApprovalLineDetailType[]>(() =>
        mode === "edit" ? [...(leave?.lineDetail ?? [])].sort((a, b) => (a.lineOrder ?? 0) - (b.lineOrder ?? 0)) : []);
    const [form, setForm] = useState<LeaveDetailForm>(() => ({
        typeCd: mode === "edit" ? leave?.typeCd || "01" : "01",
        leaveStrDt: mode === "edit" ? leave?.leaveStrDt ?? "" : "",
        leaveFinDt: mode === "edit" ? leave?.leaveFinDt ?? "" : "",
        reason: mode === "edit" ? leave?.reason ?? "" : "",
        approvalLineId: mode === "edit" ? leave?.approvalLineId ?? null : null,
        statusCd: mode === "edit" ? leave?.statusCd || "01" : "01",
    }));

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby={`${id}-title`}>
            <Box>
                <DialogTitle id={`${id}-title`}>{mode === "new" ? "휴가 등록" : "휴가 수정"}</DialogTitle>
                <DialogContent dividers>
                    <Box sx={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 2.5, py: 1 }}>
                        <Box sx={rowSx}>
                            <Box component="label" htmlFor={`${id}-typeCd`} sx={labelSx}>휴가종류</Box>
                            <TextField id={`${id}-typeCd`} name="typeCd" select size="small" fullWidth value={form.typeCd}
                                onChange={event => setForm(prev => ({ ...prev, typeCd: event.target.value }))}>
                                <MenuItem value="01">연차</MenuItem>
                                <MenuItem value="02">반차</MenuItem>
                                <MenuItem value="03">반반차</MenuItem>
                            </TextField>
                        </Box>
                        <Box sx={rowSx}>
                            <Box component="span" sx={labelSx}>휴가기간</Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", minWidth: 0 }}>
                                <DateField name="strDt" value={form.leaveStrDt ? dayjs(form.leaveStrDt) : null}
                                    onChange={value => setForm(prev => ({ ...prev, leaveStrDt: value?.isValid() ? value.format("YYYYMMDD") : "" }))} />
                                <Box component="span">-</Box>
                                <DateField name="finDt" value={form.leaveFinDt ? dayjs(form.leaveFinDt) : null}
                                    onChange={value => setForm(prev => ({ ...prev, leaveFinDt: value?.isValid() ? value.format("YYYYMMDD") : "" }))} />
                            </Box>
                        </Box>
                        <Box sx={rowSx}>
                            <Box component="label" htmlFor={`${id}-reason`} sx={labelSx}>사유</Box>
                            <TextField id={`${id}-reason`} name="reason" size="small" fullWidth multiline minRows={3} value={form.reason}
                                onChange={event => setForm(prev => ({ ...prev, reason: event.target.value }))} />
                        </Box>
                        <Box sx={rowSx}>
                            <Box component="span" sx={labelSx}>결재선</Box>
                            <Box sx={{ display: "flex", alignItems: "stretch", flex: 1, minWidth: 0 }}>
                                <IconButton type="button" size="small" aria-label="결재선 검색"
                                    onClick={() => setApprovalDialogOpen(true)}
                                    sx={{ width: 40, flexShrink: 0, border: "1px solid", borderColor: "divider" }}>
                                    <SearchIcon fontSize="small" />
                                </IconButton>
                                <Box inert sx={{ flex: 1, minWidth: 0, cursor: "default" }}>
                                    <TextField id={`${id}-approvalLine`} size="small" fullWidth
                                        placeholder="결재선 선택" value={approvalLineName} disabled
                                        slotProps={{
                                            input: { readOnly: true },
                                            htmlInput: { disabled: true, tabIndex: -1, 'aria-label': '선택한 결재선' },
                                        }}
                                        sx={{
                                            pointerEvents: "none",
                                            '& .MuiOutlinedInput-root': { bgcolor: 'action.hover' },
                                            '& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                                                borderColor: 'divider', borderLeft: 0,
                                            },
                                            '& .MuiInputBase-input.Mui-disabled': {
                                                WebkitTextFillColor: 'currentColor', color: 'text.primary',
                                            },
                                        }} />
                                </Box>
                            </Box>
                        </Box>
                        {approvalLineDetails.length > 0 && (
                            <TableContainer sx={{ ml: "106px", mt: -1.5, width: "auto", maxHeight: 165, overflowY: "auto", border: "1px solid", borderColor: "divider" }}>
                                <Table size="small" stickyHeader aria-label="선택한 결재 순서" sx={{
                                    '& .MuiTableCell-root': { fontSize: 16, height: 40, boxSizing: "border-box", py: 0, textAlign: "center", borderColor: "divider" },
                                    '& .MuiTableCell-head': { bgcolor: "grey.100" },
                                    '& .MuiTableCell-root:first-of-type': { width: 48, px: 1, whiteSpace: "nowrap", borderRight: "1px solid", borderRightColor: "divider" },
                                    '& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root': { borderBottom: 0 },
                                }}>
                                    <TableHead sx={{ bgcolor: "action.hover" }}>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 600 }}>순번</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>이름</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {approvalLineDetails.map((detail, index) => (
                                            <TableRow key={`${detail.lineOrder}-${detail.empno}-${index}`}>
                                                <TableCell>{detail.lineOrder ?? index + 1}</TableCell>
                                                <TableCell>{detail.name || detail.empno || "-"}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                        <Box sx={rowSx}>
                            <Box component="label" htmlFor={`${id}-statusCd`} sx={labelSx}>상태</Box>
                            <TextField id={`${id}-statusCd`} name="statusCd" select size="small" sx={{ width: 100 }} value={form.statusCd}
                                onChange={event => setForm(prev => ({ ...prev, statusCd: event.target.value }))}>
                                <MenuItem value="01">신청</MenuItem>
                                <MenuItem value="02">결재</MenuItem>
                                <MenuItem value="03">반려</MenuItem>
                                <MenuItem value="04">취소</MenuItem>
                            </TextField>
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
                    <Button variant="outlined" onClick={onClose}>취소</Button>
                    <Button variant="contained" onClick={() => onSave?.(form)} disabled={!onSave}>저장</Button>
                </DialogActions>
            </Box>
            <LeaveApprovalLineDialog open={approvalDialogOpen} onClose={() => setApprovalDialogOpen(false)}
                onSelect={line => {
                    setForm(prev => ({ ...prev, approvalLineId: line.approvalLineId }));
                    setApprovalLineName(line.approvalName ?? "");
                    setApprovalLineDetails([...(line.lineDetail ?? [])].sort((a, b) => (a.lineOrder ?? 0) - (b.lineOrder ?? 0)));
                    setApprovalDialogOpen(false);
                }} />
        </Dialog>
    );
}
