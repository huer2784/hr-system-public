import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from "@mui/material";
import { DataGrid, type GridColDef, type GridRowSelectionModel } from "@mui/x-data-grid";
import { useQuery } from "@tanstack/react-query";
import { useId, useMemo, useState, type ChangeEvent } from "react";
import { useAppMutation } from "../../../../util/useAppMutation";
import { getPermissionList, permissionListQueryKey, type PermissionType } from "../permission/permissionApi";
import { insertRole, roleListQueryKey, updateRole, type RoleType } from "./roleApi";

export type RoleDetailMode = { mode: "new" } | { mode: "edit"; row: RoleType };

type RoleDetailProps = RoleDetailMode & { onClose: () => void };

const initialRoleForm: RoleType = {
    roleId: "",
    roleNm: "",
    description: "",
    statusCd: null,
    permissions: [],
};

const getPermissionId = ({ permissionId }: PermissionType) => {
    if (permissionId == null) {
        throw new Error("권한 ID가 없습니다.");
    }
    return permissionId;
};
const hasPermissionId = (row: PermissionType) => row.permissionId != null;

const permissionCodeColumns: GridColDef<PermissionType>[] = [
    { field: "resourceCd", headerName: "리소스", flex: 1, minWidth: 120 },
    { field: "typeCd", headerName: "유형", flex: 1, minWidth: 100 },
    { field: "actionCd", headerName: "행동", flex: 1, minWidth: 100 },
];
const permissionPickerColumns: GridColDef<PermissionType>[] = [
    { field: "permissionId", headerName: "코드", width: 85 },
    { field: "description", headerName: "권한명", flex: 2, minWidth: 150 },
    ...permissionCodeColumns,
];
const permissionGridLocaleText = { noRowsLabel: "조회된 결과가 없습니다" };

type PermissionPickerProps = {
    permissions: PermissionType[];
    onClose: () => void;
    onConfirm: (permissions: PermissionType[]) => void;
};

function PermissionPicker({ permissions, onClose, onConfirm }: PermissionPickerProps) {
    const id = useId();
    const [selection, setSelection] = useState<GridRowSelectionModel>(() => ({
        type: "include",
        ids: new Set(permissions.map(getPermissionId)),
    }));
    const { data = [], isPending, isError } = useQuery({
        queryKey: permissionListQueryKey,
        queryFn: getPermissionList,
        retry: false,
    });
    const rows = data.filter(hasPermissionId);

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="md" aria-labelledby={id}>
            <DialogTitle id={id}>권한 선택</DialogTitle>
            <DialogContent dividers>
                {isError && <Alert severity="error" sx={{ mb: 2 }}>권한 조회 중 오류가 발생하였습니다.</Alert>}
                <Box sx={{ height: 360 }}>
                    <DataGrid
                        rows={rows}
                        columns={permissionPickerColumns}
                        getRowId={getPermissionId}
                        loading={isPending}
                        // 조회한 전체 행을 그리드에서 잘라내지 않고 표시합니다.
                        paginationMode="server"
                        rowCount={rows.length}
                        hideFooter
                        checkboxSelection
                        checkboxColDef={{ headerName: "선택", width: 64 }}
                        disableRowSelectionOnClick
                        disableRowSelectionExcludeModel
                        keepNonExistentRowsSelected
                        rowSelectionModel={selection}
                        onRowSelectionModelChange={setSelection}
                        localeText={permissionGridLocaleText}
                    />
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
                <Button variant="outlined" onClick={onClose}>닫기</Button>
                <Button
                    variant="contained"
                    disabled={isPending || isError}
                    onClick={() => onConfirm(rows.filter((row) => selection.ids.has(getPermissionId(row))))}
                >
                    확인
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default function RoleDetail(props: RoleDetailProps) {
    const { mode, onClose } = props;
    const id = useId();
    const [form, setForm] = useState(mode === "edit" ? props.row : initialRoleForm);
    const [pickerOpen, setPickerOpen] = useState(false);
    const permissions = (form.permissions ?? []).filter(hasPermissionId);
    const saveMutation = useAppMutation({
        mutationFn: (role: RoleType) => props.mode === "edit"
            ? updateRole(props.row.roleId, role)
            : insertRole(role),
        queryKey: roleListQueryKey,
        onSuccess: onClose,
    });
    const mappedPermissionColumns = useMemo<GridColDef<PermissionType>[]>(() => [
        ...permissionCodeColumns,
        { field: "description", headerName: "설명", flex: 2, minWidth: 150 },
        {
            field: "delete",
            headerName: "삭제",
            width: 80,
            align: "center",
            headerAlign: "center",
            sortable: false,
            filterable: false,
            resizable: false,
            renderCell: ({ row, tabIndex }) => (
                <Button
                    type="button"
                    size="small"
                    color="error"
                    tabIndex={tabIndex}
                    aria-label={`${row.description ?? row.permissionId} 권한 매핑 삭제`}
                    disabled={saveMutation.isPending}
                    onClick={() => setForm(current => ({
                        ...current,
                        permissions: (current.permissions ?? []).filter(permission => permission.permissionId !== row.permissionId),
                    }))}
                >
                    삭제
                </Button>
            ),
        },
    ], [saveMutation.isPending]);

    const handleChange = ({ target: { name, value } }: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm(current => ({ ...current, [name]: value }));
    };

    const handleSave = () => {
        if (saveMutation.isPending || pickerOpen) return;

        const roleId = form.roleId.trim();
        const roleNm = form.roleNm?.trim();
        if (!roleId || !roleNm) {
            window.alert("역할코드와 역할명을 입력하세요.");
            return;
        }

        saveMutation.mutate({
            ...form,
            roleId: mode === "edit" ? props.row.roleId : roleId,
            roleNm,
            description: form.description?.trim() ?? "",
            permissions,
        });
    };

    return (
        <>
            <Dialog open onClose={saveMutation.isPending || pickerOpen ? undefined : onClose} fullWidth maxWidth="md" aria-labelledby={`${id}-title`}>
                <DialogTitle id={`${id}-title`}>{mode === "edit" ? "역할 수정" : "역할 등록"}</DialogTitle>
                <DialogContent dividers>
                    <Box sx={{ display: "grid", gridTemplateColumns: "100px minmax(0, 1fr)", alignItems: "center", gap: 2 }}>
                        <Typography component="label" htmlFor={`${id}-roleId`}>역할코드</Typography>
                        <TextField id={`${id}-roleId`} name="roleId" size="small" fullWidth required
                            value={form.roleId} onChange={handleChange} disabled={saveMutation.isPending || mode === "edit"}
                            slotProps={mode === "edit" ? {
                                input: { readOnly: true },
                                htmlInput: { tabIndex: -1 },
                            } : undefined}
                            sx={mode === "edit" ? {
                                pointerEvents: "none",
                                "& .MuiOutlinedInput-root": { bgcolor: "action.hover" },
                                "& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline": {
                                    borderColor: "divider",
                                },
                                "& .MuiInputBase-input.Mui-disabled": {
                                    WebkitTextFillColor: "currentColor",
                                    color: "text.primary",
                                },
                            } : undefined}
                        />
                        <Typography component="label" htmlFor={`${id}-roleNm`}>역할명</Typography>
                        <TextField id={`${id}-roleNm`} name="roleNm" size="small" fullWidth required
                            value={form.roleNm ?? ""} onChange={handleChange} disabled={saveMutation.isPending}
                        />
                        <Typography component="label" htmlFor={`${id}-description`}>설명</Typography>
                        <TextField id={`${id}-description`} name="description" size="small" fullWidth multiline minRows={3} maxRows={6}
                            value={form.description ?? ""} onChange={handleChange} disabled={saveMutation.isPending}
                        />
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2, mb: 1 }}>
                        <Button variant="outlined" onClick={() => setPickerOpen(true)} disabled={saveMutation.isPending}>추가</Button>
                    </Box>
                    <Box sx={{ height: 250 }}>
                        <DataGrid
                            rows={permissions}
                            columns={mappedPermissionColumns}
                            getRowId={getPermissionId}
                            disableRowSelectionOnClick
                            hideFooter={permissions.length <= 100}
                            localeText={permissionGridLocaleText}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
                    <Button variant="outlined" onClick={onClose} disabled={saveMutation.isPending}>취소</Button>
                    <Button variant="contained" onClick={handleSave} disabled={saveMutation.isPending}>저장</Button>
                </DialogActions>
            </Dialog>
            {pickerOpen && (
                <PermissionPicker
                    permissions={permissions}
                    onClose={() => setPickerOpen(false)}
                    onConfirm={(selected) => {
                        setForm(current => ({ ...current, permissions: selected }));
                        setPickerOpen(false);
                    }}
                />
            )}
        </>
    );
}
