import api from "../../../util/apiUtil"

export type AttendanceDailyStatisticType = {
    targetDt: string;
    empno: string | null;
    deptId: string | null;
    deptNm: string | null;
    count: number;
}

export type AttendanceStatisticHistoryType = {
    targetDt: string;
    empno: string;
    name: string;
    deptId: string | null;
    deptNm: string | null;
    positionCd: string | null;
    status: string;
}

export type AttendacneStatiststicType = {
    work: AttendanceDailyStatisticType[];
    leave: AttendanceDailyStatisticType[];
    etc: AttendanceDailyStatisticType[];
    hist: AttendanceStatisticHistoryType[];
}

export type AttendanceStatisticParams = {
    deptId?: string;
    empno?: string;
    strDt: string;
    finDt: string;
}

export const getAttendanceStatistic = async(params: AttendanceStatisticParams): Promise<AttendacneStatiststicType> => {
    const response = await api.get<AttendacneStatiststicType>('/api/attendance/statistic', { params });
    return response.data;
}

export type WorkStatistic = {
    workDt: string;
    dayOfWeek: string;
    workTimeSeconds: number | null;
}

export type AttendanceType = {
    attendanceId: number | null;
    empno: string | null;
    name: string | null;
    workDt: string | null; // yyyyMMdd
    checkInDttm: string | null; // yyyyMMddHHmmss
    checkOutDttm: string | null; // yyyyMMddHHmmss
    typeCd: string | null;
    workTime: string | null; // HHmmss
    overTime: string | null; // HHmmss
    hist: AttendanceType[] | null; // 7일 이력
    workStatistic: WorkStatistic[];
}

export const getAttendance = async(empno : string) : Promise<AttendanceType> => {
    const response = await api.get<AttendanceType>(`/api/attendance/detail/${empno}`);
    //console.log(response.data);
    return response.data;
}

export const insertAttendance = async(empno: string) : Promise<void> => {
    await api.post('/api/attendance/insert', { empno });
}

export const updateAttendance = async(id : number) : Promise<void> => {
    await api.patch(`/api/attendance/update/${id}`, {});
}