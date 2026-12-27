import api from "../../../util/apiUtil";
import type { Page } from "../../../types/common";

export type EmployeeType = {
    empno : string;
    name : string;
    deptId : string;
    deptNm : string;
    jobCd : string;
    positionCd : string;
    hireDt : string;
    retireDt : string;
    statusCd : string;
    telNo : string;
    phoneNo : string;
}

export type EmployeeForm = {
    empno: string;
    name: string;
    deptId: string;
    deptNm: string;
    jobCd: string;
    positionCd: string;
    hireDt: string;
    retireDt: string;
    statusCd: string;
    telNo: string;
    phoneNo: string;
    email: string;
    role: string;
};

export type EmployeeSearchParams = {
    empno? : string;
    name? : string;
    deptId? : string;
}

export type RequestEmployeeType = {
    params : EmployeeSearchParams;
    page : Page;
}

export type ResponseEmployeeType = {
    contents : EmployeeType[];
    page : Page;
}

export const getEmployee = async(params : EmployeeSearchParams|null = null) : Promise<EmployeeType> => {
    const response = await api.get<EmployeeType>(`/api/employee/detail/${params?.empno}`,{
        params : params
    })

    return response.data;
}

export const getEmployees = async (params : RequestEmployeeType) : Promise<ResponseEmployeeType> => {
    const response = await api.post('/api/employee/list',params);
 
    return response.data;
}

export const getEmployeesByDepartment = async(deptId:string) : Promise<EmployeeType[]> => {
    const response = await api.get('/api/employee/list',{
        params : {
            deptId : deptId
        }
    });
 
    return response.data;
}

export const updateEmployee = async (form : EmployeeForm) : Promise<void> => {
    await api.patch(`/api/employee/update/${form.empno}`, {
        empno: form.empno,
        name: form.name,
        deptId: form.deptId,
        deptNm: form.deptNm,
        jobCd: form.jobCd,
        positionCd: form.positionCd,
        hireDt: form.hireDt.replace(/-/g, ""),
        retireDt: form.retireDt.replace(/-/g, ""),
        statusCd: form.statusCd,
        telNo: form.telNo,
        phoneNo: form.phoneNo,
    });
}

export const insertEmployee = async (form : EmployeeForm) : Promise<void> => {
    await api.post('/api/employee/insert', {
        empno: form.empno,
        name: form.name,
        deptId: form.deptId,
        deptNm: form.deptNm,
        jobCd: form.jobCd,
        positionCd: form.positionCd,
        hireDt: form.hireDt.replace(/-/g, ""),
        retireDt: form.retireDt.replace(/-/g, ""),
        statusCd: form.statusCd,
        telNo: form.telNo,
        phoneNo: form.phoneNo,
    });
}
