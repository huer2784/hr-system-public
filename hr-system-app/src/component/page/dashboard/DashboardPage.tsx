import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
import { Alert, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useSession } from "../../../context/SessionContext";
import { getDashboard } from "./dashboardApi";

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
const maxCalendarWeeks = 6;
const calendarDayCellHeight = 71;
const calendarHeaderHeight = 36;
const calendarTableHeight = maxCalendarWeeks * calendarDayCellHeight + calendarHeaderHeight + 2;
const sampleAttendance = [""];
const approvalRowStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 };
const approvalLabelStyle = { fontSize: 18, fontWeight: 600 };
const approvalCountStyle = { m: 0, fontSize: 18 };
const notices = [
    { title: "인사이동 공지", date: "2026.11.01" },
    { title: "인사페이지 재기동", date: "2026.10.15" },
    { title: "휴가신청 양식 변경", date: "2026.07.01" },
    { title: "결재선관리 확인요청", date: "2026.03.03" },
    { title: "근무시간 조정", date: "2026.01.03" },
];
const panelTitleStyle = { display: "flex", alignItems: "center", gap: 0.75, fontWeight: 600 };
const panelStyle = {
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    bgcolor: "background.paper",
    minWidth: 0,
    minHeight: 0,
    p: 2,
};

export default function DashboardPage() {
    const { sessionUser } = useSession();
    const { data, error } = useQuery({
        queryKey: ["dashboard", sessionUser.empno],
        queryFn: getDashboard,
        enabled: !!sessionUser.empno,
        retry: false,
        meta: { showLoading: true },
    });
    const approval = data?.approval;

    const month = dayjs().startOf("month"); // 이번달 1일
    const firstWeekday = month.day();   // 이번달 1일의 요일(일:0, 월:1, 화:2, 수:3, 목:4, 금:5, 토:6)
    const weekCount = Math.ceil((firstWeekday + month.daysInMonth()) / weekdays.length);    // month.daysInMonth() : 이번달은 총 며칠인지

    const tableRows = [];

    for(let week=0;week<weekCount;week++){
        tableRows.push(
            <TableRow key={week}>
                {weekdays.map((weekday, column) => {
                    const day = week * weekdays.length + column - firstWeekday + 1;
                    const inMonth = day >= 1 && day <= month.daysInMonth();

                    return (
                        <TableCell key={weekday} sx={{
                            height: calendarDayCellHeight,
                            boxSizing: "border-box",
                            verticalAlign: "top",
                            py: 0.25,
                            lineHeight: "18px",
                            borderRight: "1px solid",
                            borderBottom: "1px solid",
                            borderColor: "divider",
                            "&:last-child": { borderRight: 0 },
                        }}>
                            {inMonth && (
                                <>
                                    <Box>{day}</Box>
                                    {sampleAttendance.map(label => (
                                        <Typography key={label} component="div" variant="caption" noWrap sx={{ minHeight: "16px", lineHeight: "16px" }}>
                                            {day === 1 ? label : null}
                                        </Typography>
                                    ))}
                                </>
                            )}
                        </TableCell>
                    );
                })}
            </TableRow>
        );
    }
    

    return (
        <Box sx={{ display: "grid", gridTemplateRows: "auto minmax(min-content, 1fr)", gap: 2, height: "100%", overflow: "auto" }}>
            <Box component="section" aria-labelledby="dashboard-schedule" sx={{
                ...panelStyle,
                border: 0,
                p: 0,
                display: "flex",
                flexDirection: "column",
            }}>
                {/* <Typography id="dashboard-schedule" component="h2" variant="h6" sx={{ fontWeight: 600 }}>일정</Typography> */}
                <Typography sx={{ textAlign: "center", fontSize: 28, fontWeight: 600, mb: 1 }}>
                    {month.format("YYYY년  MM월")}
                </Typography>
                <TableContainer sx={{ flex: "0 0 auto", height: calendarTableHeight, boxSizing: "border-box", borderRadius: "4px 4px 0 0" }}>
                    <Table size="small" aria-label={`${month.format("YYYY년 MM월")} 일정`} sx={{
                        tableLayout: "fixed",
                        border: "1px solid",
                        borderColor: "divider",
                        borderBottom: 0,
                    }}>
                        <TableHead sx={{ bgcolor: "action.hover" }}>
                            <TableRow>
                                {weekdays.map(day => (
                                    <TableCell key={day} scope="col" align="center" sx={{ height: calendarHeaderHeight, boxSizing: "border-box", py: 0, fontWeight: 600 }}>{day}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {tableRows}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 2, minHeight: 0 }}>
                <Box component="section" aria-labelledby="dashboard-approval" sx={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0, minHeight: 0 }}>
                    <Typography id="dashboard-approval" component="h2" variant="h6" sx={panelTitleStyle}>
                        <DescriptionOutlinedIcon fontSize="small" />
                        결재
                    </Typography>
                    {error && <Alert severity="error">결재 건수 조회 중 오류가 발생하였습니다.</Alert>}
                    <Box component="dl" sx={{ ...panelStyle, py: 1, flex: 1, m: 0, display: "grid", gridTemplateRows: "repeat(6, minmax(28px, 1fr))" }}>
                        <Box sx={approvalRowStyle}>
                            <Typography component="dt" sx={{ display: "flex", fontSize: 18 }}>
                                <Box component="span" sx={{ width: "3em", fontWeight: 600 }}>상신</Box>
                                미결재
                            </Typography>
                            <Typography component="dd" sx={approvalCountStyle}>{approval?.submitNotApprovalCnt ?? "–"}건</Typography>
                        </Box>
                        <Box sx={approvalRowStyle}>
                            <Typography component="dt" sx={{ fontSize: 18, marginInlineStart: "3em" }}>결재진행중</Typography>
                            <Typography component="dd" sx={approvalCountStyle}>{approval?.submitApprovalCnt ?? "–"}건</Typography>
                        </Box>
                        <Box sx={approvalRowStyle}>
                            <Typography component="dt" sx={{ fontSize: 18, marginInlineStart: "3em" }}>결재완료</Typography>
                            <Typography component="dd" sx={approvalCountStyle}>{approval?.submitCompleteCnt ?? "–"}건</Typography>
                        </Box>
                        <Box sx={approvalRowStyle}>
                            <Typography component="dt" sx={approvalLabelStyle}>취소</Typography>
                            <Typography component="dd" sx={approvalCountStyle}>{approval?.submitCancelCnt ?? "–"}건</Typography>
                        </Box>
                        <Box sx={approvalRowStyle}>
                            <Typography component="dt" sx={approvalLabelStyle}>반려</Typography>
                            <Typography component="dd" sx={approvalCountStyle}>{approval?.submitRefuseCnt ?? "–"}건</Typography>
                        </Box>
                        <Box sx={approvalRowStyle}>
                            <Typography component="dt" sx={approvalLabelStyle}>결재 대상</Typography>
                            <Typography component="dd" sx={approvalCountStyle}>{approval?.approvalCnt ?? "–"}건</Typography>
                        </Box>
                    </Box>
                </Box>
                <Box component="section" aria-labelledby="dashboard-notices" sx={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0, minHeight: 0 }}>
                    <Typography id="dashboard-notices" component="h2" variant="h6" sx={panelTitleStyle}>
                        <PushPinOutlinedIcon fontSize="small" />
                        공지사항
                    </Typography>
                    <Box sx={{ ...panelStyle, py: 1, flex: 1, display: "grid", gridTemplateRows: `repeat(${notices.length}, minmax(24px, 1fr))` }}>
                        {notices.map(({ title, date }) => (
                            <Box key={title} sx={{
                                display: "grid",
                                gridTemplateColumns: "minmax(0, 8fr) minmax(max-content, 2fr)",
                                alignItems: "center",
                                gap: 1,
                                borderBottom: "1px solid",
                                borderColor: "divider",
                            }}>
                                <Typography variant="body2" noWrap sx={{ fontSize: 15, fontWeight: 700 }}>{title}</Typography>
                                <Typography variant="body2" sx={{ fontSize: 15, fontWeight: 700, textAlign: "right", color: "text.secondary" }}>
                                    {date}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
