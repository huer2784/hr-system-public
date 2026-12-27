import { Alert, Box, Button, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import GridCommon from "../../../element/GridCommon";
import { useAppMutation } from "../../../../util/useAppMutation";
import RoleDetail, { type RoleDetailMode } from "./RoleDetail";
import { deleteRole, getRoleList, roleListQueryKey, type RoleType } from "./roleApi";

export default function RolePage() {
    const [detail, setDetail] = useState<RoleDetailMode | null>(null);
    const { data = [], error } = useQuery({
        queryKey: roleListQueryKey,
        queryFn: getRoleList,
        retry: false,
        meta: { showLoading: true },
    });

    const deleteMutation = useAppMutation({
        mutationFn: deleteRole,
        queryKey: roleListQueryKey,
    });

    const columns: GridColDef<RoleType>[] = [
        { field: "roleId", headerName: "코드", minWidth: 120, flex: 1 },
        { field: "roleNm", headerName: "권한", minWidth: 150, flex: 1 },
        { field: "description", headerName: "설명", minWidth: 200, flex: 2 },
        {
            field: "delete",
            headerName: "삭제",
            width: 80,
            sortable: false,
            filterable: false,
            resizable: false,
            renderCell: ({ row }) => (
                <Button
                    size="small"
                    color="error"
                    aria-label={`${row.roleNm ?? row.roleId} 삭제`}
                    disabled={deleteMutation.isPending}
                    onClick={(event) => {
                        event.stopPropagation();
                        if (window.confirm("역할을 삭제하시겠습니까?")) {
                            deleteMutation.mutate(row.roleId);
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
                <Typography component="h1" sx={{ fontWeight: 600, fontSize: 22 }}>역할관리</Typography>
                <Button variant="contained" onClick={() => setDetail({ mode: "new" })}>등록</Button>
            </Box>
            {error && <Alert severity="error">역할 조회 중 오류가 발생하였습니다.</Alert>}
            <GridCommon
                rows={data}
                getRowId={(row) => row.roleId}
                columns={columns}
                onRowClick={({ row }) => setDetail({ mode: "edit", row })}
                hidePagination
            />
            {detail && <RoleDetail {...detail} onClose={() => setDetail(null)} />}
        </Box>
    );
}
