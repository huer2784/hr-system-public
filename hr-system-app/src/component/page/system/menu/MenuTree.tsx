import { Box, Button } from "@mui/material";

import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Collapse from '@mui/material/Collapse';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import AddIcon from '@mui/icons-material/Add';
import {type MenuType} from "./menuApi";
import { useState } from "react";

const menuStyles = {
    // 전체 List
    list: {
        py: 0,
    },

    // 1menuh ListItem
    listItem: {
        display: 'block',
    },

    // 1menuh Button
    listItemButton: (open: boolean) => ({
        minHeight: 40,
        pl: open ? 2 : 1,
        justifyContent: open ? 'initial' : 'center',
    }),

    // 1menuh Text
    listItemText: (open: boolean) => ({
        opacity: open ? 1 : 0,

        '& .MuiTypography-root': {
        fontSize: '14px',
        },
    }),

    // 2menuh List
    subList: {
        py: 0,
    },

    // 2menuh Button
    subListItemButton: (menuh : number) => ({
        minHeight: 24,
        py: 0,
        pl: 3 + menuh*2,
        pr: 2,
    }),

    // 2menuh Text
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

type MenuItemProps = {
    menu : MenuType;
    open : boolean;
    menuh : number;
    onMenuClick : (menu : MenuType) => void;
    activeMenuId : string | null;
}

const MenuItem = ({menu, open, menuh, onMenuClick, activeMenuId} : MenuItemProps) => {
    const [childOpen, setChildOpen] = useState(false);
    const hasChildren = !!menu.childrens && menu.childrens.length > 0;

  return (
    <>
      <ListItem
        disablePadding
        sx={menuStyles.listItem}
      >

        <ListItemButton selected={activeMenuId === menu.menuId}
          onClick={() => {
              if (!open) {
                  return;
              }
              setChildOpen(!childOpen);

              onMenuClick(menu);

          }}
          sx={{
                ...(
                    menuh === 0
                        ? menuStyles.listItemButton(open)
                        : menuStyles.subListItemButton(menuh)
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
            primary={menu.menuNm}
            sx={{
                ...(menuh === 0
                    ? menuStyles.listItemText(open)
                    : menuStyles.subListItemText
                ),
            }}
          />

          {open && hasChildren && (
            childOpen
              ? <ExpandLessIcon sx={menuStyles.expandIcon} />
              : <ExpandMoreIcon sx={menuStyles.expandIcon} />
          )}

        </ListItemButton>
      </ListItem>

      {!!menu.childrens && menu.childrens.length > 0 && (
        <Collapse
          in={open && childOpen}
          timeout="auto"
          unmountOnExit
        >
            <MenuList menus={menu.childrens} open={open} menuh={menuh+1} onMenuClick={onMenuClick} activeMenuId={activeMenuId} />
        </Collapse>
      )}
    </>
  )
}

type MenuListProps = {
    menus : MenuType[];
    open : boolean;
    menuh : number;
    onMenuClick : (menu : MenuType) => void;
    activeMenuId : string | null;
}

const MenuList = ({menus, open, menuh, onMenuClick, activeMenuId} : MenuListProps) => {
    return (
        <List sx={menuStyles.list}>
            {
              menus.map(menu =>
                <MenuItem key={menu.menuId} menu={menu} open={open} menuh={menuh} onMenuClick={onMenuClick} activeMenuId={activeMenuId}/>
              )
            }
        </List>
    )
}

type MenuTreeProps = {
    menus : MenuType[];
    activeMenuId : string | null;
    onMenuClick : (menu : MenuType) => void;
    onAddClick : () => void;
}

export default function MenuTree({menus, activeMenuId, onMenuClick, onAddClick} : MenuTreeProps) {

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
                    <AccountTreeOutlinedIcon />
                    <Box>메뉴</Box>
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
            <MenuList menus={menus} open={true} menuh={0} onMenuClick={onMenuClick} activeMenuId={activeMenuId} />
        </Box>
    )
}
