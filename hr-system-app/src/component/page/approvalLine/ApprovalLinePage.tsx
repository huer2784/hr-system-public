import { Alert, Box, Button, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useState } from "react";
import ApprovalLineDetail from "./ApprovalLineDetail";
import GridCommon from "../../element/GridCommon";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "../../../context/SessionContext";
import { useAppMutation } from "../../../util/useAppMutation";
import { deleteApprovalLine, getApprovalLineList, type ApprovalLineType } from "./approvalLineApi";

export default function ApprovalLinePage() {
    const { sessionUser } = useSession();
    const [detail, setDetail] = useState<{ mode: "new" } | { mode: "edit"; row: ApprovalLineType } | null>(null);
    const empno = sessionUser.empno?.trim() || undefined;
    const deptId = sessionUser.deptId?.trim() || undefined;
    const queryKey = ["approvalLineList", empno, deptId] as const;

    const { data = [], error } = useQuery({
        queryKey,
        queryFn: () => getApprovalLineList(empno, deptId),
        enabled: Boolean(empno || deptId), //자동조회
        retry: false, //조회 요청이 실패했을 때 자동으로 재시도하지 않는다
        meta: { showLoading: true },
    });

    const deleteMutation = useAppMutation({
        mutationFn: deleteApprovalLine,
        queryKey,
    });

    const columns: GridColDef<ApprovalLineType>[] = [
        {
            field: "approvalName",
            headerName: "결재명",
            flex: 1,
            minWidth: 180,
        },
        {
            field: "statusCd",
            headerName: "상태",
            width: 100,
            align: "center",
            headerAlign: "center",
            valueFormatter: (value: ApprovalLineType["statusCd"]) => {
                if (value === "01") return "사용";
                if (value === "02") return "미사용";
                return value ?? "-";
            },
        },
        {
            field: "delete",
            headerName: "삭제",
            width: 80,
            align: "center",
            headerAlign: "center",
            sortable: false,
            filterable: false,
            resizable: false,
            renderCell: ({ row }) => (
                <Button
                    size="small"
                    color="error"
                    aria-label={`${row.approvalName ?? "결재선"} 삭제`}
                    disabled={row.approvalLineId == null || deleteMutation.isPending}
                    onClick={(event) => {
                        event.stopPropagation();
                        if (row.approvalLineId != null && window.confirm("결재선을 삭제하시겠습니까?")) {
                            deleteMutation.mutate(row.approvalLineId);
                        }
                    }}
                >
                    삭제
                </Button>
            ),
        },
    ];

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, height: "100%", minHeight: 0 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Typography component="h1" sx={{ fontWeight: 600, fontSize: 22, whiteSpace: "nowrap" }}>
                    결재선관리
                </Typography>
                <Button variant="contained" onClick={() => setDetail({ mode: "new" })}>신규등록</Button>
            </Box>
            {error && <Alert severity="error">결재선 조회 중 오류가 발생하였습니다.</Alert>}
            <GridCommon
                rows={data}
                getRowId={(row) => row.approvalLineId!}
                columns={columns}
                onRowClick={({ row }) => setDetail({ mode: "edit", row })}
                hidePagination
                disableHeaderOptions
            />
            {detail?.mode === "new" && (
                <ApprovalLineDetail mode="new" open onClose={() => setDetail(null)} />
            )}
            {detail?.mode === "edit" && (
                <ApprovalLineDetail mode="edit" row={detail.row} open onClose={() => setDetail(null)} />
            )}
        </Box>
    );
}
