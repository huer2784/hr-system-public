import { Box, Button } from "@mui/material";
import SearchBox, { type SearchBoxParams } from "../../layout/search/SearchBox";
import { useEffect, useState } from "react";
import { useSystemMessage } from "../../../context/SystemMessageContext";
import GridCommon from "../../element/GridCommon";
import type { GridColDef, GridPaginationModel } from "@mui/x-data-grid/models";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getEmployees, type RequestEmployeeType } from "./employeeApi";
import { getActiveCodes } from "../../../util/codeUtil";
import { codeDetailQueryKey } from "../system/code/codeApi";

const jobGroupCd = "JOB_CD";
const positionGroupCd = "POSITION_CD";

type EmployeeListProps = {
    onOpenDetail: (empno: string) => void;
    onNew: () => void;
    refreshVersion: number;
};

export default function EmployeeList({onOpenDetail, onNew, refreshVersion}:EmployeeListProps) {
    const {setSystemMessage} = useSystemMessage();
    
    const [searchParams, setSearchParams] = useState<SearchBoxParams>({});
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [requestParams, setRequestParams] = useState<RequestEmployeeType| null>(null);

    const { data: jobCodes = [] } = useQuery({
        queryKey: [...codeDetailQueryKey(jobGroupCd), "1"],
        queryFn: () => getActiveCodes(jobGroupCd),
        retry: false,
    });
    
    const { data: positionCodes = [] } = useQuery({
        queryKey: [...codeDetailQueryKey(positionGroupCd), "1"],
        queryFn: () => getActiveCodes(positionGroupCd),
        retry: false,
    });

    // 화면이 처음 마운트될 때 메시지 초기화
    useEffect(() => {
        setSystemMessage(null);
    }, [setSystemMessage]);

    const { data, refetch, error } = useQuery({
        queryKey : ["EmployeeList",requestParams],
        queryFn : () => {
            if(!requestParams){
                throw Error('조회조건이 없습니다.');
            }
            return getEmployees(requestParams);
        },
        enabled: false,
        retry: false,
        placeholderData: keepPreviousData, //새 데이터를 받는 동안 이전 조회 결과를 화면에 유지하는 옵션
    });

    // useQuery validation 메시지 처리
    useEffect(() => {
        if (error && !sessionStorage.getItem("message")) {
            alert(error.message);
        }
    }, [error]);

    // 검색버튼
    const handleSearchClick = () => {
        //pageCount 는 유지
        setPaginationModel(prev => ({
            ...prev,
            page: 0,
        }));

        setRequestParams({
            params: { ...searchParams },
            page: {
                page: 0,
                pageSize: paginationModel.pageSize,
            },
        });
        
    };

    //실제 useQuery data call
    useEffect(() => {
        if(requestParams){
            void refetch();
        }
    }, [requestParams, refetch, refreshVersion]);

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
    
    const columns: GridColDef[] = [
            {
                field: 'empno',
                headerName: '사번',
                flex: 1,
                width: 140,
            },
            {
                field: 'name',
                headerName: '이름',
                flex: 1,
                minWidth: 140,
            },
            {
                field: 'deptNm',
                headerName: '부서',
                flex: 1,
                width: 140,
            },
            {
                field: 'jobCd',
                headerName: '직급',
                flex: 1,
                width: 140,
                valueFormatter: (value: string | null) => jobCodes.find(({ code }) => code === value)?.codeNm ?? value ?? "",
            },
            {
                field: 'positionCd',
                headerName: '직책',
                flex: 1,
                width: 140,
                valueFormatter: (value: string | null) => positionCodes.find(({ code }) => code === value)?.codeNm ?? value ?? "",
            },
            {
                field: 'hireDt',
                headerName: '입사일',
                flex: 1,
                width: 140,
            },
        ];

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
                <Button variant="contained" onClick={onNew}>직원 등록</Button>
            </Box>

            {/* 그리드 */}
            <GridCommon
                rows={data?.contents ?? []}
                columns={columns}
                getRowId={(row) => row.empno}
                onRowClick={(params) => onOpenDetail(params.row.empno)}
                rowCount={data?.page.totalCount ?? 0}
                paginationModel={paginationModel}
                onPaginationModelChange={handlePaginationChange}
            />
        </Box>
    )
}
