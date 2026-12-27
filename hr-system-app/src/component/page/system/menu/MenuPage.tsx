import { Box } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAppMutation } from "../../../../util/useAppMutation";
import { useSystemMessage } from "../../../../context/SystemMessageContext";
import { useSession } from "../../../../context/SessionContext";
import type { Menu } from "../../../../types/common";
import api from "../../../../util/apiUtil";
import type { MenuForm, MenuType } from "./menuApi";
import { addMenu, deleteMenu, getMenus, updateMenu } from "./menuApi";
import MenuDetail from "./MenuDetail";
import MenuTree from "./MenuTree";

const defaultForm = {
    menuId: '',
    menuNm: '',
    parentMenuId: '',
    typeCd: '',
    menuUrl: '',
    sortOrder: 0,
    statusCd: '01',
    description: '',
}

const queryKey = ["menus"] as const;

function findMenu(menus: MenuType[], menuId: string): MenuType | undefined {
    for (const menu of menus) {
        if (menu.menuId === menuId) {
            return menu;
        }
        const child = findMenu(menu.childrens ?? [], menuId);
        if (child) {
            return child;
        }
    }
}

export default function MenuPage () {

    const {setSystemMessage} = useSystemMessage();
    const { sessionUser, setSessionUser } = useSession();

    const [selectedMenu, setSelectedMenu] = useState<MenuType | null>(null);

    const [form, setForm] = useState<MenuForm>(defaultForm);

    const handleMenuClick = (menu: MenuType) => {
        const isSame = selectedMenu?.menuId === menu.menuId;

        setSelectedMenu(isSame ? null : menu);

        setForm(
            isSame
                ? defaultForm
                : {
                    menuId: menu.menuId ?? '',
                    menuNm: menu.menuNm ?? '',
                    parentMenuId: menu.parentMenuId ?? '',
                    typeCd: menu.typeCd ?? '',
                    menuUrl: menu.menuUrl ?? '',
                    sortOrder: menu.sortOrder,
                    statusCd: menu.statusCd ?? '',
                    description: menu.description ?? '',
                }
        );
    };

    const handleAddClick = () => {
        setSelectedMenu(null);
        setForm({
            ...defaultForm,
            parentMenuId : (selectedMenu?.menuId ?? '')
        });
    }

    const refreshSessionMenu = async () => {
        try {
            const { data: menu } = await api.get<Menu[]>("/api/menu/list");
            const updatedUser = { ...sessionUser, menu };

            setSessionUser(updatedUser);
            sessionStorage.setItem("sessionUser", JSON.stringify(updatedUser));
        } catch {
            //alert("메뉴는 저장됐지만 좌측 메뉴를 갱신하지 못했습니다.");
        }
    };

    const addMutate = useAppMutation({
        mutationFn : addMenu,
        queryKey,
        onSuccess: refreshSessionMenu,
    });

    const updateMutate = useAppMutation({
        mutationFn : updateMenu,
        queryKey,
        onSuccess: refreshSessionMenu,
    });
    
    const deleteMutate = useAppMutation({
        mutationFn : deleteMenu,
        queryKey,
        onSuccess : () => {
            setSelectedMenu(null);
            setForm(defaultForm);
            return refreshSessionMenu();
        }
        // onSuccess: () => {
        //     refreshSessionMenu(); // 갱신을 시작하고 undefined를 반환
        // }
    
        // onSuccess: () => {
        //     return refreshSessionMenu(); // Promise를 반환해서 갱신 완료까지 기다림
        // }
    });

    const handleDeleteClick = () => {
        if(selectedMenu?.menuId){
            deleteMutate.mutate(selectedMenu.menuId);
        }else{
            alert("삭제할 메뉴를 선택해 주세요.");
        }
    }

    const handleSaveClick = () => {
        if (!form.menuId.trim()) {
            alert("메뉴ID를 입력해 주세요.");
            return;
        }
        if (!form.menuNm.trim()) {
            alert("메뉴명을 입력해 주세요.");
            return;
        }
        if (!form.parentMenuId.trim()) {
            alert("상위메뉴ID를 입력해 주세요.");
            return;
        }
        if (!form.menuUrl.trim()) {
            alert("메뉴URL을 입력해 주세요.");
            return;
        }
        if (form.sortOrder === null) {
            alert("순서를 입력해 주세요.");
            return;
        }
        if (form.statusCd !== '01' && form.statusCd !== '00') {
            alert("상태를 선택해 주세요.");
            return;
        }
        if (!form.description.trim()) {
            alert("설명을 입력해 주세요.");
            return;
        }
        if(selectedMenu?.menuId){
            updateMutate.mutate(form);
        }else{
            addMutate.mutate(form);
        }
    }

    const {data = [], error, isPending} = useQuery({
        queryKey,
        queryFn : () => getMenus(),
        retry : false,
        meta: {
            showLoading: true
        }
    });

    // 화면이 처음 마운트될 때 메시지 초기화
    useEffect(() => {
        setSystemMessage(null);
    }, [setSystemMessage]);

    useEffect(() => {
        if (error) {
            console.log(error);
            setSystemMessage({
                severity: "error",
                message: "메뉴 조회 중 오류가 발생하였습니다."
            });
        }
    }, [error, setSystemMessage]);

    if(isPending){
        return <></>
    }

    return (
        <Box sx={{
                position : "relative",
                height: "100%",
                minHeight: 0,
            }}>
            <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: '320px minmax(0, 1fr)',
                gap: 3, // MUI = 24px
                height: "100%",
                minHeight: 0,
                mx: 'auto',
            }}
            >
            <MenuTree menus={data} activeMenuId={selectedMenu?.menuId ?? null} onMenuClick={handleMenuClick}
                    onAddClick={handleAddClick}
            />
            <MenuDetail
                form={form}
                menuFullUrl={selectedMenu ? findMenu(data, selectedMenu.menuId)?.menuFullUrl ?? '' : ''}
                setForm={setForm}
                isReadonly={!!selectedMenu?.menuId}
                onSaveClick={handleSaveClick}
                onDeleteClick={handleDeleteClick}
            />
            </Box>
        </Box>
    )
}
