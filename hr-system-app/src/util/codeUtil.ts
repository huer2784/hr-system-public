import { getCode, type CodeDTO } from "../component/page/system/code/codeApi";

export async function getActiveCodes(groupCd: string): Promise<CodeDTO[]> {
    const group = await getCode(groupCd, "1");
    return group.details ?? [];
}
