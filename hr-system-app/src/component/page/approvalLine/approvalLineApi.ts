import api from "../../../util/apiUtil"

export type ApprovalLineType = {
    approvalLineId: number | null;
    approvalLineType: string | null;
    deptId: string | null;
    deptNm: string | null;
    empno: string | null;
    name: string | null;
    approvalName: string | null;
    statusCd: string | null;
    lineDetail: ApprovalLineDetailType[] | null;
}

export type ApprovalLineDetailType = {
    approvalLineDetailId: number | null;
    lineOrder: number | null;
    empno: string | null;
    name: string | null;
}

export const getApprovalLineList = async(empno?: string, deptId?: string, statusCd?: string): Promise<ApprovalLineType[]> => {
    const repsonse = await api.get<ApprovalLineType[]>('/api/approvalLine/list', {params: {empno, deptId, statusCd}});
    return repsonse.data;
}

export const deleteApprovalLine = async (id: number): Promise<void> => {
    await api.delete(`/api/approvalLine/delete/${id}`);
}

export const saveApprovalLineDtail = async (form: ApprovalLineType): Promise<void> => {
    if (form.approvalLineId != null) {
        await api.patch(`/api/approvalLine/update/${form.approvalLineId}`, form);
        return;
    }

    await api.post("/api/approvalLine/insert", form);
};
