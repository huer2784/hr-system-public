import { Box, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import SearchBox, { type SearchBoxParams } from '../../layout/search/SearchBox';
import { useSystemMessage } from '../../../context/SystemMessageContext';
import { getAttendanceStatistic, type AttendanceStatisticHistoryType, type AttendanceStatisticParams } from './attendanceApi';
import AttendanceStatisticCharts from './AttendanceStatisticCharts';

const sectionSx = {
    border: '1px solid', borderColor: 'divider', borderRadius: 1,
    bgcolor: 'background.paper', p: 2, boxSizing: 'border-box',
} as const;
const columns: GridColDef<AttendanceStatisticHistoryType>[] = [
    { field: 'targetDt', headerName: '일자', valueFormatter: (value: string) => value ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}` : '-' },
    { field: 'empno', headerName: '사번' },
    { field: 'name', headerName: '이름' },
    { field: 'deptNm', headerName: '부서' },
    { field: 'positionCd', headerName: '직급' },
    { field: 'status', headerName: '상태' },
];

export default function AttendnaceStatisticPage() {
    const { setSystemMessage } = useSystemMessage();
    const [searchParams, setSearchParams] = useState<SearchBoxParams>(() => {
        const today = dayjs(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }));
        return { strDt: today.subtract(6, 'day').format('YYYYMMDD'), finDt: today.format('YYYYMMDD') };
    });
    const [requestParams, setRequestParams] = useState<AttendanceStatisticParams | null>(null);
    const initialized = useRef(false);
    useEffect(() => {
        if (initialized.current || !searchParams.empno) return;
        initialized.current = true;
        setRequestParams({ deptId: searchParams.deptId, empno: searchParams.empno, strDt: searchParams.strDt!, finDt: searchParams.finDt! });
    }, [searchParams]);
    useEffect(() => { setSystemMessage(null); }, [setSystemMessage]);

    const { data, error, refetch } = useQuery({
        queryKey: ['AttendanceStatistic', requestParams],
        queryFn: () => {
            if (!requestParams) throw Error('조회조건이 없습니다.');
            const { strDt, finDt } = requestParams;
            if (!strDt || !finDt) {
                throw Error('조회 시작일과 종료일을 입력해주세요.');
            }
            if (strDt > finDt) {
                throw Error('조회 종료일은 시작일 이후로 입력해주세요.');
            }
            const start = dayjs(strDt);
            const end = dayjs(finDt);
            if (!start.isValid() || !end.isValid()) throw Error('올바른 조회 날짜를 입력해주세요.');
            if (end.diff(start, 'day') > 6) throw Error('조회 기간은 시작일과 종료일을 포함하여 최대 7일입니다.');

            return getAttendanceStatistic(requestParams);
        },
        enabled: false,
        retry: false,
    });

    // useQuery validation 메시지 처리
    useEffect(() => {
        if (error && !sessionStorage.getItem("message")) {
            alert(error.message);
        }
    }, [error]);

    useEffect(() => {
        if (requestParams) void refetch();
    }, [requestParams, refetch]);

    const handleSearchClick = () => {
        const { deptId, empno, strDt, finDt } = searchParams;
        setRequestParams({ deptId, empno, strDt: strDt??"", finDt:finDt??"" });
    };
    const rows = (data?.hist ?? []).map((item, index) => ({ ...item, id: index }));

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, height: '100%', minHeight: 0, overflow: 'auto' }}>
            <SearchBox searchParams={searchParams} setSearchParams={setSearchParams} onclick={handleSearchClick} />
            <Box sx={{ ...sectionSx, flexShrink: 0 }}>
                <AttendanceStatisticCharts data={data} params={requestParams} />
            </Box>
            <Box sx={{ ...sectionSx, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 280 }}>
                <Typography sx={{ fontWeight: 600, mb: 1 }}>상세내역</Typography>
                <DataGrid
                    rows={rows}
                    columns={columns.map(column => ({ ...column, flex: 1, minWidth: 110, align: 'center', headerAlign: 'center' }))}
                    disableRowSelectionOnClick
                    disableColumnMenu
                    paginationModel={{ page: 0, pageSize: -1 }}
                    hideFooter
                    localeText={{ noRowsLabel: '조회된 근태 이력이 없습니다.' }}
                    sx={{ border: 0, minHeight: 200, '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600 } }}
                />
            </Box>
        </Box>
    );
}
