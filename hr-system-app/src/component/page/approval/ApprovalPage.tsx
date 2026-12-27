import { Alert, Box, Button, Checkbox, TextField, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useId, useState } from "react";
import GridCommon from "../../element/GridCommon";
import { useSession } from "../../../context/SessionContext";
import { useQuery } from "@tanstack/react-query";
import { getApprovalList, updateApproval, type ApprovalType } from "./approvalApi";
import { useAppMutation } from "../../../util/useAppMutation";
import ApprovalDialog from "./ApprovalDialog";

export default function ApprovalPage() {
    const commentId = useId();
    const [comment, setComment] = useState("");
    const { sessionUser } = useSession();
    
    const queryKey = ["approvalList", sessionUser.empno] as const;

    const { data = [], error } = useQuery({
        queryKey,
        queryFn: () => getApprovalList(sessionUser.empno),
        enabled: !!sessionUser.empno, //자동조회
        retry: false, //조회 요청이 실패했을 때 자동으로 재시도하지 않는다
        meta: { showLoading: true },
    });

    //checkbox setting
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [detailApprovalId, setDetailApprovalId] = useState<number | null>(null);
    const rows = data;
    const selectedCount = rows.filter(row => selectedIds.includes(row.approvalId)).length;
    const allSelected = rows.length > 0 && selectedCount === rows.length;
    
    const columns: GridColDef<ApprovalType>[] = [
        {
            field: "selection",
            headerName: "선택",
            width: 100,
            sortable: false,
            filterable: false,
            renderHeader: () => (
                <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Checkbox
                        size="small"
                        checked={allSelected}
                        indeterminate={selectedCount > 0 && !allSelected}
                        disabled={rows.length === 0}
                        onChange={(_, checked) => setSelectedIds(checked ? rows.map(row => row.approvalId) : [])}
                        slotProps={{ input: { "aria-label": "결재 전체 선택" } }}
                    />
                    {/* 선택 */}
                </Box>
            ),
            renderCell: ({ row }) => (
                <Checkbox
                    size="small"
                    checked={selectedIds.includes(row.approvalId)}
                    onClick={event => event.stopPropagation()}
                    onChange={(_, checked) => setSelectedIds(previous => checked
                        ? [...previous, row.approvalId]
                        : previous.filter(id => id !== row.approvalId))}
                    slotProps={{ input: { "aria-label": `${row.title ?? "결재"} 선택` } }}
                />
            ),
        },
        { field: "title", headerName: "사유", flex: 1, minWidth: 220 },
        { field: "requesterName", headerName: "담당자", width: 130 },
        { field: "typeCd", headerName: "유형", width: 130 },
        {
            field: "requestDttm",
            headerName: "신청일",
            width: 230,
            valueFormatter: (value: string | null) => value?.replace(
                /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/,
                "$1-$2-$3 $4:$5:$6",
            ) ?? "",
        },
    ];

    const saveMutation = useAppMutation({
        mutationFn: updateApproval,
        queryKey: ["approvalList"],
        onSuccess: () => {
            setSelectedIds([]);
            setComment("");
        },
    });
    
    //승인(02), 반려(03) 버튼처리 
    const handleApprovalClick = (statusCd: string) => {
        if (!comment.trim()) {
            alert("결재의견을 입력하세요");
            return;
        }

        const selectedRows = rows
            .filter(row => selectedIds.includes(row.approvalId))
            .map(row => ({ approvalId: row.approvalId, statusCd, comment }));

        saveMutation.mutate(selectedRows);

    }

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, height: "100%", minHeight: 0 }}>
            <Typography component="h1" sx={{ fontWeight: 600, fontSize: 22, whiteSpace: "nowrap" }}>
                결재함
            </Typography>
            {error && <Alert severity="error">결재 목록 조회 중 오류가 발생하였습니다.</Alert>}
            <GridCommon
                rows={rows}
                getRowId={row => row.approvalId}
                onRowClick={({ row }) => setDetailApprovalId(row.approvalId)}
                columns={columns}
                hidePagination
                disableHeaderOptions
            />
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1, flexShrink: 0 }}>
                <Typography component="label" htmlFor={commentId} sx={{ fontWeight: 600 }}>
                    결재의견
                </Typography>
                <TextField
                    id={commentId}
                    value={comment}
                    onChange={event => setComment(event.target.value)}
                    fullWidth
                    multiline
                    minRows={3}
                    size="small"
                />
            </Box>
            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, flexShrink: 0 }}>
                <Button variant="outlined" color="error" disabled={selectedCount === 0} onClick={() => handleApprovalClick("03")}>반려</Button>
                <Button variant="contained" disabled={selectedCount === 0} onClick={() => handleApprovalClick("02")}>승인</Button>
            </Box>
            <ApprovalDialog
                approval={rows.find(row => row.approvalId === detailApprovalId) ?? null}
                onClose={() => setDetailApprovalId(null)}
            />
        </Box>
    );
}
