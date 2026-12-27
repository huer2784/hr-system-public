import {
    Button, Dialog, DialogActions, DialogContent, DialogTitle,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from "@mui/material";
import { useId } from "react";
import { formatApprovalStatus, type ApprovalType } from "./approvalApi";

type ApprovalDialogProps = {
    approval: Pick<ApprovalType, "title" | "lineDetail"> | null;
    onClose: () => void;
};

export default function ApprovalDialog({ approval, onClose }: ApprovalDialogProps) {
    const titleId = useId();
    const details = [...(approval?.lineDetail ?? [])]
        .sort((a, b) => (a.lineOrder ?? 0) - (b.lineOrder ?? 0));

    return (
        <Dialog open={approval !== null} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby={titleId}>
            <DialogTitle id={titleId}>결재 상세</DialogTitle>
            <DialogContent dividers>
                <Typography sx={{ mb: 1.5, fontWeight: 600 }}>{approval?.title || "결재선"}</Typography>
                {details.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">등록된 결재자가 없습니다.</Typography>
                ) : (
                    <TableContainer sx={{ maxHeight: 165, overflowY: "auto", border: "1px solid", borderColor: "divider" }}>
                        <Table size="small" stickyHeader aria-label="결재 순서" sx={{
                            "& .MuiTableCell-root": { fontSize: 16, height: 40, py: 0, textAlign: "center", borderColor: "divider" },
                            "& .MuiTableCell-head": { bgcolor: "grey.100", fontWeight: 600 },
                            "& .MuiTableCell-root:first-of-type": { width: 48, px: 1, whiteSpace: "nowrap", borderRight: "1px solid", borderRightColor: "divider" },
                            "& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root": { borderBottom: 0 },
                        }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell>순번</TableCell>
                                    <TableCell>결재자</TableCell>
                                    <TableCell>상태</TableCell>
                                    <TableCell>처리일시</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {details.map((detail, index) => (
                                    <TableRow key={detail.lineOrder ?? index}>
                                        <TableCell>{detail.lineOrder ?? index + 1}</TableCell>
                                        <TableCell>
                                            {detail.approverName && detail.approverEmpno
                                                ? `${detail.approverName}(${detail.approverEmpno})`
                                                : detail.approverName || detail.approverEmpno || "-"}
                                        </TableCell>
                                        <TableCell>{formatApprovalStatus(detail.statusCd).trim() || "-"}</TableCell>
                                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                                            {detail.processDttm?.trim().replace(
                                                /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/,
                                                "$1-$2-$3 $4:$5:$6",
                                            ) || "-"}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button variant="outlined" onClick={onClose}>닫기</Button>
            </DialogActions>
        </Dialog>
    );
}
