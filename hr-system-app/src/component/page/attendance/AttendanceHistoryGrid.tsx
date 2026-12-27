import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import type { AttendanceType } from './attendanceApi';

function formatDate(value: string | null) {
    if (!value) return '-';
    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}

function formatTime(value: string | null) {
    if (!value) return '-';
    return `${value.slice(8, 10)}:${value.slice(10, 12)}:${value.slice(12, 14)}`;
}

const columns: GridColDef<AttendanceType>[] = [
    { field: 'workDt', headerName: '날짜', valueFormatter: formatDate },
    { field: 'checkInDttm', headerName: '출근시간', valueFormatter: formatTime },
    { field: 'checkOutDttm', headerName: '퇴근시간', valueFormatter: formatTime },
    {
        field: 'workTime',
        headerName: '근무시간',
        valueFormatter: (value: string | null) => value
            ? `${Number(value.slice(0, -4))}시간 ${Number(value.slice(-4, -2))}분 ${Number(value.slice(-2))}초`
            : '-',
    },
    { field: 'status', headerName: '상태', valueGetter: () => '-' },
];

export default function AttendanceHistoryGrid({ history, loading }: {
    history: AttendanceType[];
    loading: boolean;
}) {
    return (
        <DataGrid
            rows={history}
            getRowId={row => row.attendanceId!}
            columns={columns.map(column => ({
                ...column,
                flex: 1,
                minWidth: 130,
                align: 'center',
                headerAlign: 'center',
                sortable: false,
                resizable: false,
            }))}
            loading={loading}
            disableRowSelectionOnClick
            disableColumnMenu
            disableColumnFilter
            disableColumnSelector
            hideFooter
            localeText={{ noRowsLabel: '근무 상세내역이 없습니다.' }}
            sx={{
                minHeight: 200,
                flex: 1,
                border: 0,
                fontVariantNumeric: 'tabular-nums',
                '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600 },
                '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
                    outline: 'none',
                },
            }}
        />
    );
}
