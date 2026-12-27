import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import { useId } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "../../../context/SessionContext";
import { getApprovalLineList, type ApprovalLineType } from "../approvalLine/approvalLineApi";

type LeaveApprovalLineDialogProps = {
    open: boolean;
    onClose: () => void;
    onSelect: (line: ApprovalLineType) => void;
};

export default function LeaveApprovalLineDialog({ open, onClose, onSelect }: LeaveApprovalLineDialogProps) {
    const titleId = useId();
    const { sessionUser } = useSession();
    const empno = sessionUser?.empno;
    const { data: lines = [], error } = useQuery({
        queryKey: ["ApprovalLineList", empno, "01"],
        queryFn: () => getApprovalLineList(empno, undefined, "01"),
        enabled: open && !!empno, // !! 값이 있으면 true : false
        retry: false,
    });

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby={titleId}>
            <DialogTitle id={titleId}>결재선 선택</DialogTitle>
            <DialogContent dividers>
                {     error ? <Typography color="error">결재선 조회 중 오류가 발생했습니다.</Typography>
                    : lines.length === 0 ? <Typography color="text.secondary">사용 가능한 결재선이 없습니다.</Typography>
                    : <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                        {lines.map(line => (
                            <Box component="button" type="button" key={line.approvalLineId}
                                disabled={line.approvalLineId == null} onClick={() => onSelect(line)}
                                sx={{
                                    width: "100%", p: 2, border: "1px solid", borderColor: "divider",
                                    borderRadius: 0, bgcolor: "background.paper", color: "text.primary",
                                    font: "inherit", textAlign: "left", cursor: "pointer",
                                    '&:hover': { bgcolor: "action.hover" },
                                    '&:focus-visible': { outline: "2px solid", outlineColor: "primary.main" },
                                }}>
                                <Typography component="span" sx={{ display: "block", fontWeight: 600 }}>{line.approvalName || "결재선"}</Typography>
                                <Typography component="span" variant="body2" color="text.secondary" sx={{ display: "block", mt: 0.5, fontSize: 13 }}>
                                    {
                                        [...(line.lineDetail ?? [])].sort((a, b) => (a.lineOrder ?? 0) - (b.lineOrder ?? 0))    // 오름차순
                                            .map(detail => detail.name || detail.empno).filter(Boolean).join("  >  ") || "등록된 결재자가 없습니다."
                                    }
                                </Typography>
                            </Box>
                        ))}
                    </Box>}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button variant="outlined" onClick={onClose}>취소</Button>
            </DialogActions>
        </Dialog>
    );
}
