import type React from "react";
import DepartmentPage from "../component/page/department/DepartmentPage";
import EmployeePage from "../component/page/employee/EmployeePage";
import AppointmentPage from "../component/page/appointment/AppointmentPage";
import AttendancePage from "../component/page/attendance/AttendancePage";
import AttendnaceStatisticPage from "../component/page/attendance/AttendanceStatisticPage";
import ApprovalLinePage from "../component/page/approvalLine/ApprovalLinePage";
import LeavePage from "../component/page/leave/LeavePage";
import ApprovalPage from "../component/page/approval/ApprovalPage";
import SubmitPage from "../component/page/approval/SubmitPage";
import MenuPage from "../component/page/system/menu/MenuPage";
import PermissionPage from "../component/page/system/permission/PermissionPage";
import RolePage from "../component/page/system/role/RolePage";
import CodePage from "../component/page/system/code/CodePage";
import DashboardPage from "../component/page/dashboard/DashboardPage";

const componentMap : Record<string, React.ComponentType> = {
    //대시보드
    "/dashboard" : DashboardPage,   //대시보드

    //시스템관리
    "/system/menu" : MenuPage, //메뉴관리
    "/system/permission" : PermissionPage, //권한관리
    "/system/role" : RolePage, //역할관리
    "/system/code" : CodePage, //공통코드관리

    //인사관리
    "/employee/department" : DepartmentPage,    //조직관리
    "/employee/employeeList" : EmployeePage,    //직원관리
    "/employee/appointment" : AppointmentPage,  //인사발령

    //근태관리
    "/attendance/regist" : AttendancePage,  //근태등록
    "/attendance/statistic" : AttendnaceStatisticPage,  //근태현황

    //결재관리
    "/approval/list" : ApprovalLinePage,    //결재선관리
    "/approval/approval" : ApprovalPage, //결재함
    "/approval/submit" : SubmitPage, //상신함

    //휴가관리
    "/leave/regist" : LeavePage,

}

export default componentMap;
