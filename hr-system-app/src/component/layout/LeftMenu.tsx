import * as React from 'react';

import {
  styled,
  useTheme,
  type Theme,
  type CSSObject,
} from '@mui/material/styles';

import MuiDrawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Collapse from '@mui/material/Collapse';

import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { HEADER_HEIGHT , type CustomTab, type Menu} from '../../types/common';

import {useSession} from '../../context/SessionContext';
import { useState } from "react"

import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import BeachAccessIcon from '@mui/icons-material/BeachAccess';
import ApprovalIcon from '@mui/icons-material/Approval';
import SettingsIcon from '@mui/icons-material/Settings';

const drawerWidth = 240;


/* =========================================================
   Drawer 스타일
   ========================================================= */

const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,

  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),

  overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),

  overflowX: 'hidden',

  width: `calc(${theme.spacing(7)} + 1px)`,

  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled('div')(({ theme }) => ({
  height: HEADER_HEIGHT,
  boxSizing: 'border-box',

  display: 'flex',
  alignItems: 'center',

  borderBottom: `1px solid ${theme.palette.divider}`,
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',

  '& .MuiDrawer-paper': {
    boxSizing: 'border-box',
  },

  variants: [
    {
      props: ({ open }) => open,

      style: {
        ...openedMixin(theme),

        '& .MuiDrawer-paper': {
          ...openedMixin(theme),
        },
      },
    },

    {
      props: ({ open }) => !open,

      style: {
        ...closedMixin(theme),

        '& .MuiDrawer-paper': {
          ...closedMixin(theme),
        },
      },
    },
  ],
}));


/* =========================================================
   Menu sx 스타일
   ========================================================= */

const menuStyles = {

    // DrawerHeader
    drawerHeader: (open: boolean) => ({
        justifyContent: open ? 'flex-end' : 'center',
        paddingRight: open ? 0.6 : 0,
        '& .MuiIconButton-root': {
            //width: 40,
            //height: 40,
        },

        '& svg': {
            //fontSize: 20,
        },
    }),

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
        px: open ? 2 : 1,
        justifyContent: open ? 'initial' : 'center',
    }),

    // 1depth Icon
    listItemIcon: (open: boolean) => ({
        minWidth: 0,
        width: open ? 'auto' : '100%',
        justifyContent: 'center',
        mr: open ? 2 : 0,

        '& svg': {
            //fontSize: 20,
        },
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

    // 2depth Icon
    subListItemIcon: (depth : number) => ({
        minWidth: depth*20,
        mr: 1.5,
        
        '& svg': {
        fontSize: 18,
        },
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
};

const menuIcons: Record<string, React.ComponentType> = {
    '/dashboard': DashboardIcon,
    '/employee': PeopleIcon,
    '/department': AccountTreeIcon,
    '/appointment': SwapHorizIcon,
    '/attendance': AccessTimeIcon,
    '/leave': BeachAccessIcon,
    '/approval': ApprovalIcon,
    '/system': SettingsIcon,
};


/* =========================================================
   LeftMenu
   ========================================================= */

type LeftMenuProps = {
  onMenuClick : (tab: CustomTab) => void;
}

type MenuProps = {
  menus : Menu[];
  open : boolean;
  depth : number;
  parentUrl : string;
  onMenuClick : (tab : CustomTab) => void;
}

type MenuItemProps = {
  menu : Menu;
  open : boolean;
  depth : number;
  parentUrl : string;
  onMenuClick : (tab : CustomTab) => void;
}


const MenuItem = ({menu, open, depth, parentUrl, onMenuClick} : MenuItemProps) => {

  const [childOpen, setChildOpen] = useState(false);
  const hasChildren = !!menu.childrens && menu.childrens.length > 0;
  const currentUrl = `${parentUrl}${menu.menuUrl}`;
  const MenuIcon = menuIcons[currentUrl] ?? null;
  
  return (
    <>
      <ListItem
        disablePadding
        sx={menuStyles.listItem}
      >

        <ListItemButton
          onClick={() => {
              if (!open) {
                  return;
              }
              setChildOpen(!childOpen);
              if(!hasChildren){
                onMenuClick({id:currentUrl,
                             label:menu.menuNm,
                             path:currentUrl                
                          });
              }
          }}
          sx={
            depth === 0
              ? menuStyles.listItemButton(open)
              : menuStyles.subListItemButton(depth)
          }
          >

          <ListItemIcon
            sx={
              depth === 0
                ? menuStyles.listItemIcon(open)
                : menuStyles.subListItemIcon(depth)
            }
          >
            {MenuIcon && <MenuIcon />}
          </ListItemIcon>

          <ListItemText
            primary={menu.menuNm}
            sx={
              depth === 0
                ? menuStyles.listItemText(open)
                : menuStyles.subListItemText
            }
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
          <MenuTree menus={menu.childrens} open={open} depth={depth+1} parentUrl={currentUrl} onMenuClick={onMenuClick}/>
        </Collapse>
      )}
    </>
  )
}

const MenuTree = ({menus, open, depth, parentUrl, onMenuClick} : MenuProps) => {
  return (
          <List sx={menuStyles.list}>
            {
              menus.map(menu => 
                <MenuItem key={menu.menuId} menu={menu} open={open} depth={depth} parentUrl={parentUrl} onMenuClick={onMenuClick}/>
              )
            }
          </List>
      )
  }

export default function LeftMenu({onMenuClick}: LeftMenuProps) {
  const theme = useTheme();

  const {sessionUser} = useSession();

  //console.log(JSON.stringify( sessionUser));

  const [open, setOpen] = useState(false);

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  return (
    <Drawer variant="permanent" open={open}>

      {/* =================================================
          Drawer 상단
          ================================================= */}

      <DrawerHeader sx={menuStyles.drawerHeader(open)}>

        {open ? (
          <IconButton onClick={handleDrawerClose}>
            {theme.direction === 'rtl'
              ? <ChevronRightIcon />
              : <ChevronLeftIcon />
            }
          </IconButton>
        ) : (
          <IconButton onClick={handleDrawerOpen}>
            <MenuIcon />
          </IconButton>
        )}

      </DrawerHeader>
      
      {/*
      전체메뉴 접을시 하위메뉴도 전부다 접기
      <MenuTree key={open ? 'open' : 'closed'} menus={sessionUser.menu} open={open} depth={0} onMenuClick={onMenuClick} parentUrl=""/> 
      */}
      <MenuTree menus={sessionUser.menu} open={open} depth={0} onMenuClick={onMenuClick} parentUrl=""/>
    </Drawer>
  );
}