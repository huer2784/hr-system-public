import type { Page } from "../../../types/common";
import type { ApprovalLineDetailType } from "../approvalLine/approvalLineApi";
import api from "../../../util/apiUtil";

export type LeaveType = {
    leaveId: number;
    empno: string;
    name: string;
    deptId: string;
    deptNm: string;
    typeCd: string;
    applyDt: string;
    leaveStrDt: string;
    leaveFinDt: string;
    dayCnt: number;
    reason: string;
    approvalId: number | null;
    approvalLineId: number | null;
    approvalName: string | null;
    lineDetail: ApprovalLineDetailType[] | null;
    statusCd?: string | null;
};

export type ResponseLeaveType = {
    contents : LeaveType[];
    page : Page;
}

export type LeaveSearchParams = {
    empno? : string;
    deptId? : string;
    leaveStrDt? : string;
    leaveFinDt? : string;
}

export type RequestLeaveType = {
    params : LeaveSearchParams;
    page : Page;
}

export const getLeaves = async(params: RequestLeaveType): Promise<ResponseLeaveType> => {
    const response = await api.post<ResponseLeaveType>(`/api/leave/list`, params);
    return response.data;
}

export type InsertLeaveType = Pick<LeaveType,
    "empno" | "typeCd" | "applyDt" | "leaveStrDt" | "leaveFinDt" | "reason" | "approvalLineId"
>;

export const insertLeave = async (form: InsertLeaveType): Promise<void> => {
    await api.post('/api/leave/insert', form);
}
