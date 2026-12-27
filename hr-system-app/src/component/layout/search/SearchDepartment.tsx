import { getDepartments, type DepartmentType } from "../../page/department/departmentApi";
import { Box, ClickAwayListener, Collapse, IconButton, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSystemMessage } from "../../../context/SystemMessageContext";

const departmentSearchParams = { statusCd: "01" };
const queryKey = ["departments", departmentSearchParams] as const;

type SearchDeptTreeItemProps = {
    department : DepartmentType;
    onDeptClick : (department : DepartmentType) => void;
}

function SearchDeptTreeItem({ department, onDeptClick }: SearchDeptTreeItemProps) {
    const [expanded, setExpanded] = useState(false);
    const hasChildren = !!department.childrens?.length && department.childrens.length > 0;

    return (
        <Box>
            <Box onClick={() => onDeptClick(department)} sx={{
                display: 'flex',
                alignItems: 'center',
                minHeight: 32,
                gap: 0.5,
                borderRadius: 1,
                cursor: 'pointer',
                '&:hover': {
                    bgcolor: 'action.hover',
                },
            }}>
                {hasChildren ? (
                    <IconButton
                        size="small"
                        aria-label={`${department.deptNm} ${expanded ? '접기' : '펼치기'}`}
                        aria-expanded={expanded}
                        onClick={(event) => {
                            event.stopPropagation();
                            setExpanded(value => !value);
                        }}
                    >
                        {expanded ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
                    </IconButton>
                ) : <Box sx={{ width: 30, flexShrink: 0 }} />}
                <Typography sx={{ fontSize: 14 }}>
                    {department.deptNm}
                </Typography>
            </Box>

            {!!department.childrens && department.childrens.length > 0 && (
                <Collapse in={expanded} timeout="auto">
                    <Box sx={{ ml: 2, borderLeft: '1px solid', borderColor: 'divider' }}>
                        <SearchDeptTree departments={department.childrens} onDeptClick={onDeptClick}/>
                    </Box>
                </Collapse>
            )}
        </Box>
    );
}

type SearchDeptTreeProps = {
    departments : DepartmentType[];
    onDeptClick : (department : DepartmentType) => void;
}

function SearchDeptTree ({departments, onDeptClick} : SearchDeptTreeProps) {
    return (
        departments.map(department => <SearchDeptTreeItem key={department.deptId} department={department} onDeptClick={onDeptClick}/>)
    )
}

type SearchDepartmentProps = {
    onDeptClick : (department : DepartmentType) => void;
    deptId : string | null;
    title : string | null;
    labelWidth?: number;
    treeOnly?: boolean;
}

function findDepartment(departments : DepartmentType[], deptId : string) : DepartmentType | null {
    for(const department of departments) {
        if(department.deptId === deptId) return department;

        const found = findDepartment(department.childrens ?? [], deptId);

        if(found) return found;
    }

    return null;
}

export default function SearchDepartment({onDeptClick, deptId, title, labelWidth, treeOnly = false} : SearchDepartmentProps) {
    const {setSystemMessage} = useSystemMessage();
    const [open, setOpen] = useState(false);

    const {data: departments = [], error, isPending} = useQuery({
        queryKey,
        queryFn: () => getDepartments(departmentSearchParams),
        retry: false,
        meta: {
            showLoading: true
        }
    });

    useEffect(() => {
        if (error) {
            console.log(error);
            setSystemMessage({
                severity: "error",
                message: "부서 조회 중 오류가 발생하였습니다."
            });
        }
    }, [error, setSystemMessage]);

    const selectedDepartment = deptId ? findDepartment(departments, deptId) : null;

    const handleDeptClick = (department: DepartmentType) => {
        onDeptClick(department);    // 부모호출 callback
        setOpen(false);
    };

    if (isPending) {
        return <></>;
    }

    if (treeOnly) {
        return <SearchDeptTree departments={departments} onDeptClick={onDeptClick} />;
    }

    return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ minWidth: labelWidth ?? 60, width: labelWidth, flexShrink: 0, textAlign: 'right', mr: 2, whiteSpace: 'nowrap', fontWeight: 600, fontSize: 22 }}>{title??''}</Typography>
                <ClickAwayListener onClickAway={() => setOpen(false)}>
                    <Box sx={{ display: 'flex', alignItems: 'stretch', position: 'relative' }}>
                    <IconButton size="small" aria-label="조직 검색"
                        aria-expanded={open}
                        onClick={() => setOpen(open => !open)}
                        sx={{
                            width: 40,
                            flexShrink: 0,
                            border: '1px solid',
                            borderColor: 'divider',
                        }}>
                        <SearchIcon fontSize="small" />
                    </IconButton>
                    <TextField
                        size="small"
                        placeholder="조직 선택"
                        value={selectedDepartment?.deptNm ?? ''}
                        disabled
                        slotProps={{
                            input: { readOnly: true },
                            htmlInput: { 'aria-label': '선택한 조직' },
                        }}
                        sx={{
                            width: 240,
                            '& .MuiOutlinedInput-root': {
                                bgcolor: 'action.hover',
                            },
                            '& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'divider',
                                borderLeft: 0,
                            },
                            '& .MuiInputBase-input.Mui-disabled': {
                                WebkitTextFillColor: 'currentColor',
                                color: 'text.primary',
                            },
                        }}
                    />
                    <Box
                        sx={{
                            position: 'absolute',
                            display: open ? 'block' : 'none',
                            top: 'calc(100% + 4px)',
                            left: 0,
                            width: 280,
                            boxSizing: 'border-box',
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider',
                            boxShadow: 3,
                            zIndex: 10,
                        }}
                    >
                        <Typography sx={{ px: 2, py: 1, fontWeight: 600, borderBottom: '1px solid', borderColor: 'divider' }}>
                            조직 선택
                        </Typography>
                        <Box sx={{ p: 1.5, maxHeight: 300, overflow: 'auto' }}>
                            {open && <SearchDeptTree departments={departments} onDeptClick={handleDeptClick} /> }
                        </Box>
                    </Box>
                    </Box>
                </ClickAwayListener>
            </Box>        
    )
}
