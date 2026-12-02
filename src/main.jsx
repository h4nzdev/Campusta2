import React,{useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,useLocation} from 'react-router-dom'
import {AppProvider,useApp} from './context/AppContext'
import {PublicLayout} from './components/layout/PublicLayout'
import {AppLayout} from './components/layout/AppLayout'
import {RequireRole} from './features/auth/RequireRole'
import {ToastRegion} from './components/ui/ToastRegion'
import {InstallAppPrompt} from './features/pwa/InstallAppPrompt'
import {registerServiceWorker} from './features/pwa/registerServiceWorker'
import {Landing} from './pages/public/Landing'
import {HowItWorks} from './pages/public/HowItWorks'
import {Help} from './pages/public/Help'
import {About} from './pages/public/About'
import {Login} from './pages/public/Login'
import {Register} from './pages/public/Register'
import {Unauthorized} from './pages/public/Unauthorized'
import {NotFound} from './pages/public/NotFound'
import {ReporterDashboard} from './pages/reporter/ReporterDashboard'
import {ReportConcern} from './pages/reporter/ReportConcern'
import {ReportDetail} from './pages/reporter/ReportDetail'
import {MyReports} from './pages/reporter/MyReports'
import {Scan} from './pages/reporter/Scan'
import {PersonnelDashboard} from './pages/personnel/PersonnelDashboard'
import {PersonnelTasks} from './pages/personnel/PersonnelTasks'
import {PersonnelTaskDetail} from './pages/personnel/PersonnelTaskDetail'
import {AdminDashboard} from './pages/admin/AdminDashboard'
import {AdminTickets} from './pages/admin/AdminTickets'
import {AdminTicketDetail} from './pages/admin/AdminTicketDetail'
import {AdminLocations} from './pages/admin/AdminLocations'
import {AdminLocationQR} from './pages/admin/AdminLocationQR'
import {Directory} from './pages/admin/Directory'
import {History} from './pages/admin/History'
import {NotificationsPage} from './features/notifications/NotificationsPage'
import {SettingsPage} from './features/settings/SettingsPage'
import './styles/index.css'
const groups=[
 ['app',['student','faculty'],ReporterDashboard,{'report':ReportConcern,'reports':MyReports,'reports/:id':ReportDetail,scan:Scan}],
 ['personnel',['personnel'],PersonnelDashboard,{tasks:PersonnelTasks,'tasks/:id':PersonnelTaskDetail}],
 ['admin',['admin'],AdminDashboard,{tickets:AdminTickets,'tickets/:id':AdminTicketDetail,locations:AdminLocations,'locations/:id/qr':AdminLocationQR,reports:History}]
]
function App(){const {pathname}=useLocation(); const {settings}=useApp();useEffect(()=>{document.documentElement.dataset.reduceMotion=String(!!settings.reducedMotion)},[settings.reducedMotion]);useEffect(()=>{window.scrollTo({top:0,behavior:'instant'})},[pathname]);return <><Routes><Route element={<PublicLayout/>}><Route index element={<Landing/>}/>{Object.entries({'how-it-works':HowItWorks,help:Help,about:About,unauthorized:Unauthorized,'*':NotFound}).map(([path,Page])=><Route key={path} path={path} element={React.createElement(Page)}/>)}</Route><Route path="login" element={<Login/>}/><Route path="register" element={<Register/>}/>{groups.map(([base,roles,Dashboard,pages])=><Route key={base} path={base} element={<RequireRole roles={roles}><AppLayout/></RequireRole>}><Route index element={React.createElement(Dashboard)}/>{Object.entries({...pages,notifications:NotificationsPage,settings:SettingsPage}).map(([path,Page])=><Route key={path} path={path} element={React.createElement(Page)}/>)}{base==='admin'&&['categories','personnel','users'].map(kind=><Route key={kind} path={kind} element={<Directory key={kind} kind={kind}/>}/>)}</Route>)}</Routes><ToastRegion/><InstallAppPrompt/></>}
registerServiceWorker()
createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><AppProvider><App/></AppProvider></BrowserRouter></React.StrictMode>)
