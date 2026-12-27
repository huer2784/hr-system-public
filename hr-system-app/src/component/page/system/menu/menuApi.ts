import api from "../../../../util/apiUtil";

export type MenuForm = {
    menuId: string;
    menuNm: string;
    parentMenuId: string;
    typeCd: string;
    menuUrl: string;
    sortOrder: number | null;
    statusCd: string;
    description: string;
};

export type MenuType = {
    menuId: string;
    menuNm: string;
    parentMenuId: string | null;
    typeCd: string | null;
    menuUrl: string | null;
    menuFullUrl: string | null;
    description: string | null;
    sortOrder: number | null;
    statusCd: string | null;
    childrens: MenuType[] | null;
};

export const getMenus = async (): Promise<MenuType[]> => {
    const response = await api.get<MenuType[]>("/api/menu/list", {
        params: { includeInactive: true },
    });
    return response.data;
};

export const addMenu = async (form: MenuForm): Promise<void> => {
    await api.post("/api/menu/insert", {
        ...form,
        menuId: form.menuId.trim(),
        menuNm: form.menuNm.trim(),
        parentMenuId: form.parentMenuId.trim(),
    });
};

export const updateMenu = async (form: MenuForm): Promise<void> => {
    await api.patch(`/api/menu/update/${form.menuId}`, {
        ...form,
        menuNm: form.menuNm.trim(),
        parentMenuId: form.parentMenuId.trim(),
    });
};

export const deleteMenu = async (menuId: string): Promise<void> => {
    await api.delete(`/api/menu/delete/${menuId}`);
};
