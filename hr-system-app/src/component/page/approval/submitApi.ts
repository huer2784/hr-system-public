import api from "../../../util/apiUtil";
import type { ApprovalDetailType } from "./approvalApi";

export type SubmitType = {
    approvalId: number;
    typeCd: string | null;
    title: string | null;
    requesterEmpno: string | null;
    requesterName: string | null;
    statusCd: string | null;
    requestDttm: string | null;
    endDttm: string | null;
    lineDetail: ApprovalDetailType[] | null;
};


export const getSubmitList = async(empno: string) : Promise<SubmitType[]> => {
    const repsonse = await api.get<SubmitType[]>('/api/submit/list', {params: {empno}});
    return repsonse.data;
}

export const updateSubmit = async(submits: Pick<SubmitType, "approvalId" | "statusCd">[]): Promise<void> => {
    await api.post(`/api/submit/update`, submits);
}
