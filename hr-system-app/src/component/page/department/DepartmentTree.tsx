import { Box, Button } from "@mui/material";

import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Collapse from '@mui/material/Collapse';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import AddIcon from '@mui/icons-material/Add';
import {type DepartmentType} from "./departmentApi";
import { useState } from "react";

const deptStyles = {
    // 전체 List
    list: {
        py: 0,
    },

    // 1depth ListItem
    listItem: {
        display: 'block',
    },

    // 1depth Button
    listItemButton: (open: boolean) => ({
        minHeight: 40,
        pl: open ? 2 : 1,
        justifyContent: open ? 'initial' : 'center',
    }),

    // 1depth Text
    listItemText: (open: boolean) => ({
        opacity: open ? 1 : 0,

        '& .MuiTypography-root': {
        fontSize: '14px',
        },
    }),

    // 2depth List
    subList: {
        py: 0,
    },

    // 2depth Button
    subListItemButton: (depth : number) => ({
        minHeight: 24, 
        py: 0,
        pl: 3 + depth*2,
        pr: 2,
    }),

    // 2depth Text
    subListItemText: {
        '& .MuiTypography-root': {
        fontSize: '14px',
        },
    },

    // Expand Icon
    expandIcon: {
        fontSize: 20,
    },
}

type DepartmentItemPorps = {
    department : DepartmentType;
    open : boolean;
    depth : number;
    onDeptClick : (department : DepartmentType) => void;
    activeDeptId : string | null;
}

const DepartmentItem = ({department, open, depth, onDeptClick, activeDeptId} : DepartmentItemPorps) => {
    const [childOpen, setChildOpen] = useState(false);
    const hasChildren = !!department.childrens && department.childrens.length > 0;

  return (
    <>
      <ListItem
        disablePadding
        sx={deptStyles.listItem}
      >

        <ListItemButton selected={activeDeptId === department.deptId}
          onClick={() => {
              if (!open) {
                  return;
              }
              setChildOpen(!childOpen);

              onDeptClick(department);
              
          }}
          sx={{
                ...(
                    depth === 0
                        ? deptStyles.listItemButton(open)
                        : deptStyles.subListItemButton(depth)
                ),

                '&.Mui-selected': {
                    bgcolor: 'action.selected',
                },

                '&.Mui-selected:hover': {
                    bgcolor: 'action.selected',
                },
            }}
          >

          <ListItemText
            primary={department.deptNm}
            sx={{
                ...(depth === 0
                    ? deptStyles.listItemText(open)
                    : deptStyles.subListItemText
                ),
            }}
          />

          {open && hasChildren && (
            childOpen
              ? <ExpandLessIcon sx={deptStyles.expandIcon} />
              : <ExpandMoreIcon sx={deptStyles.expandIcon} />
          )}

        </ListItemButton>
      </ListItem>

      {!!department.childrens && department.childrens.length > 0 && (
        <Collapse
          in={open && childOpen}
          timeout="auto"
          unmountOnExit
        >
            <DepartmentList departments={department.childrens} open={open} depth={depth+1} onDeptClick={onDeptClick} activeDeptId={activeDeptId} />
        </Collapse>
      )}
    </>
  )
}

type DepartmentListPorps = {
    departments : DepartmentType[];
    open : boolean;
    depth : number;
    onDeptClick : (department : DepartmentType) => void;
    activeDeptId : string | null;
}

const DepartmentList = ({departments, open, depth, onDeptClick, activeDeptId} : DepartmentListPorps) => {
    return (
        <List sx={deptStyles.list}>
            {
              departments.map(department => 
                <DepartmentItem key={department.deptId} department={department} open={open} depth={depth} onDeptClick={onDeptClick} activeDeptId={activeDeptId}/>
              )
            }
        </List>
    ) 
}

type DepartmentTreeProps = {
    departments : DepartmentType[];
    activeDeptId : string | null;
    onDeptClick : (department : DepartmentType) => void;
    onAddClick : () => void;
}

export default function DepartmentTree({departments, activeDeptId, onDeptClick, onAddClick} : DepartmentTreeProps) {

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
            <Box
                sx={{
                    p: 1.5,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        fontSize: '22px',
                        fontWeight: 600,
                        lineHeight: 1,
                    }}
                >
                    <CorporateFareIcon />
                    <Box>조직도</Box>
                </Box>

                <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={onAddClick}
                >
                    추가
                </Button>
            </Box>
            <DepartmentList departments={departments} open={true} depth={0} onDeptClick={onDeptClick} activeDeptId={activeDeptId} />
        </Box>
    )
}