import type { GridColDef } from "@mui/x-data-grid";
import { useSession } from "../../../context/SessionContext";
import { getSubmitList, updateSubmit, type SubmitType } from "./submitApi";
import { Alert, Box, Button, Checkbox, Typography } from "@mui/material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAppMutation } from "../../../util/useAppMutation";
import GridCommon from "../../element/GridCommon";
import ApprovalDialog from "./ApprovalDialog";
import { formatApprovalStatus } from "./approvalApi";

const approvalTypeNames: Readonly<Record<string, string>> = {
    "01": "휴가",
};

export default function SubmitPage () {
    const { sessionUser } = useSession();
    const queryClient = useQueryClient();
    
    const queryKey = ["submitList", sessionUser.empno] as const;

    const { data = [], error } = useQuery({
        queryKey,
        queryFn: () => getSubmitList(sessionUser.empno),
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
    
    const columns: GridColDef<SubmitType>[] = [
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
        {
            field: "typeCd",
            headerName: "유형",
            width: 130,
            valueFormatter: (value: SubmitType["typeCd"]) => value == null ? "" : approvalTypeNames[value] ?? value,
        },
        {
            field: "statusCd",
            headerName: "상태",
            width: 130,
            valueFormatter: formatApprovalStatus,
        },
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
        mutationFn: updateSubmit,
        queryKey: ["approvalList"],
        onSuccess: async () => {
            setSelectedIds([]);
            await queryClient.invalidateQueries({ queryKey });
        },
    });
    
    //취소(04) 버튼처리 
    const handleSubmitClick = (statusCd: string) => {

        const selectedRows = rows
            .filter(row => selectedIds.includes(row.approvalId))
            .map(row => ({ approvalId: row.approvalId, statusCd }));

        saveMutation.mutate(selectedRows);

    }

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, height: "100%", minHeight: 0 }}>
            <Typography component="h1" sx={{ fontWeight: 600, fontSize: 22, whiteSpace: "nowrap" }}>
                상신함
            </Typography>
            {error && <Alert severity="error">상신 목록 조회 중 오류가 발생하였습니다.</Alert>}
            <GridCommon
                rows={rows}
                getRowId={row => row.approvalId}
                onRowClick={({ row }) => setDetailApprovalId(row.approvalId)}
                columns={columns}
                hidePagination
                disableHeaderOptions
            />
            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, flexShrink: 0 }}>
                <Button variant="outlined" color="error" disabled={selectedCount === 0} onClick={() => handleSubmitClick("04")}>취소</Button>
            </Box>
            <ApprovalDialog
                approval={rows.find(row => row.approvalId === detailApprovalId) ?? null}
                onClose={() => setDetailApprovalId(null)}
            />
        </Box>
    );
}
