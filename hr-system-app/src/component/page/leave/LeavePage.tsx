import { Box, Button } from "@mui/material";
import GridCommon from "../../element/GridCommon";
import SearchBox, { type SearchBoxParams } from "../../layout/search/SearchBox";
import LeaveDetail, { type LeaveDetailForm } from "./LeaveDetail";
import { useEffect, useState } from "react";
import { useSystemMessage } from "../../../context/SystemMessageContext";
import { getLeaves, insertLeave, type LeaveType, type RequestLeaveType } from "./leaveApi";
import { useSession } from "../../../context/SessionContext";
import { useAppMutation } from "../../../util/useAppMutation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { GridColDef, GridPaginationModel } from "@mui/x-data-grid";
import dayjs from "dayjs";

const formatDate = (value: string) => value?.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3") ?? "";

const columns: GridColDef<LeaveType>[] = [
    { field: "deptNm", headerName: "부서", flex: 1, minWidth: 140 },
    { field: "name", headerName: "이름", flex: 1, minWidth: 100 },
    { field: "leaveStrDt", headerName: "시작일", flex: 1, minWidth: 130, valueFormatter: formatDate },
    { field: "leaveFinDt", headerName: "종료일", flex: 1, minWidth: 130, valueFormatter: formatDate },
    { field: "dayCnt", headerName: "일수", type: "number", width: 90 },
    { field: "reason", headerName: "사유", flex: 2, minWidth: 200 },
    {
        field: "statusCd",
        headerName: "상태",
        width: 100,
        valueFormatter: (value: LeaveType["statusCd"]) => {
            if (value === "01") return "신청";
            if (value === "02") return "결재";
            if (value === "03") return "반려";
            if (value === "04") return "취소";
            return value || "-";
        },
    },
];

export default function LeavePage() {
    const {setSystemMessage} = useSystemMessage();
    const { sessionUser } = useSession();
    
    const [searchParams, setSearchParams] = useState<SearchBoxParams>(() => {
        const today = dayjs();
        return {
            // strDt: today.startOf("month").format("YYYYMMDD"),
            strDt: today.format("YYYYMMDD"),
            finDt: today.add(1, "month").format("YYYYMMDD"),
        };
    });
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [requestParams, setRequestParams] = useState<RequestLeaveType| null>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [selectedLeave, setSelectedLeave] = useState<LeaveType | null>(null);

    // 화면이 처음 마운트될 때 메시지 초기화
    useEffect(() => {
        setSystemMessage(null);
    }, [setSystemMessage]);
    
    //페이지 변경
    const handlePaginationChange = (model: GridPaginationModel) => {
        setPaginationModel(model);

        setRequestParams(prev => {
            if (!prev) return null;

            return {
                ...prev,
                page: {
                    page: model.page,
                    pageSize: model.pageSize,
                },
            };
        });
    };
    
    // 검색버튼
    const handleSearchClick = () => {
        if (!searchParams.strDt || !searchParams.finDt) {
            setSystemMessage({ severity: "warning", message: "조회 시작일과 종료일을 모두 입력해주세요." });
            return;
        }
        //pageCount 는 유지
        setPaginationModel(prev => ({
            ...prev,
            page: 0,
        }));

        setRequestParams({
            params: {
                empno: searchParams.empno,
                deptId: searchParams.deptId,
                leaveStrDt: searchParams.strDt,
                leaveFinDt: searchParams.finDt,
            },
            page: {
                page: 0,
                pageSize: paginationModel.pageSize,
            },
        });
        
    };

    const { data, refetch, error } = useQuery({
        queryKey : ["LeaveList",requestParams],
        queryFn : () => {
            if(!requestParams){
                throw Error('조회조건이 없습니다.');
            }
            return getLeaves(requestParams);
        },
        enabled: false,
        retry: false,
        placeholderData: keepPreviousData, //새 데이터를 받는 동안 이전 조회 결과를 화면에 유지하는 옵션
    });

    const insertMutation = useAppMutation({
        mutationFn: insertLeave,
        queryKey: ["LeaveList"],
        onSuccess: () => {
            setDialogOpen(false);
            setSelectedLeave(null);
            setSystemMessage({ severity: "success", message: "휴가가 등록되었습니다." });
            if (requestParams) void refetch();
        },
    });

    const handleSave = (form: LeaveDetailForm) => {
        if (!sessionUser.empno || !form.leaveStrDt || !form.leaveFinDt || !form.reason.trim() || form.approvalLineId == null) {
            setSystemMessage({ severity: "warning", message: "사번, 휴가기간, 사유, 결재선을 확인해주세요." });
            return;
        }
        const start = dayjs(form.leaveStrDt);
        const end = dayjs(form.leaveFinDt);
        if (!start.isValid() || !end.isValid() || end.isBefore(start, "day")) {
            setSystemMessage({ severity: "warning", message: "휴가기간을 확인해주세요." });
            return;
        }
        insertMutation.mutate({
            empno: sessionUser.empno,
            typeCd: form.typeCd,
            applyDt: dayjs().format("YYYYMMDD"),
            leaveStrDt: form.leaveStrDt,
            leaveFinDt: form.leaveFinDt,
            reason: form.reason,
            approvalLineId: form.approvalLineId,
        });
    };

    // useQuery validation 메시지 처리
    useEffect(() => {
        if (error && !sessionStorage.getItem("message")) {
            alert(error.message);
        }
    }, [error]);

        //실제 useQuery data call
    useEffect(() => {
        if(requestParams){
            void refetch();
        }
    }, [requestParams, refetch]);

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
            {/* 검색영역 */}
            <SearchBox searchParams={searchParams} setSearchParams={setSearchParams} onclick={handleSearchClick}/>

            <Box sx={{ display: "flex", justifyContent: "flex-end"}}>
                <Button variant="contained" onClick={() => {
                    setSelectedLeave(null);
                    setDialogOpen(true);
                }}>휴가 등록</Button>
            </Box>

            {/* 그리드 */}
            <GridCommon
                rows={data?.contents ?? []}
                columns={columns}
                getRowId={(row) => row.leaveId}
                onRowClick={(params) => {
                    setSelectedLeave(params.row);
                    setDialogOpen(true);
                }}
                rowCount={data?.page.totalCount ?? 0}
                paginationModel={paginationModel}
                onPaginationModelChange={handlePaginationChange}
            />

            {/* 휴가팝업 */}
            {dialogOpen && <LeaveDetail open={dialogOpen} mode={selectedLeave ? "edit" : "new"} leave={selectedLeave}
                onSave={selectedLeave ? undefined : handleSave} onClose={() => {
                setDialogOpen(false);
                setSelectedLeave(null);
            }} />}
        </Box>
    )
}
