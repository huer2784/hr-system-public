import { Box, Button } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useEffect, useState } from "react";
import { useSystemMessage } from "../../../context/SystemMessageContext";
import type { SearchBoxParams } from "../../layout/search/SearchBox";
import type { DepartmentType } from "../department/departmentApi";
import SearchDepartment from "../../layout/search/SearchDepartment";
import SearchDate, { type SearchDateType } from "../../layout/search/SearchDate";
import SearchEmployee, { type EmployeeSearchValue } from "../../layout/search/SearchEmployee";
import GridCommon from "../../element/GridCommon";
import type { GridColDef, GridPaginationModel } from "@mui/x-data-grid";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAppMutation } from "../../../util/useAppMutation";
import { deleteAppointment, getAppointments, type AppointmentType, type RequestAppointmentType } from "./appointmentApi";
import AppointmentDetail from "./AppointmentDetail";

interface AppointmentSearchParams extends SearchBoxParams {
    prevDeptId? : string;
    prevDeptNm? : string;
    nextDeptId? : string;
    nextDeptNm? : string;
}

const defaultRequestParams = {
    params :{},
    page : { page: 0, pageSize: 10 }
}

export default function AppointmentPage () {
    const { setSystemMessage } = useSystemMessage();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [searchParams, setSearchParams] = useState<AppointmentSearchParams>({});
    const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
    const [requestParams, setRequestParams] = useState<RequestAppointmentType>(defaultRequestParams);
    const { data, refetch } = useQuery({
        queryKey: ["AppointmentList", requestParams],
        queryFn: () => {
            return getAppointments(requestParams);
        },
        enabled: true,
        retry: false,
        placeholderData: keepPreviousData,
    });
    
    // 화면이 처음 마운트될 때 메시지 초기화
    useEffect(() => {
        setSystemMessage(null);
    }, [setSystemMessage]);

    const deleteMutation = useAppMutation({
        mutationFn: deleteAppointment,
        queryKey: ["AppointmentList"],
        onSuccess: () => {
            if (data?.contents.length === 1 && paginationModel.page > 0) {
                handlePaginationChange({ ...paginationModel, page: paginationModel.page - 1 });
            }
        },
    });

    const handlePaginationChange = (model: GridPaginationModel) => {
        setPaginationModel(model);
        setRequestParams(prev => prev ? { ...prev, page: model } : defaultRequestParams);
    };

    const columns: GridColDef<AppointmentType>[] = [
        { field: "empno", headerName: "사번", flex: 1, minWidth: 120 },
        { field: "name", headerName: "이름", flex: 1, minWidth: 120 },
        { field: "prevDeptNm", headerName: "변경전 부서", flex: 1, minWidth: 160 },
        { field: "nextDeptNm", headerName: "변경후 부서", flex: 1, minWidth: 160 },
        {
            field: "appointmentDt", headerName: "발령일자", flex: 1, minWidth: 140,
            valueFormatter: (value: string) => value?.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3") ?? "",
        },
        {
            field: "delete", headerName: "삭제", width: 100, sortable: false, filterable: false,
            renderCell: ({ row }) => (
                <Button color="error" size="small" disabled={deleteMutation.isPending}
                    onClick={(event) => {
                        event.stopPropagation();
                        deleteMutation.mutate(row.appointmentId);
                    }}>
                    삭제
                </Button>
            ),
        },
    ];

    const handlePrevDeptClick = (department : DepartmentType) => {
        setSearchParams({
            ...searchParams,
            prevDeptId : department.deptId,
            prevDeptNm : department.deptNm,
        });
    }

    const handleNextDeptClick = (department : DepartmentType) => {
        setSearchParams({
            ...searchParams,
            nextDeptId : department.deptId,
            nextDeptNm : department.deptNm,
        });
    }

    const handleDateChange = ({strDt, finDt}: SearchDateType) => {
        setSearchParams({
            ...searchParams,
            strDt : strDt,
            finDt : finDt,
        });
    }

    const handleEmpChange = (employee : EmployeeSearchValue) => {
        setSearchParams({
            ...searchParams,
            // deptId : employee.deptId ?? searchParams.deptId,
            empno : employee.empno,
            name : employee.name
        });
    }
    
    const handleSearhClick = () => {
        const page = { ...paginationModel, page: 0 };
        const request = {
            params: {
                empno: searchParams.empno,
                prevDeptId: searchParams.prevDeptId,
                nextDeptId: searchParams.nextDeptId,
            },
            page,
        };
        setPaginationModel(page);
        if (JSON.stringify(request) === JSON.stringify(requestParams)) {
            void refetch();
        } else {
            setRequestParams(request);
        }
    }

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                height: '100%',
                minHeight: 0,
            }}
        >
            <Box
                sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    bgcolor: 'background.paper',
                    p: 2,
                    minHeight: 100,
                    boxSizing: 'border-box',
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                }}
            >
                {/* 검색영역 */}
                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, flex: 1, minWidth: 0 }}>
                    {/* 변경전부서 */}
                    <Box sx={{ pr: 2 }}>
                        <SearchDepartment onDeptClick={handlePrevDeptClick} deptId={searchParams.prevDeptId ?? null} title={"발령전 부서"} labelWidth={110}/>
                    </Box>
                    {/* 변경후부서 */}
                    <Box sx={{ pr: 2 }}>
                        <SearchDepartment onDeptClick={handleNextDeptClick} deptId={searchParams.nextDeptId ?? null} title={"발령후 부서"}/>
                    </Box>
                    {/* 사원정보 */}
                    <SearchEmployee
                        empno={searchParams.empno ?? ""}
                        name={searchParams.name ?? ""}
                        onEmpChange={handleEmpChange}
                        labelWidth={110}
                    />
                    {/* 조회기간 */}
                    <SearchDate onDateChnage={handleDateChange} title={"발령 기간"} labelWidth={110}/>
                </Box>
                
                {/* 검색버튼 */}
                <Box sx={{ width: 120, flexShrink: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Button variant="contained" startIcon={<SearchIcon />}
                        onClick={handleSearhClick}
                        sx={{
                            bgcolor: 'grey.700',
                            color: 'common.white',
                            '&:hover': { bgcolor: 'grey.800' },
                        }}
                    >
                        검색
                    </Button>
                </Box>

            </Box>
            <Box sx={{ display: "flex", justifyContent: "flex-end"}}>
                <Button variant="contained" onClick={() => setDialogOpen(true)}>발령 등록</Button>
            </Box>
            {/* 그리드 */}
            <GridCommon
                rows={data?.contents ?? []}
                columns={columns}
                getRowId={(row) => row.appointmentId}
                rowCount={data?.page.totalCount ?? 0}
                paginationModel={paginationModel}
                onPaginationModelChange={handlePaginationChange}
            />
            {/* 발령팝업 */}
            <AppointmentDetail open={dialogOpen} onClose={() => setDialogOpen(false)} />
        </Box>

    )
}
