import api from "../../../../util/apiUtil";
import type { PermissionType } from "../permission/permissionApi";

export type RoleType = {
    roleId: string;
    roleNm: string | null;
    description: string | null;
    statusCd: string | null;
    permissions: PermissionType[];
};

export const roleListQueryKey = ["roleList"] as const;

export const getRoleList = async (): Promise<RoleType[]> => {
    const response = await api.get<RoleType[]>("/api/role/list");
    return response.data;
};

export const deleteRole = async (id: string): Promise<void> => {
    await api.delete(`/api/role/delete/${id}`);
};

export const insertRole = async (form: RoleType): Promise<void> => {
    await api.post("/api/role/insert", form);
};

export const updateRole = async (id: string, form: RoleType): Promise<void> => {
    await api.patch(`/api/role/update/${id}`, form);
};
