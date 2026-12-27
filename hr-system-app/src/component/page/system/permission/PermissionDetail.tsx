import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField, Typography } from "@mui/material";
import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { useAppMutation } from "../../../../util/useAppMutation";
import { insertPermission, permissionListQueryKey, updatePermission, type PermissionType } from "./permissionApi";

export type PermissionDetailMode = { mode: "new" } | { mode: "edit"; row: PermissionType };

export type PermissionField = {
    name: "resourceCd" | "typeCd" | "actionCd";
    label: string;
    options: readonly string[];
};

type PermissionDetailProps = PermissionDetailMode & {
    fields: readonly PermissionField[];
    onClose: () => void;
};

const initialPermissionForm: PermissionType = {
    permissionId: null,
    description: "",
    resourceCd: "",
    typeCd: "",
    actionCd: "",
};

export default function PermissionDetail(props: PermissionDetailProps) {
    const { mode, fields, onClose } = props;
    const id = useId();
    const [form, setForm] = useState(mode === "edit" ? props.row : initialPermissionForm);
    const saveMutation = useAppMutation({
        mutationFn: (permission: PermissionType) => permission.permissionId == null
            ? insertPermission(permission)
            : updatePermission(permission.permissionId, permission),
        queryKey: permissionListQueryKey,
        onSuccess: onClose,
    });

    const handleChange = ({ target: { name, value } }: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm(current => ({ ...current, [name]: value }));
    };

    const handleSave = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (saveMutation.isPending) return;

        const description = form.description?.trim();
        if (!description) {
            window.alert("권한명을 입력하세요.");
            return;
        }

        saveMutation.mutate({ ...form, description });
    };

    return (
        <Dialog open onClose={saveMutation.isPending ? undefined : onClose} fullWidth maxWidth="sm" aria-labelledby={`${id}-title`}>
            <DialogTitle id={`${id}-title`}>{mode === "edit" ? "권한 수정" : "권한 등록"}</DialogTitle>
            <Box component="form" onSubmit={handleSave}>
                <DialogContent dividers>
                    <Box sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "auto minmax(0, 1fr)", sm: "120px minmax(0, 1fr)" },
                        alignItems: "center",
                        gap: 2,
                    }}>
                        <Typography component="label" htmlFor={`${id}-description`}>권한명</Typography>
                        <TextField id={`${id}-description`} name="description" size="small" fullWidth required
                            value={form.description ?? ""} onChange={handleChange} disabled={saveMutation.isPending}
                            slotProps={{ htmlInput: { maxLength: 1000 } }}
                        />
                        {fields.map(({ name, label, options }) => {
                            const value = form[name] ?? "";
                            return (
                                <Box key={name} sx={{ display: "contents" }}>
                                    <Typography id={`${id}-${name}-label`}>{label}</Typography>
                                    <TextField select id={`${id}-${name}`} name={name} size="small" fullWidth required
                                        value={value} onChange={handleChange} disabled={saveMutation.isPending}
                                        slotProps={{ select: { labelId: `${id}-${name}-label` } }}
                                    >
                                        {value && !options.includes(value) && (
                                            <MenuItem value={value}>{value}</MenuItem>
                                        )}
                                        {options.map(option => (
                                            <MenuItem key={option} value={option}>{option}</MenuItem>
                                        ))}
                                    </TextField>
                                </Box>
                            );
                        })}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
                    <Button variant="outlined" onClick={onClose} disabled={saveMutation.isPending}>취소</Button>
                    <Button variant="contained" type="submit" disabled={saveMutation.isPending}>저장</Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}
