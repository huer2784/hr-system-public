import { Box, Typography } from "@mui/material";
import { useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import DateField from "../../element/DateField";
export type SearchDateType = {
    strDt : string;
    finDt : string;
}

export type SearchDateProps = {
    onDateChnage : (searchDate : SearchDateType) => void;
    title : string|null;
    labelWidth?: number;
    value?: SearchDateType;
}

export default function SearchDate({onDateChnage, title, labelWidth, value} : SearchDateProps) {
    const [localDate, setSearchDate] = useState<SearchDateType>({strDt: "", finDt: ""});
    const searchDate = value ?? localDate;

    const handleDateChange = (name: keyof SearchDateType, value: Dayjs | null) => {
        if (value && !value.isValid()) return;

        const next = {
            ...searchDate,
            [name]: value ? value.format("YYYYMMDD") : "",
        };

        setSearchDate(next);
        //부모에게 전달
        onDateChnage({
            strDt : next.strDt,
            finDt : next.finDt
        });
    }

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography sx={{ minWidth: labelWidth ?? 60, width: labelWidth, flexShrink: 0, textAlign: 'right', mr: 2, whiteSpace: 'nowrap', fontWeight: 600, fontSize: 22, pr: labelWidth === undefined ? 2 : 0 }}>{title??""}</Typography>
            <DateField
                name="strDt"
                value={searchDate.strDt ? dayjs(searchDate.strDt, "YYYYMMDD", true) : null}
                onChange={value => handleDateChange("strDt", value)}
            />
            <Typography>-</Typography>
            <DateField
                name="finDt"
                value={searchDate.finDt ? dayjs(searchDate.finDt, "YYYYMMDD", true) : null}
                onChange={value => handleDateChange("finDt", value)}
            />
        </Box>

    )

}

