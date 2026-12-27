import { Box, Button } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import SearchDepartment from "./SearchDepartment";
import type { DepartmentType } from "../../page/department/departmentApi";
import SearchEmployee, { type EmployeeSearchValue } from "./SearchEmployee";
import SearchDate, { type SearchDateType } from "./SearchDate";
import { useSession } from "../../../context/SessionContext";
import { useEffect, type Dispatch, type SetStateAction } from "react";

export type SearchBoxParams = {
    deptId? : string;
    deptNm? : string;
    empno? : string;
    name? : string;
    strDt? : string;
    finDt? : string;
}

export type SearchBoxProps = {
    searchParams : SearchBoxParams;
    setSearchParams : Dispatch<SetStateAction<SearchBoxParams>>;
    onclick : () => void;
}

export default function SearchBox({searchParams, setSearchParams, onclick} : SearchBoxProps) {
    const {sessionUser} = useSession();
    
    useEffect(() => {
        if (!sessionUser) return;

        setSearchParams(previous => ({
            ...previous,
            deptId: sessionUser.deptId,
            empno: sessionUser.empno,
            name: sessionUser.userNm,
        }));
    }, [sessionUser, setSearchParams]);

    const handleDeptClick = (department : DepartmentType) => {
        const changed = searchParams.deptId !== department.deptId;
        
        setSearchParams({
            ...searchParams,
            deptId : department.deptId,
            deptNm : department.deptNm,
            empno : changed ? "" : searchParams.empno,
            name : changed ? "" : searchParams.name
        });
    }

    const handleEmpChange = (employee : EmployeeSearchValue) => {
        setSearchParams({
            ...searchParams,
            deptId : employee.deptId ?? searchParams.deptId,
            empno : employee.empno,
            name : employee.name
        });
    }

    const handleDateChange = ({strDt, finDt}: SearchDateType) => {
        setSearchParams({
            ...searchParams,
            strDt : strDt,
            finDt : finDt,
        });
    }

    return (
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
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, flex: 1, minWidth: 0,  }}>
                {/* 조직트리 */}
                <SearchDepartment onDeptClick={handleDeptClick} deptId={searchParams.deptId ?? null} title={"부서"}/>

                {/* 사원정보 */}
                <SearchEmployee
                    empno={searchParams.empno ?? ""}
                    name={searchParams.name ?? ""}
                    onEmpChange={handleEmpChange}
                />

                {/* 조회기간 */}
                <SearchDate onDateChnage={handleDateChange} title={"기간"} labelWidth={110} value={{ strDt: searchParams.strDt ?? '', finDt: searchParams.finDt ?? '' }}/>

            </Box>

            <Box sx={{ width: 120, flexShrink: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Button variant="contained" startIcon={<SearchIcon />}
                    onClick={onclick}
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
    );
}

