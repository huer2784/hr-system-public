import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import CloseIcon from "@mui/icons-material/Close";
import { Alert, Box, Button, IconButton, MenuItem, TextField, Typography } from "@mui/material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useAppMutation } from "../../../../util/useAppMutation";
import { codeDetailQueryKey, codeListQueryKey, getCode, insertCode, updateCode, type CodeDTO, type CodeGroupDTO } from "./codeApi";

export type CodeDetailMode = { mode: "new" } | { mode: "edit"; groupCd: string };

export default function CodeDetail(props: CodeDetailMode & { onBack: () => void }) {
    const groupCd = props.mode === "edit" ? props.groupCd : "";
    const { data, isFetching } = useQuery({
        queryKey: codeDetailQueryKey(groupCd),
        queryFn: () => getCode(groupCd),
        enabled: props.mode === "edit",
        retry: false,
        meta: { showLoading: true },
    });

    if (props.mode === "edit" && !data) {
        if (isFetching) return <Typography sx={{ p: 2 }}>코드 정보를 불러오는 중입니다.</Typography>;
        return (
            <Box>
                <Alert severity="error">코드 상세 조회 중 오류가 발생했습니다.</Alert>
                <Button onClick={props.onBack}>취소</Button>
            </Box>
        );
    }

    return <CodeDetailForm key={groupCd} group={data} onBack={props.onBack} />;
}

function CodeDetailForm({ group, onBack }: { group?: CodeGroupDTO; onBack: () => void }) {
    const isEdit = group !== undefined;
    const [rows, setRows] = useState<{ id: number; detail?: CodeDTO }[]>(() => {
        const details = [...(group?.details ?? [])].sort((a, b) =>
            (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER)
        );
        return details.length ? details.map((detail, id) => ({ id, detail })) : [{ id: 0 }];
    });
    const nextRowId = useRef(rows.length);
    const listRef = useRef<HTMLDivElement>(null);
    const scrollAfterAdd = useRef(false);
    const queryClient = useQueryClient();
    const saveMutation = useAppMutation({
        mutationFn: (form: CodeGroupDTO) => group ? updateCode(group.groupCd, form) : insertCode(form),
        queryKey: codeListQueryKey,
        onSuccess: (_, form) => {
            void queryClient.invalidateQueries({ queryKey: codeDetailQueryKey(form.groupCd) });
            onBack();
        },
    });

    const addRow = () => {
        const id = nextRowId.current++;
        scrollAfterAdd.current = true;
        setRows(previous => [...previous, { id }]);
    };

    useLayoutEffect(() => {
        const list = listRef.current;
        if (!scrollAfterAdd.current || !list) return;

        scrollAfterAdd.current = false;
        if (list.scrollHeight <= list.clientHeight) return;

        list.scrollTop = list.scrollHeight;
    }, [rows]);

    const moveRow = (index: number, direction: -1 | 1) => {
        setRows(rows => {
            const target = index + direction;
            if (target < 0 || target >= rows.length) return rows;
            const next = [...rows];
            [next[index], next[target]] = [next[target], next[index]];
            return next;
        });
    };

    const handleSave = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (saveMutation.isPending) return;

        const fields = new FormData(event.currentTarget);
        const read = (name: string) => String(fields.get(name) ?? "").trim();
        const groupCd = group?.groupCd ?? read("code");
        const details = rows.map(({ id, detail }) => ({
            groupCd,
            code: read(`detail-code-${id}`),
            codeNm: read(`detail-code-name-${id}`),
            useYn: detail ? detail.useYn : "1",
        })).filter(detail => detail.code || detail.codeNm)
            .map((detail, index) => ({ ...detail, sortOrder: index + 1 }));

        saveMutation.mutate({
            groupCd,
            groupNm: read("codeName"),
            useYn: read("status"),
            description: read("description"),
            sortOrder: group?.sortOrder ?? 0,
            details,
        });
    };

    return (
        <Box sx={{ height: "100%", overflow: "auto" }}>
            <Box component="form" onSubmit={handleSave} sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 3 }}>
                <Box component="section" aria-labelledby="code-detail-title" sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 1, bgcolor: "background.paper" }}>
                    <Typography id="code-detail-title" component="h1" sx={{ fontSize: 22, fontWeight: 600, mb: 2 }}>
                       그룹 코드
                    </Typography>
                    <Box sx={{ display: "grid", gridTemplateColumns: "80px minmax(0, 1fr)", alignItems: "center", gap: 2 }}>
                        <Typography component="label" htmlFor="code-group-code">코드</Typography>
                        <TextField
                            id="code-group-code"
                            name="code"
                            size="small"
                            required
                            defaultValue={group?.groupCd ?? ""}
                            disabled={isEdit}
                            slotProps={isEdit ? {
                                input: { readOnly: true },
                                htmlInput: { tabIndex: -1 },
                            } : { htmlInput: { maxLength: 20 } }}
                            sx={{
                                width: "100%",
                                maxWidth: 480,
                                ...(isEdit ? {
                                    pointerEvents: "none",
                                    userSelect: "none",
                                    "& .MuiOutlinedInput-root": { bgcolor: "action.hover" },
                                    "& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "divider",
                                    },
                                    "& .MuiInputBase-input.Mui-disabled": {
                                        WebkitTextFillColor: "currentColor",
                                        color: "text.primary",
                                    },
                                } : {}),
                            }}
                        />
                        <Typography component="label" htmlFor="code-group-name">코드명</Typography>
                        <TextField id="code-group-name" name="codeName" size="small" required defaultValue={group?.groupNm ?? ""}
                            slotProps={{ htmlInput: { maxLength: 200 } }} sx={{ width: "100%", maxWidth: 480 }}
                        />
                        <Typography component="label" id="code-group-status-label" htmlFor="code-group-status">상태</Typography>
                        <TextField id="code-group-status" name="status" select defaultValue={group?.useYn ?? "1"} size="small"
                            slotProps={{ select: { labelId: "code-group-status-label" } }} sx={{ width: "100%", maxWidth: 360 }}
                        >
                            <MenuItem value="1">사용</MenuItem>
                            <MenuItem value="0">미사용</MenuItem>
                        </TextField>
                        <Typography component="label" htmlFor="code-group-description">설명</Typography>
                        <TextField id="code-group-description" name="description" size="small" fullWidth multiline minRows={3} defaultValue={group?.description ?? ""}
                            slotProps={{ htmlInput: { maxLength: 1000 } }} sx={{ gridColumn: "2 / -1" }}
                        />
                    </Box>
                </Box>

                <Box component="section" aria-labelledby="detail-codes-title" sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, overflow: "hidden", bgcolor: "background.paper" }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2, py: 1.5, bgcolor: "action.hover", borderBottom: "1px solid", borderColor: "divider" }}>
                        <Typography id="detail-codes-title" component="h2" sx={{ fontSize: 18, fontWeight: 600 }}>
                            상세코드
                        </Typography>
                        <Button size="small" variant="outlined" onClick={addRow}>행 추가</Button>
                    </Box>
                    <Box ref={listRef} sx={{ p: 2, height: 400, boxSizing: "border-box", overflow: "auto" }}>
                        {rows.map(({ id, detail }, index) => (
                            <Box key={id} sx={{ display: "flex", alignItems: "center", gap: 1, py: 1, minWidth: 375, borderBottom: "1px solid", borderColor: "divider" }}>
                                <Typography aria-label={`순번 ${index + 1}`} sx={{ width: 40, flexShrink: 0, textAlign: "center" }}>
                                    {index + 1}
                                </Typography>
                                <TextField name={`detail-code-${id}`} placeholder="코드" size="small" defaultValue={detail?.code ?? ""}
                                    slotProps={{ htmlInput: { maxLength: 20, "aria-label": `${index + 1}번 코드` } }} sx={{ flex: 1, minWidth: 0 }}
                                />
                                <TextField name={`detail-code-name-${id}`} placeholder="코드명" size="small" defaultValue={detail?.codeNm ?? ""}
                                    slotProps={{ htmlInput: { maxLength: 200, "aria-label": `${index + 1}번 코드명` } }} sx={{ flex: 2, minWidth: 0 }}
                                />
                                <Box sx={{ display: "flex", flexShrink: 0 }}>
                                    <IconButton size="small" aria-label={`${index + 1}번 위로 이동`} disabled={index === 0} onClick={() => moveRow(index, -1)}>
                                        <ArrowUpwardIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton size="small" aria-label={`${index + 1}번 아래로 이동`} disabled={index === rows.length - 1} onClick={() => moveRow(index, 1)}>
                                        <ArrowDownwardIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton size="small" aria-label={`${index + 1}번 삭제`} onClick={() => setRows(previous => previous.filter(row => row.id !== id))}>
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </Box>

                <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5 }}>
                    <Button variant="outlined" onClick={onBack} disabled={saveMutation.isPending} sx={{ minWidth: 100 }}>취소</Button>
                    <Button type="submit" variant="contained" disabled={saveMutation.isPending} sx={{ minWidth: 100 }}>저장</Button>
                </Box>
            </Box>
        </Box>
    );
}
