import type { Page } from "../../../../types/common";
import api from "../../../../util/apiUtil";

export type CodeDTO = {
    groupCd: string;
    code: string;
    codeNm: string;
    sortOrder: number | null;
    useYn: string | null;
};

export type CodeGroupDTO = {
    groupCd: string;
    groupNm: string;
    description: string | null;
    sortOrder: number;
    useYn: string;
    details?: CodeDTO[] | null;
};

export type CodeSearchParams = Pick<CodeGroupDTO, "groupCd" | "groupNm">;

export const codeListQueryKey = ["codeList"] as const;
export const codeDetailQueryKey = (id: string) => ["codeDetail", id] as const;

export async function getCodes(request: { params: CodeSearchParams; page: Page }) {
    const response = await api.post<{ contents: CodeGroupDTO[]; page: Page }>("/api/code/list", request);
    return response.data;
}

export async function getCode(id: string, useYn?: string) {
    const response = await api.get<CodeGroupDTO>(`/api/code/detail/${id}`, { params: { useYn } });
    return response.data;
}

export async function insertCode(form: CodeGroupDTO): Promise<void> {
    await api.post("/api/code/insert", form);
}

export async function updateCode(id: string, form: CodeGroupDTO): Promise<void> {
    await api.patch(`/api/code/update/${id}`, form);
}

export async function deleteCode(id: string): Promise<void> {
    await api.delete(`/api/code/delete/${id}`);
}
