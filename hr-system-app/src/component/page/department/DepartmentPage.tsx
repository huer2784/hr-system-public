import { Box } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAppMutation } from "../../../util/useAppMutation";
import { useSystemMessage } from "../../../context/SystemMessageContext";
import type { DepartmentForm, DepartmentType } from "./departmentApi";
import { addDepartment, deleteDepartment, getDepartments, updateDepartment } from "./departmentApi";
import DepartmentDetail from "./DepartmentDetail";
import DepartmentTree from "./DepartmentTree";

const defaultForm = {
    deptId: '',
    deptNm: '',
    parentDeptId: '',
    managerId: '',
    sortOrder: 0,
    statusCd: '',
}

const queryKey = ["departments"] as const;

export default function DepartmentPage () {

    const {setSystemMessage} = useSystemMessage();

    const [selectedDepartment, setSelectedDepartment] = useState<DepartmentType | null>(null);

    const [form, setForm] = useState<DepartmentForm>(defaultForm);

    const handleDeptClick = (department: DepartmentType) => {
        const isSame = selectedDepartment?.deptId === department.deptId;

        setSelectedDepartment(isSame ? null : department);

        setForm(
            isSame
                ? defaultForm
                : {
                    deptId: department.deptId ?? '',
                    deptNm: department.deptNm ?? '',
                    parentDeptId: department.parentDeptId ?? '',
                    managerId: department.managerId ?? '',
                    sortOrder: department.sortOrder ?? 0,
                    statusCd: department.statusCd ?? '',
                }
        );
    };

    const handleAddClick = () => {
        setSelectedDepartment(null);
        setForm({
            ...defaultForm,
            parentDeptId : (selectedDepartment?.deptId ?? '')
        });
    }

    const addMutate = useAppMutation({
        mutationFn : addDepartment,
        queryKey,
    });

    const updateMutate = useAppMutation({
        mutationFn : updateDepartment,
        queryKey,
    });

    const deleteMutate = useAppMutation({
        mutationFn : deleteDepartment,
        queryKey,
        onSuccess : () => {
            setSelectedDepartment(null);
            setForm(defaultForm);
        }
    });

    const handleDeleteClick = () => {
        if(selectedDepartment?.deptId){
            deleteMutate.mutate(form);
        }else{
            alert("삭제할 부서를 선택해 주세요.");
        }
    }

    const handleSaveClick = () => {
        //TO-DO : validation check
        if(selectedDepartment?.deptId){
            updateMutate.mutate(form);
        }else{
            addMutate.mutate(form);
        }
    }

    const {data = [], error, isPending} = useQuery({
        queryKey,
        queryFn : () => getDepartments(),
        retry : false,
        meta: {
            showLoading: true
        }
    });

    // 화면이 처음 마운트될 때 메시지 초기화
    useEffect(() => {
        setSystemMessage(null);
    }, [setSystemMessage]);

    useEffect(() => {
        if (error) {
            console.log(error);
            setSystemMessage({
                severity: "error",
                message: "부서 조회 중 오류가 발생하였습니다."
            });
        }
    }, [error, setSystemMessage]);

    if(isPending){
        return <></>
    }
    
    return (
        <Box sx={{ 
                position : "relative",
                height: "100%",
                minHeight: 0,
            }}>
            <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: '320px minmax(0, 1fr)',
                gap: 3, // MUI = 24px
                height: "100%",
                minHeight: 0,
                mx: 'auto',
            }}
            >
            <DepartmentTree departments={data} activeDeptId={selectedDepartment?.deptId ?? null} onDeptClick={handleDeptClick}
                    onAddClick={handleAddClick}
            />
            <DepartmentDetail form={form} setForm={setForm} isReadonly={!!selectedDepartment?.deptId} onSaveClick={handleSaveClick} onDeleteClick={handleDeleteClick}/>
            </Box>
        </Box>
    )
}
