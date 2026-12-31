import {createElement,Fragment,type ReactNode} from 'react';
import {Navigate,useLocation,useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext';

export type DemoRole='passenger'|'merchant'|'admin';
export type Permission=
 |'view_passenger_pages'
 |'view_wallet'
 |'place_orders'
 |'view_merchant_orders'
 |'update_locker_status'
 |'use_voice_bridge'
 |'view_spillover'
 |'view_admin'
 |'approve_ocop'
 |'control_city_alpha'
 |'view_aggregate_stats';

export const DEMO_ROLES={
 passenger:{label:'Khách quá cảnh',account:'Khách qua cảnh'},
 merchant:{label:'Hộ dân / HTX',account:'Hộ dân Lộc An – Bình Sơn / HTX Tân Triều'},
 admin:{label:'Quản trị Đô thị',account:'Ban Điều hành Đô thị Sân bay Long Thành'},
} as const;

export const ROLE_PERMISSIONS:Record<DemoRole,readonly Permission[]>={
 passenger:['view_passenger_pages','view_wallet','place_orders','use_voice_bridge'],
 merchant:['view_merchant_orders','update_locker_status','use_voice_bridge'],
 admin:['view_passenger_pages','view_spillover','view_admin','approve_ocop','control_city_alpha','view_aggregate_stats','use_voice_bridge'],
};

export function hasPermission(role:DemoRole,permission:Permission){
 return ROLE_PERMISSIONS[role].includes(permission);
}

export function ProtectedRoute({allowedRoles,children}:{allowedRoles:DemoRole[];children:ReactNode}){
 const {effectiveRole,profile,authReady}=useApp();
 const navigate=useNavigate();
 const location=useLocation();
 if(!authReady)return createElement('div',{className:'card mx-auto max-w-xl text-center','aria-live':'polite'},'Đang kiểm tra phiên đăng nhập…');
 if(!profile)return createElement(Navigate,{to:'/login',replace:true,state:{returnUrl:`${location.pathname}${location.search}${location.hash}`}});
 if(allowedRoles.includes(effectiveRole))return createElement(Fragment,null,children);
 const home=effectiveRole==='merchant'?'/merchant':effectiveRole==='admin'?'/admin':'/';
 return createElement('div',{className:'max-w-xl mx-auto card text-center space-y-4',role:'alert','aria-live':'assertive'},
  createElement('div',{className:'text-5xl font-bold text-[#0F263D]'},'403'),
  createElement('h1',{className:'text-2xl font-bold'},'Không có quyền truy cập'),
  createElement('p',{className:'text-sm text-slate-600'},'Vai trò ',createElement('b',null,DEMO_ROLES[effectiveRole].label),' không được phép truy cập khu vực này.'),
  createElement('button',{className:'btn on',onClick:()=>navigate(home)},'Về khu vực của bạn')
 );
}
