import SearchIcon from "@mui/icons-material/Search";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import type { GridColDef, GridPaginationModel } from "@mui/x-data-grid";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useAppMutation } from "../../../../util/useAppMutation";
import GridCommon from "../../../element/GridCommon";
import CodeDetail, { type CodeDetailMode } from "./CodeDetail";
import { codeListQueryKey, deleteCode, getCodes, type CodeGroupDTO, type CodeSearchParams } from "./codeApi";

export default function CodePage() {
    const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
    const [detail, setDetail] = useState<CodeDetailMode | null>(null);
    const [params, setParams] = useState<CodeSearchParams>({ groupCd: "", groupNm: "" });
    const { data, error, refetch } = useQuery({
        queryKey: [...codeListQueryKey, params, paginationModel],
        queryFn: () => getCodes({ params, page: paginationModel }),
        placeholderData: keepPreviousData,
        retry: false,
        meta: { showLoading: true },
    });
    const deleteMutation = useAppMutation({ mutationFn: deleteCode, queryKey: codeListQueryKey });

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const groupCd = String(fields.get("groupCd") ?? "").trim();
        const groupNm = String(fields.get("groupNm") ?? "").trim();
        if (paginationModel.page === 0 && groupCd === params.groupCd && groupNm === params.groupNm) {
            void refetch();
            return;
        }
        setParams({ groupCd, groupNm });
        setPaginationModel(previous => ({ ...previous, page: 0 }));
    };

    const columns: GridColDef<CodeGroupDTO>[] = [
        { field: "groupCd", headerName: "코드", minWidth: 120, flex: 1 },
        { field: "groupNm", headerName: "코드명", minWidth: 150, flex: 2 },
        { field: "useYn", headerName: "상태", minWidth: 100, flex: 1, valueFormatter: value => value === "1" ? "사용" : "미사용" },
        {
            field: "delete",
            headerName: "삭제",
            width: 80,
            renderCell: ({ row }) => (
                <Button size="small" color="error" disabled={deleteMutation.isPending} aria-label={`${row.groupNm} 삭제`}
                    onClick={event => {
                        event.stopPropagation();
                        if (window.confirm("코드 그룹을 삭제하시겠습니까?")) deleteMutation.mutate(row.groupCd);
                    }}
                >
                    삭제
                </Button>
            ),
        },
    ];

    return (
        <>
            <Box sx={{ display: detail === null ? "flex" : "none", flexDirection: "column", gap: 1.5, height: "100%", minHeight: 320 }}>
                <Box
                    component="form"
                    onSubmit={handleSearch}
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        boxSizing: "border-box",
                        flexShrink: 0,
                        gap: 2,
                        minHeight: 100,
                        p: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1,
                        bgcolor: "background.paper",
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", columnGap: 6, rowGap: 2, flex: 1, minWidth: 0 }}>
                        {[
                            { id: "code-search-code", name: "groupCd", label: "코드", width: 120 },
                            { id: "code-search-name", name: "groupNm", label: "코드명", width: 160 },
                        ].map(({ id, name, label, width }) => (
                            <Box key={id} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Typography
                                    component="label"
                                    htmlFor={id}
                                    sx={{ minWidth: 60, flexShrink: 0, textAlign: "right", mr: 2, pr: 2, whiteSpace: "nowrap", fontWeight: 600, fontSize: 22 }}
                                >
                                    {label}
                                </Typography>
                                <TextField id={id} name={name} size="small" sx={{ width }} />
                            </Box>
                        ))}
                    </Box>
                    <Box sx={{ width: 120, flexShrink: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
                        <Button
                            type="submit"
                            variant="contained"
                            startIcon={<SearchIcon />}
                            sx={{ bgcolor: "grey.700", color: "common.white", "&:hover": { bgcolor: "grey.800" } }}
                        >
                            조회
                        </Button>
                    </Box>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "flex-end", flexShrink: 0 }}>
                    <Button variant="contained" onClick={() => setDetail({ mode: "new" })}>코드 등록</Button>
                </Box>
                {error && <Alert severity="error">코드 목록 조회 중 오류가 발생했습니다.</Alert>}
                <GridCommon
                    rows={data?.contents ?? []}
                    columns={columns}
                    getRowId={row => row.groupCd}
                    onRowClick={({ row }) => setDetail({ mode: "edit", groupCd: row.groupCd })}
                    rowCount={data?.page.totalCount ?? 0}
                    paginationModel={paginationModel}
                    onPaginationModelChange={setPaginationModel}
                    disableHeaderOptions
                />
            </Box>
            {detail && <CodeDetail {...detail} onBack={() => setDetail(null)} />}
        </>
    );
}
