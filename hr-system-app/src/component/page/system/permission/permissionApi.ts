import api from "../../../../util/apiUtil";

export type PermissionType = {
    permissionId: number | null;
    resourceCd: string | null;
    typeCd: string | null;
    actionCd: string | null;
    description: string | null;
};

export const permissionListQueryKey = ["permissionList"] as const;

export const getPermissionList = async (): Promise<PermissionType[]> => {
    const response = await api.get<PermissionType[]>("/api/permission/list");
    return response.data;
};

export const deletePermission = async (id: number): Promise<void> => {
    await api.delete(`/api/permission/delete/${id}`);
};

export const insertPermission = async (form: PermissionType): Promise<void> => {
    await api.post("/api/permission/insert", form);
};

export const updatePermission = async (id: number, form: PermissionType): Promise<void> => {
    await api.patch(`/api/permission/update/${id}`, form);
};
