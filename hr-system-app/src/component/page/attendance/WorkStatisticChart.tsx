import { createContext, useContext } from 'react';
import { Paper, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { ChartsTooltipContainer, useAxesTooltip } from '@mui/x-charts/ChartsTooltip';
import type { WorkStatistic } from './attendanceApi';

const StatisticContext = createContext<WorkStatistic[]>([]);

function formatWorkTime(seconds: number | null) {
    if (seconds == null) return '-';
    const minutes = Math.floor(seconds / 60);
    return `${Math.floor(minutes / 60)}시간 ${minutes % 60}분`;
}

function WorkStatisticTooltip() {
    const statistics = useContext(StatisticContext);
    const axes = useAxesTooltip();
    const statistic = statistics.find(item => item.workDt === axes?.[0]?.axisValue);
    if (!statistic) return null;

    const { workDt, dayOfWeek, workTimeSeconds } = statistic;
    const date = `${workDt.slice(0, 4)}-${workDt.slice(4, 6)}-${workDt.slice(6, 8)}`;

    return (
        <ChartsTooltipContainer trigger="axis">
            <Paper elevation={3} sx={{ px: 2, py: 1.5, border: '1px solid', borderColor: 'divider', display: 'grid', gridTemplateColumns: 'max-content auto 1fr', columnGap: 1, rowGap: 0.5, alignItems: 'baseline', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                <Typography variant="body2" sx={{ gridColumn: '1 / -1', textAlign: 'center', fontWeight: 700 }}>{date} ({dayOfWeek})</Typography>
                <Typography variant="body2">근무시간</Typography>
                <Typography variant="body2">:</Typography>
                <Typography variant="body2">{formatWorkTime(workTimeSeconds)}</Typography>
                <Typography variant="body2">상태</Typography>
                <Typography variant="body2">:</Typography>
                <Typography variant="body2">{'-'}</Typography>
            </Paper>
        </ChartsTooltipContainer>
    );
}

export default function WorkStatisticChart({ statistics, loading }: {
    statistics: WorkStatistic[];
    loading: boolean;
}) {
    const sortedStatistics = [...statistics].sort((a, b) => b.workDt.localeCompare(a.workDt));

    return (
        <StatisticContext.Provider value={sortedStatistics}>
            <BarChart
                height={260}
                loading={loading}
                xAxis={[{
                    scaleType: 'band',
                    categoryGapRatio: 0.9,
                    data: sortedStatistics.map(item => item.workDt),
                    valueFormatter: (value: string) => {
                        const item = sortedStatistics.find(statistic => statistic.workDt === value);
                        return `${Number(value.slice(4, 6))}.${Number(value.slice(6, 8))}(${item?.dayOfWeek ?? ''})`;
                    },
                }]}
                yAxis={[{
                    min: 0,
                    max: 10,
                    tickMinStep: 1,
                    label: '',
                    valueFormatter: (value: number) => `${value}시간`,
                    width: 70,
                }]}
                series={[{
                    id: 'work-hours',
                    label: '근무시간',
                    data: sortedStatistics.map(item => item.workTimeSeconds == null ? null : item.workTimeSeconds / 3600),
                    color: '#24a7ff',
                }]}
                grid={{ horizontal: true }}
                borderRadius={0}
                hideLegend
                slots={{ tooltip: WorkStatisticTooltip }}
                slotProps={{ tooltip: { trigger: 'axis' } }}
                localeText={{ noData: '근무 통계가 없습니다.', loading: '근무 통계를 불러오는 중입니다.' }}
            />
        </StatisticContext.Provider>
    );
}
