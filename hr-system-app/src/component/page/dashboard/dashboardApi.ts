import api from "../../../util/apiUtil";

export type DashboardApprovalType = {
    submitNotApprovalCnt: number;
    submitApprovalCnt: number;
    submitCompleteCnt: number;
    submitRefuseCnt: number;
    submitCancelCnt: number;
    approvalCnt: number;
};

export type DashboardType = {
    approval: DashboardApprovalType;
};

export const getDashboard = async (): Promise<DashboardType> => {
    const response = await api.get<DashboardType>("/api/dashboard");
    return response.data;
};
