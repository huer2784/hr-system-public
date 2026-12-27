export type Menu = {
    menuId: string;
    menuNm: string;
    menuUrl: string;
    childrens?: Menu[];
};

export type CustomTab = {
    id: string;
    label: string;
    path: string;
};

export type Page = {
    page : number;
    pageSize : number;
    totalCount? : number;
}

export const HEADER_HEIGHT = 64;