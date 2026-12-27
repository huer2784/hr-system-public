import { Box, Button, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { getAttendance, insertAttendance, updateAttendance } from "./attendanceApi";
import { useSession } from "../../../context/SessionContext";
import { useSystemMessage } from "../../../context/SystemMessageContext";
import { useAppMutation } from "../../../util/useAppMutation";
import QueryBuilderOutlinedIcon from '@mui/icons-material/QueryBuilderOutlined';
import axios from "axios";
import WorkStatisticChart from './WorkStatisticChart';
import AttendanceHistoryGrid from './AttendanceHistoryGrid';

const sectionSx = {
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 1,
    bgcolor: 'background.paper',
    p: 2,
    boxSizing: 'border-box',
} as const;

function formatAttendanceDateTime(value: string | null | undefined) {
    const match = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(value ?? "");
    return (
        <Box sx={{ width: 220, flexShrink: 0, display: 'grid', gridTemplateColumns: '80px 140px', alignItems: 'center', textAlign: 'center', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
            <Typography sx={{ fontSize: match ? '1.75rem' : '2rem', fontWeight: 600 }}>
                {match ? `${match[4]}:${match[5]}` : '--:--'}
            </Typography>
            <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                {match ? `(${match[1]}-${match[2]}-${match[3]})` : ''}
            </Typography>
        </Box>
    );
}

function TodayDate() {
    /*
    sv-SE : yyyy-mm-dd
    ko-KR : yyyy.mm.dd
    */
    const getToday = () => new Date().toLocaleString('sv-SE', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
    });
    const [today, setToday] = useState(getToday);

    useEffect(() => {
        const timer = setInterval(() => setToday(getToday()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <Typography component="time" dateTime={today} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.875rem', color: 'grey.500', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
            <QueryBuilderOutlinedIcon fontSize="small"/>{today}
        </Typography>
    );
}

function WorkTimer({ checkIn }: { checkIn: string }) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        // 컴포넌트가 사라지면 타이머 해제
        return () => clearInterval(timer);
    }, []);

    // yyyyMMddHHmmss를 한국 시간대의 날짜로 변환한다.
    const match = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(checkIn);
    const checkInDate = match
        ? new Date(`${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}+09:00`)
        : new Date(NaN);
        
    if (Number.isNaN(checkInDate.getTime())) {
        return <span>00:00:00</span>;
    }

    const seconds = Math.max(0, Math.floor((now - checkInDate.getTime()) / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    const pad = (value: number) => String(value).padStart(2, "0");

    return (
        <span>
            {pad(hours)}:{pad(minutes)}:{pad(remainingSeconds)}
        </span>
    );
}

function WorkTime({ checkOut }: { checkOut: string }) {
    const match = /^(\d{2})(\d{2})(\d{2})$/.exec(checkOut);

    return (
        <span>
            {match ? `${match[1]}:${match[2]}:${match[3]}` : "00:00:00"}
        </span>
    );
}

export default function AttendancePage() {
    const {setSystemMessage} = useSystemMessage();
    const {sessionUser} =  useSession();
    
    useEffect(() => {
        setSystemMessage(null);
    }, [setSystemMessage]);

    // attendance라는 이름으로 사용
    const attendanceQueryKey = ["Attendance", sessionUser?.empno];
    const { data, isFetching, isError } = useQuery({
        queryKey: attendanceQueryKey,
        //sessionUser는 null이나 undefined가 아니라고 확신한다
        queryFn: () => getAttendance(sessionUser!.empno),
        enabled: !!sessionUser?.empno,
    });
    
    

    const handleAttendanceError = (error: Error, duplicateMessage: string) => {
        if (axios.isAxiosError(error) && error.response?.status === 409) {
            window.alert(duplicateMessage);
            return true;
        }
    };

    const checkIn = useAppMutation({
        mutationFn: insertAttendance,
        queryKey: attendanceQueryKey,
        onError: (error) => handleAttendanceError(error, "이미 출근하셨습니다"),
    });

    const checkOut = useAppMutation({
        mutationFn: updateAttendance,
        queryKey: attendanceQueryKey,
        onError: (error) => handleAttendanceError(error, "이미 퇴근하셨습니다"),
    });

    const isBusy = isFetching || checkIn.isPending || checkOut.isPending;

    const handleCheckIn = () => {
        if (isBusy || !sessionUser) return;
        if (data?.checkOutDttm && !window.confirm("출근하시겠습니까?")) return;
        checkIn.mutate(sessionUser.empno);
    };

    const handleCheckOut = () => {
        if (isBusy || !sessionUser) return;
        if (data?.attendanceId == null) {
            setSystemMessage({ severity: "warning", message: "먼저 출근해주세요" });
            return;
        }
        checkOut.mutate(data.attendanceId);
    };
    
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                height: '100%',
                minHeight: 0,
                overflowY: 'auto',
            }}
        >
            <Box
                component="section"
                aria-labelledby="attendance-today-title"
                sx={{
                    flexShrink: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Typography id="attendance-today-title" component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>
                        오늘의 근무시간
                    </Typography>
                    <TodayDate />
                </Box>
                
                <Box sx={{ ...sectionSx, minHeight: 180, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(160px, 1fr) minmax(340px, 1fr)', lg: 'minmax(180px, 1.2fr) minmax(340px, 1.2fr) minmax(180px, 1.1fr)' }, alignItems: 'stretch', gap: 2 }}>
                    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Typography component="div" sx={{ fontSize: { xs: '1.5rem', sm: '2.5rem' }, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                            {/* 타이머 */}
                            {
                            data?.checkOutDttm ? <WorkTime checkOut={data?.workTime ?? ""}/> : <WorkTimer checkIn={data?.checkInDttm ?? ""} />
                        }
                        </Typography>
                    </Box>
                    <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 2, borderLeftWidth: { xs: 0, md: 1 }, borderLeftStyle: 'solid', borderLeftColor: 'divider', pl: { xs: 0, md: 2 } }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2.5 }}>
                            <Button variant="contained" onClick={handleCheckIn} disabled={isBusy || isError || !sessionUser} sx={{ width: 80, minWidth: 80, flexShrink: 0 }}>출근</Button>
                            {formatAttendanceDateTime(data?.checkInDttm)}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2.5 }}>
                            <Button variant="outlined" onClick={handleCheckOut} disabled={isBusy || isError || !sessionUser} sx={{ width: 80, minWidth: 80, flexShrink: 0 }}>퇴근</Button>
                            {formatAttendanceDateTime(data?.checkOutDttm)}
                        </Box>
                    </Box>
                    <Box sx={{ gridColumn: { xs: 'auto', md: '1 / -1', lg: 'auto' }, display: 'flex', alignItems: 'center', justifyContent: { xs: 'center', lg: 'flex-end' }, minWidth: 0, px: { xs: 2, lg: 3 }, borderRadius: 2, background: 'linear-gradient(90deg, transparent 0%, rgba(225, 241, 247, 0.5) 40%, rgba(222, 238, 245, 0.85) 100%)' }}>
                        <Box
                            component="img"
                            src={`${import.meta.env.BASE_URL}images/attendance/choices/option-04-no-clock.png`}
                            alt="사무실에 출근하고 퇴근하는 직장인 일러스트"
                            sx={{ display: 'block', width: '100%', maxWidth: 450, height: 120, objectFit: 'contain', opacity: 0.8 }}
                        />
                    </Box>
                </Box>
            </Box>
            <Box
                component="section"
                aria-labelledby="attendance-total-title"
                sx={{
                    flexShrink: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                }}
            >
                <Typography id="attendance-total-title" component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>
                    주간 근무시간
                </Typography>
                <Box sx={{ ...sectionSx, minHeight: 100 }}>
                    <WorkStatisticChart statistics={data?.workStatistic ?? []} loading={isFetching} />
                </Box>
            </Box>
            <Box
                component="section"
                aria-labelledby="attendance-detail-title"
                sx={{
                    minHeight: 200,
                    flex: '1 0 200px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                }}
            >
                <Typography id="attendance-detail-title" component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>
                    근무 상세내역
                </Typography>
                <Box sx={{ ...sectionSx, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                    <AttendanceHistoryGrid history={data?.hist ?? []} loading={isFetching} />
                </Box>
            </Box>
        </Box>
    )
}

