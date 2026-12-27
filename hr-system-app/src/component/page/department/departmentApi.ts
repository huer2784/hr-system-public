import api from "../../../util/apiUtil";


export type DepartmentForm = {
    deptId: string;
    deptNm: string;
    parentDeptId: string|null;
    managerId: string|null;
    sortOrder: number;
    statusCd: string;
};

export type DepartmentType = {
    deptId : string;
    deptNm : string;
    parentDeptId : string;
    parentDeptNm : string;
    managerId : string;
    managerNm : string;
    sortOrder : number;
    statusCd : string;
    inptDttm : string;
    inptEmpno : string;
    updtDttm : string;
    updtEmpno : string;
    childrens? : DepartmentType[];

}

export type DepartmentSearchParams = {
    deptId? : string;
    deptNm? : string;
    parentDeptId? : string;
    managerId? : string;
    statusCd? : string;
}

/*
    |null = null -> 매개변수 생략가능
*/
export const getDepartments = async(params : DepartmentSearchParams|null = null) : Promise<DepartmentType[]>  => {
    //await new Promise(resolve => setTimeout(resolve, 3000));

    const response = await api.get<DepartmentType[]>("/api/department/list", {
        params : params
    });

    return response.data;
}

export const addDepartment = async(form : DepartmentForm) : Promise<void> => {
    await api.post("/api/department/insert", form);
}

export const updateDepartment = async(form : DepartmentForm) : Promise<void> => {

    await api.patch(`/api/department/update/${form.deptId}`, form);
}

export const deleteDepartment = async(form : DepartmentForm) : Promise<void> => {

    await api.delete(`/api/department/delete/${form.deptId}`);
}
