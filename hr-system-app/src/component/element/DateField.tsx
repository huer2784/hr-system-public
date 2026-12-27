import { IconButton, InputAdornment, TextField } from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import setRef from "@mui/utils/setRef";
import { useState } from "react";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/ko";
import customParseFormat from "dayjs/plugin/customParseFormat";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { usePickerContext } from "@mui/x-date-pickers/hooks";

dayjs.extend(customParseFormat);
dayjs.extend(utc);
dayjs.extend(timezone);

const SEOUL_TIME_ZONE = "Asia/Seoul";

function TypingDateField() {
    const picker = usePickerContext();
    const formattedValue = picker.value?.isValid() ? picker.value.format("YYYY-MM-DD") : "";
    const [lastValue, setLastValue] = useState(formattedValue);
    const [text, setText] = useState(formattedValue);

    if (lastValue !== formattedValue) {
        setLastValue(formattedValue);
        setText(formattedValue);
    }

    const parsed = dayjs(text, "YYYY-MM-DD", true);
    return (
        <TextField
            ref={node => setRef(picker.rootRef, node)} // setRef -> picker.rootRef.current = node;
            inputRef={node => picker.triggerRef(node)} //triggerRef -> 달력을 여는 기준 요소(node) 를 DatePicker에 등록하는 함수
            name={picker.name}
            size="small"
            placeholder="____-__-__"
            value={text}
            error={text.length === 10 && !parsed.isValid()}
            onChange={event => {
                const digits = event.target.value.replace(/\D/g, "").slice(0, 8);
                const next = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)].filter(Boolean).join("-");
                setText(next);
                const date = dayjs(next, "YYYY-MM-DD", true);
                if (!next || date.isValid()) {
                    setLastValue(next);
                    picker.setValue(next ? dayjs.tz(next, SEOUL_TIME_ZONE) : null);
                } else {
                    setLastValue("");
                    picker.setValue(null);
                }
            }}
            slotProps={{
                htmlInput: { inputMode: "numeric", 'aria-label': picker.name === "strDt" ? "시작일" : "종료일" },
                input: {
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton size="small" tabIndex={-1} aria-label="달력 열기" onClick={() => picker.setOpen(true)}>
                                <CalendarMonthIcon fontSize="small" />
                            </IconButton>
                        </InputAdornment>
                    ),
                },
            }}
            sx={picker.rootSx}
        />
    );
}

export type DateFieldProps = {
    name: string;
    value: Dayjs | null;
    onChange: (value: Dayjs | null) => void;
};

export default function DateField({ name, value, onChange }: DateFieldProps) {
    return (
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
            <DatePicker
                format="YYYY-MM-DD"
                name={name}
                timezone={SEOUL_TIME_ZONE}
                value={value?.isValid() ? dayjs.tz(value.format("YYYY-MM-DD"), SEOUL_TIME_ZONE) : value}
                onChange={onChange}
                slots={{ field: TypingDateField }}
                sx={{ width: 170 }}
            />
        </LocalizationProvider>
    );
}
