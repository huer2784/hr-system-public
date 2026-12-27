import api from "../../../util/apiUtil";

const approvalStatusNames: Readonly<Record<string, string>> = {
    "01": "신청",
    "02": "결재",
    "03": "반려",
    "04": "취소",
};

export function formatApprovalStatus(value: string | null): string {
    return value == null ? "" : approvalStatusNames[value] ?? value;
}

export type ApprovalType = {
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

export type ApprovalDetailType = {
    approvalId: number;
    lineOrder: number | null;
    approverEmpno: string | null;
    approverName: string | null;
    statusCd: string | null;
    processDttm: string | null;
    comment: string | null;
};


export const getApprovalList = async(empno: string): Promise<ApprovalType[]> => {
    const repsonse = await api.get<ApprovalType[]>('/api/approval/list', {params: {empno}});
    return repsonse.data;
}

export const updateApproval = async(approvals: (Pick<ApprovalType, "approvalId" | "statusCd"> & { comment: string })[]): Promise<void> => {
    await api.post(`/api/approval/update`, approvals);
}
