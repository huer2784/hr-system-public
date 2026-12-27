import { Box, Pagination } from "@mui/material";
import type { TablePaginationActionsProps } from "@mui/material/TablePaginationActions";
import { DataGrid } from "@mui/x-data-grid/DataGrid";
import type { DataGridProps, GridValidRowModel } from "@mui/x-data-grid";

function GridPagination({
        count, page, rowsPerPage, onPageChange, className, disabled,
    }: TablePaginationActionsProps) 
{
    const pageCount = rowsPerPage > 0 ? Math.ceil(count / rowsPerPage) : 1;

    return (
        <Box className={className}>
            <Pagination
                count={Math.max(1, pageCount)}  //전체 페이지 수
                page={page + 1} //현재 선택된 페이지 **DataGrid는 0부터, Pagination은 1부터 시작해서 +1 합
                onChange={(_, value) => onPageChange(null, value - 1)} //번호를 클릭하면 페이지를 변경. value는 클릭한 페이지 번호. DataGrid에 맞춰 -1
                disabled={disabled || count === 0}
                color="primary" //선택된 페이지에 테마의 primary 색상
                size="small"
                siblingCount={1} //현재 페이지의 앞뒤 번호를 각각 1개씩 표시
                boundaryCount={1} //시작과 끝의 페이지 번호를 각각 1개씩 항상 표시
                // ex) <  1  …  9  [10]  11  …  20  >
                getItemAriaLabel={(type, value) => {
                    if (type === "page") return `${value}페이지로 이동`;
                    if (type === "previous") return "이전 페이지로 이동";
                    if (type === "next") return "다음 페이지로 이동";
                    if (type === "first") return "첫 페이지로 이동";
                    return "마지막 페이지로 이동";
                }}
            />
        </Box>
    );
}

// R extends GridValidRowModel -> row 에 매핑되는 data 를 갖고 type 을 추론한다. ex) employeeType(api 호출)
export type GridCommonProps<R extends GridValidRowModel> = Pick<DataGridProps<R>,
    "rows" | "columns" | "getRowId" | "onRowClick" | "rowCount" | "paginationModel" | "onPaginationModelChange"
> & {
    hidePagination?: boolean;
    disableHeaderOptions?: boolean;
};

export default function GridCommon<R extends GridValidRowModel>({
    rows, columns, getRowId, onRowClick, rowCount, paginationModel, onPaginationModelChange, hidePagination = false, disableHeaderOptions = false,
}: GridCommonProps<R>) {
    return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    minHeight: 0,
                    mb: 2,
                    // borderTop: '1px solid',
                    borderColor: 'divider',
                    // pt: 2,
                }}
            >
                <Box sx={{
                           flex: 1,
                           minHeight: 0,
                           width: '100%' ,
                           
                    "& .MuiDataGrid-columnHeaderTitle": {
                        fontSize: 20,
                        fontWeight: 600,
                    },

                }}>
                    <DataGrid
                        rows={rows}
                        getRowId={getRowId}
                        onRowClick={onRowClick}
                        disableRowSelectionOnClick
                        disableColumnMenu={disableHeaderOptions}
                        disableColumnFilter={disableHeaderOptions}
                        disableColumnSelector={disableHeaderOptions}
                        
                        sx={{
                            ...(disableHeaderOptions ? {
                                "& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within": {
                                    outline: "none",
                                },
                            } : {}),
                            "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
                                outline: "none",
                            },
                            "& .MuiTablePagination-root": { width: "100%" },
                            "& .MuiTablePagination-toolbar": { position: "relative", px: 2, pr: "16px !important" },
                            "& .MuiTablePagination-spacer": { display: "none" },
                            "& .MuiTablePagination-selectLabel": { display: "none" },
                            "& .MuiTablePagination-input": {
                                display: "inline-flex",
                                ml: 0,
                                mr: 0,
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 1,
                            },
                            "& .MuiTablePagination-actions": { position: "absolute", left: "50%", transform: "translateX(-50%)", ml: 0 },
                            "& .MuiTablePagination-displayedRows": { ml: "auto" },
                        }}
                        columns={
                            columns.map(col => ({
                                ...col,
                                align: "center",
                                headerAlign: "center",
                                ...(disableHeaderOptions ? { sortable: false, filterable: false, resizable: false, disableColumnMenu: true } : {}),
                            }))
                        }
                        // 페이징처리 server 호출
                        paginationMode="server"
                        rowCount={hidePagination ? rows?.length ?? 0 : rowCount}
                        paginationModel={hidePagination ? undefined : paginationModel}
                        onPaginationModelChange={hidePagination ? undefined : onPaginationModelChange}
                        pageSizeOptions={[10, 20, 50]}

                        slotProps={{
                            basePagination: {
                                material: {
                                    ActionsComponent: GridPagination,
                                    labelRowsPerPage: "",
                                    labelDisplayedRows: ({ to, count }) => `${to} / ${count}`,
                                },
                            },
                        }}
                         localeText={{
                            noRowsLabel: "조회된 결과가 없습니다",
                        }}

                        hideFooterSelectedRowCount
                        hideFooter={hidePagination}
                        // hideFooter //페이징영역
                    />
                </Box>
            </Box>
    );
}
