import { Alert, Box, Button, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import GridCommon from "../../../element/GridCommon";
import { useAppMutation } from "../../../../util/useAppMutation";
import PermissionDetail, { type PermissionDetailMode, type PermissionField } from "./PermissionDetail";
import { deletePermission, getPermissionList, permissionListQueryKey, type PermissionType } from "./permissionApi";

// 값은 서버의 CdUtil 권한 상수와 일치해야 합니다.
const permissionFields = [
    { name: "resourceCd", label: "리소스", options: [
        "EMPLOYEEE",
        "DEPARTMENT",
        "APPOINTMENT",
        "ATTENDANCE",
        "APPROVAL",
        "LEAVE",
    ] },
    { name: "typeCd", label: "유형", options: [
        "MENU",
        "SCREEN",
        "API",
    ] },
    { name: "actionCd", label: "행동", options: [
        "LIST",
        "READ",
        "DETAIL",
        "INSERT",
        "UPDATE",
        "DELETE",
    ] },
] satisfies readonly PermissionField[];

export default function PermissionPage() {
    const [detail, setDetail] = useState<PermissionDetailMode | null>(null);
    const { data = [], error } = useQuery({
        queryKey: permissionListQueryKey,
        queryFn: getPermissionList,
        retry: false,
        meta: { showLoading: true },
    });

    const deleteMutation = useAppMutation({
        mutationFn: deletePermission,
        queryKey: permissionListQueryKey,
    });

    const codeColumns: GridColDef<PermissionType>[] = permissionFields.map(({ name, label }) => ({
        field: name,
        headerName: label,
        flex: 1,
        minWidth: 150,
        align: "center",
        headerAlign: "center",
        valueFormatter: (value: string | null) => value ?? "-",
    }));

    const columns: GridColDef<PermissionType>[] = [
        { field: "description", headerName: "권한명", width: 160 },
        ...codeColumns,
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
                    aria-label={`${row.description ?? "권한"} 삭제`}
                    disabled={row.permissionId == null || deleteMutation.isPending}
                    onClick={(event) => {
                        event.stopPropagation();
                        if (row.permissionId != null && window.confirm("권한을 삭제하시겠습니까?")) {
                            deleteMutation.mutate(row.permissionId);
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
                    권한관리
                </Typography>
                <Button variant="contained" onClick={() => setDetail({ mode: "new" })}>신규등록</Button>
            </Box>
            {error && <Alert severity="error">권한 조회 중 오류가 발생하였습니다.</Alert>}
            <GridCommon
                rows={data}
                getRowId={(row) => row.permissionId!}
                columns={columns}
                onRowClick={({ row }) => setDetail({ mode: "edit", row })}
                hidePagination
            />
            {detail && <PermissionDetail {...detail} fields={permissionFields} onClose={() => setDetail(null)} />}
        </Box>
    );
}
