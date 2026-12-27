import { Box, Button, MenuItem, TextField } from "@mui/material";
import ContentCopySharpIcon from '@mui/icons-material/ContentCopySharp';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import NumberField from "../../element/NumberField";
import type { DepartmentForm } from "./departmentApi";

const fieldWidth = 240;

type DepartmentDetailProps = {
    // department: DepartmentType | null;
    form: DepartmentForm;
    setForm: React.Dispatch<React.SetStateAction<DepartmentForm>>;
    isReadonly : boolean;
    onSaveClick : () => void;
    onDeleteClick : () => void;
}

const readonlyStyle = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'grey.200',
  },
};

export default function DepartmentDetail({form, setForm, isReadonly, onSaveClick, onDeleteClick} : DepartmentDetailProps) {
    // const hasChildren = department?.childrens && department.childrens.length > 0;
    const columns: GridColDef[] = [
        {
            field: 'empNo',
            headerName: '사번',
            width: 140,
        },
        {
            field: 'name',
            headerName: '이름',
            flex: 1,
            minWidth: 160,
        },
        {
            field: 'position',
            headerName: '직급',
            width: 140,
        },
        {
            field: 'jobTitle',
            headerName: '직책',
            width: 140,
        },
    ];

    const rows = [
        {
            id: 1,
            empNo: 'E00001',
            name: '홍길동',
            position: '과장',
            jobTitle: '팀장',
        },
        {
            id: 2,
            empNo: 'E00002',
            name: '김철수',
            position: '대리',
            jobTitle: '팀원',
        },
    ];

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
                <Box>조직정보</Box>
            </Box>

            {/* details */}
            <Box
                sx={{
                    p: 2,
                    display: 'grid',
                    gridTemplateColumns: '120px 1fr 120px 1fr',
                    gap: 2,
                    alignItems: 'center',
                    '& .MuiTextField-root': {
                        width: fieldWidth,
                    },
                }}
            >
                <Box>부서코드</Box>
                <TextField size="small" fullWidth 
                    sx={
                        isReadonly ? readonlyStyle : {}
                    }
                    slotProps={{
                        htmlInput : {
                            maxLength : 10,
                            readOnly : isReadonly
                        }
                    }}
                    placeholder="부서코드를 입력하세요"
                    name="deptId"
                    value={form?.deptId}
                    onChange={handleChange}
                />

                <Box>부서명</Box>
                <TextField size="small" fullWidth 
                    slotProps={{htmlInput: {maxLength: 20}}}
                    name="deptNm"
                    value={form?.deptNm}
                    onChange={handleChange}
                />

                <Box>상위부서</Box>
                <TextField size="small" fullWidth 
                    slotProps={{htmlInput: {maxLength: 10}}}
                    placeholder="부서코드를 입력하세요"
                    name="parentDeptId"
                    value={form?.parentDeptId}
                    onChange={handleChange}
                />

                <Box>관리자</Box>
                <TextField size="small" fullWidth
                    slotProps={{htmlInput: {maxLength: 10}}}
                    placeholder="사번을 입력하세요"
                    name="managerId"
                    value={form?.managerId}
                    onChange={handleChange}
                />

                <Box>순서</Box>
                <NumberField
                    size="small"
                    min={0}
                    max={999}
                    maxLength={3}
                    sx={{ width: fieldWidth, }}
                    name="sortOrder"
                    value={form?.sortOrder}
                    onValueChange={(value) => {
                        setForm(prev => ({
                            ...prev,

                            // ✅ [수정] 숫자값 직접 세팅
                            sortOrder: (value ?? 0)
                        }));
                    }}
                />

                <Box>상태</Box>
                <TextField select size="small" fullWidth
                    slotProps={{
                        select: {
                        displayEmpty: true,
                        },
                    }}
                    name="statusCd"
                    value={form?.statusCd}
                    onChange={handleChange}
                >
                    <MenuItem value="">::선택::</MenuItem>
                    <MenuItem value="01">사용</MenuItem>
                    <MenuItem value="02">미사용</MenuItem>
                </TextField>
                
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

            {/* 하단 Grid 영역 */}
            <Box
                sx={{
                    mx: 2,
                    mb: 2,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    pt: 2,
                }}
            >
                <Box sx={{ height: 300, width: '100%' }}>
                    <DataGrid
                        rows={rows}
                        columns={columns}
                        disableRowSelectionOnClick
                        hideFooter
                    />
                </Box>
            </Box>
        </Box>
    )
}