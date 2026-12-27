import api from "../../../util/apiUtil";
import type { Page } from "../../../types/common";

export type AppointmentType = {
    appointmentId: number;
    empno: string;
    name: string;
    appointmentDt: string;
    appointmentTypeCd: string;
    prevDeptId: string | null;
    prevDeptNm: string | null;
    nextDeptId: string | null;
    nextDeptNm: string | null;
    prevPositionCd: string | null;
    nextPositionCd: string | null;
    prevJobId: string | null;
    nextJobId: string | null;
    reason: string | null;
    statusCd: string | null;
};

export type AppointmentForm = {
    empno: string;
    appointmentDt: string;
    appointmentTypeCd: string;
    prevDeptId: string;
    nextDeptId: string;
    prevPositionCd: string;
    nextPositionCd: string;
    prevJobId: string;
    nextJobId: string;
    reason: string;
    statusCd: string;
};

export type AppointmentSearchParams = {
    empno?: string;
    appointmentDt?: string;
    appointmentTypeCd?: string;
    prevDeptId?: string;
    nextDeptId?: string;
};

export type RequestAppointmentType = {
    params: AppointmentSearchParams;
    page: Page;
};

export type ResponseAppointmentType = {
    contents: AppointmentType[];
    page: Page;
};

export const getAppointments = async (params: RequestAppointmentType): Promise<ResponseAppointmentType> => {
    const response = await api.post<ResponseAppointmentType>('/api/appointment/list', params);
    return response.data;
};

export const insertAppointment = async (form: AppointmentForm): Promise<void> => {
    await api.post('/api/appointment/insert', {
        ...form,
        appointmentDt: form.appointmentDt.replace(/-/g, ""),
    });
};

//Partial<T>는 타입 T의 모든 필드를 선택사항(?)으로 바꾸는 TypeScript 기능
export const updateAppointment = async (appointmentId: number, form: Partial<AppointmentForm>): Promise<void> => {
    await api.patch(`/api/appointment/update/${appointmentId}`, {
        ...form,
        appointmentDt: form.appointmentDt?.replace(/-/g, ""),
    });
};

export const deleteAppointment = async (appointmentId: number): Promise<void> => {
    await api.delete(`/api/appointment/delete/${appointmentId}`);
};
