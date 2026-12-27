import { Box, Button, MenuItem, TextField } from "@mui/material";
import ContentCopySharpIcon from '@mui/icons-material/ContentCopySharp';
import NumberField from "../../../element/NumberField";
import type { MenuForm } from "./menuApi";

const fieldWidth = 240;

type MenuDetailProps = {
    form: MenuForm;
    menuFullUrl: string;
    setForm: React.Dispatch<React.SetStateAction<MenuForm>>;
    isReadonly : boolean;
    onSaveClick : () => void;
    onDeleteClick : () => void;
}

const readonlyStyle = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'grey.200',
  },
};

export default function MenuDetail({form, menuFullUrl, setForm, isReadonly, onSaveClick, onDeleteClick} : MenuDetailProps) {
    const handleChange = (e : React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const {name, value} = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    }

    return (
        <Box
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                bgcolor: 'background.paper',
                height: '100%',
                overflow: 'auto',
            }}
        >
            {/* title */}
            <Box
                sx={{
                    px: 2,
                    py: 1.5,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    fontSize: '22px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    lineHeight: 1,
                }}
            >
                <ContentCopySharpIcon/>
                <Box>메뉴정보</Box>
            </Box>

            {/* details */}
            <Box
                sx={{
                    p: 2,
                    display: 'grid',
                    gridTemplateColumns: '120px 1fr 120px 1fr',
                    gap: 2,
                    alignItems: 'center',
                    '& .MuiTextField-root:not(.menu-wide-field)': {
                        width: fieldWidth,
                    },
                }}
            >
                <Box component="label" htmlFor="menu-id">메뉴ID</Box>
                <TextField size="small" fullWidth
                    sx={
                        isReadonly ? readonlyStyle : {}
                    }
                    slotProps={{
                        htmlInput : {

                            readOnly : isReadonly
                        }
                    }}
                    placeholder="메뉴ID를 입력하세요"
                    id="menu-id" name="menuId"
                    value={form?.menuId}
                    onChange={handleChange}
                />

                <Box component="label" htmlFor="menu-name">메뉴명</Box>
                <TextField size="small" fullWidth
                    id="menu-name" name="menuNm"
                    value={form?.menuNm}
                    onChange={handleChange}
                />

                <Box component="label" htmlFor="parent-menu-id">상위메뉴ID</Box>
                <TextField size="small" fullWidth
                    placeholder="메뉴ID를 입력하세요"
                    id="parent-menu-id" name="parentMenuId"
                    value={form?.parentMenuId}
                    onChange={handleChange}
                />

                <Box id="menu-type-label">유형</Box>
                <TextField select size="small" fullWidth
                    slotProps={{
                        select: {
                            displayEmpty: true,
                            labelId: "menu-type-label",
                        },
                    }}
                    name="typeCd"
                    value={form.typeCd}
                    onChange={handleChange}
                >
                    <MenuItem value="">::선택::</MenuItem>
                    <MenuItem value="01">메인</MenuItem>
                    <MenuItem value="02">팝업</MenuItem>
                </TextField>

                <Box component="label" htmlFor="menu-url">메뉴URL</Box>
                <TextField className="menu-wide-field" id="menu-url" size="small" name="menuUrl" value={form.menuUrl}
                    onChange={handleChange} sx={{ gridColumn: '2 / -1' }}
                />

                <TextField
                    className="menu-wide-field"
                    id="menu-full-url"
                    size="small"
                    value={menuFullUrl}
                    slotProps={{
                        input: { readOnly: true },
                        htmlInput: { 'aria-label': '전체 메뉴URL' },
                    }}
                    sx={{ ...readonlyStyle, gridColumn: '2 / -1' }}
                />

                <Box component="label" htmlFor="menu-sort-order" sx={{ gridColumn: 1 }}>순서</Box>
                <NumberField
                    id="menu-sort-order"
                    size="small"
                    min={0}
                    max={999}
                    maxLength={3}
                    sx={{ width: fieldWidth }}
                    name="sortOrder"
                    value={form.sortOrder}
                    onValueChange={value => setForm(prev => ({ ...prev, sortOrder: value }))}
                />

                <Box id="menu-status-label" sx={{ gridColumn: 1 }}>상태</Box>
                <TextField
                    id="menu-status"
                    select
                    size="small"
                    name="statusCd"
                    value={form.statusCd}
                    onChange={handleChange}
                    slotProps={{ select: { labelId: 'menu-status-label', displayEmpty: true } }}
                >
                    <MenuItem value="">::선택::</MenuItem>
                    <MenuItem value="01">사용</MenuItem>
                    <MenuItem value="00">미사용</MenuItem>
                </TextField>

                <Box component="label" htmlFor="menu-description" sx={{ gridColumn: 1 }}>설명</Box>
                <TextField className="menu-wide-field" id="menu-description" size="small" name="description" value={form.description}
                    onChange={handleChange} multiline minRows={3} sx={{ gridColumn: '2 / -1' }}
                />

                {/* 버튼 영역 */}
                <Box
                    sx={{
                        gridColumn: '1 / -1',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        mt: 1,
                        gap : 2,
                    }}
                >
                    <Button
                        variant="contained"
                        size="small"
                        sx={{
                            minWidth: 72,
                        }}
                        onClick={onDeleteClick}
                    >
                        삭제
                    </Button>
                    <Button
                        variant="contained"
                        size="small"
                        sx={{
                            minWidth: 72,
                        }}
                        onClick={onSaveClick}
                    >
                        저장
                    </Button>
                </Box>
            </Box>

        </Box>
    )
}
