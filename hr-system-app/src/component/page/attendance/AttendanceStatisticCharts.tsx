import { createContext, useContext } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { ChartsTooltipContainer, useAxesTooltip } from '@mui/x-charts/ChartsTooltip';
import dayjs from 'dayjs';
import type { AttendacneStatiststicType, AttendanceStatisticParams } from './attendanceApi';

const categories = [
    { id: 'work', label: '출근', color: '#24a7ff' },
    { id: 'leave', label: '휴가', color: '#45b88a' },
    { id: 'etc', label: '기타', color: '#f5ad42' },
] as const;
type DailyCount = { targetDt: string; work: number; leave: number; etc: number };
const DailyCountContext = createContext<DailyCount[]>([]);

function StatisticTooltip() {
    const dailyCounts = useContext(DailyCountContext);
    const axes = useAxesTooltip();
    const item = dailyCounts.find(row => row.targetDt === axes?.[0]?.axisValue);
    if (!item) return null;
    return (
        <ChartsTooltipContainer trigger="axis">
            <Paper elevation={3} sx={{ px: 2, py: 1.5, border: '1px solid', borderColor: 'divider' }}>
                {categories.map(category => (
                    <Typography key={category.id} variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: category.color }} />
                        {category.label} {item[category.id]}명
                    </Typography>
                ))}
            </Paper>
        </ChartsTooltipContainer>
    );
}

export default function AttendanceStatisticCharts({ data, params }: {
    data?: AttendacneStatiststicType;
    params: AttendanceStatisticParams | null;
}) {
    const dailyMap = new Map<string, DailyCount>();
    const addDate = (targetDt: string) => {
        if (!dailyMap.has(targetDt)) dailyMap.set(targetDt, { targetDt, work: 0, leave: 0, etc: 0 });
        return dailyMap.get(targetDt)!;
    };
    const startDate = params?.strDt ? dayjs(params.strDt) : null;
    const endDate = params?.finDt ? dayjs(params.finDt) : null;
    if (startDate?.isValid() && endDate?.isValid() && endDate.diff(startDate, 'day') <= 6) {
        for (let date = startDate; date.isValid() && !date.isAfter(endDate, 'day'); date = date.add(1, 'day')) {
            addDate(date.format('YYYYMMDD'));
        }
    }
    categories.forEach(({ id }) => {
        data?.[id].forEach(item => { addDate(item.targetDt)[id] += item.count ?? 0; });
    });
    const dailyCounts = [...dailyMap.values()].sort((a, b) => a.targetDt.localeCompare(b.targetDt));
    const maxDailyCount = dailyCounts.reduce((max, item) => Math.max(max, item.work, item.leave, item.etc), 0);
    const yAxisMax = maxDailyCount > 0 ? maxDailyCount * 1.1 : 1;
    const totals = categories.map(category => ({
        ...category, value: dailyCounts.reduce((sum, item) => sum + item[category.id], 0),
    }));
    const totalCount = totals.reduce((sum, item) => sum + item.value, 0);
    const formatPercent = (count: number) => `${totalCount > 0 ? Number((count / totalCount * 100).toFixed(1)) : 0}%`;
    // 0명 항목에는 표시용 크기만 부여하고 범례의 실제 인원은 유지한다.
    const pieData = totals.map(item => ({
        ...item,
        value: item.value === 0 ? Math.max(totalCount, 1) * 0.015 : item.value,
    }));
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 2 }}>
            <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600 }}>일자별 근태 현황</Typography>
                <DailyCountContext.Provider value={dailyCounts}>
                    <BarChart
                        height={280}
                        xAxis={[{ scaleType: 'band', categoryGapRatio: 0.4, barGapRatio: 0.2, data: dailyCounts.map(item => item.targetDt), label: '', valueFormatter: (value: string) => `${value.slice(4, 6)}.${value.slice(6, 8)}` }]}
                        yAxis={[{ min: 0, max: yAxisMax, tickMinStep: 1, label: '', width: 65, valueFormatter: (value: number) => `${value}명` }]}
                        series={categories.map(category => ({ ...category, data: dailyCounts.map(item => item[category.id]), valueFormatter: (value: number | null) => `${value ?? 0}명` }))}
                        grid={{ horizontal: true }}
                        slots={{ tooltip: StatisticTooltip }}
                        slotProps={{ tooltip: { trigger: 'axis' } }}
                        localeText={{ noData: '조회된 통계가 없습니다.'}}
                    />
                </DailyCountContext.Provider>
            </Box>
            <Box sx={{ minWidth: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                    <Typography sx={{ fontWeight: 600 }}>근태 비율</Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        {totals.map(item => (
                            <Typography key={item.id} variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color }} />
                                {item.label} {item.value}명 ({formatPercent(item.value)})
                            </Typography>
                        ))}
                    </Box>
                </Box>
                <PieChart
                    height={230}
                    series={[{
                        data: data ? pieData : [],
                        highlightScope: { highlight: 'item', fade: 'global' },
                        highlighted: { additionalRadius: 2 },
                        faded: { additionalRadius: 0 },
                        valueFormatter: item => {
                            const count = totals.find(total => total.id === item.id)?.value ?? 0;
                            return `${count}명 (${formatPercent(count)})`;
                        },
                    }]}
                    hideLegend
                    sx={{ '& .MuiPieArc-root.MuiPieArc-faded': { opacity: 0.75 } }}
                    slotProps={{ tooltip: { trigger: 'item' } }}
                    localeText={{ noData: '조회된 통계가 없습니다.'}}
                />
            </Box>
        </Box>
    );
}
