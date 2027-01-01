import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route} from 'react-router-dom';
import {AppProvider} from './context/AppContext';
import {Shell} from './components/ui';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Market from './pages/Market';
import Merchant from './pages/Merchant';
import Trace from './pages/Trace';
import Admin from './pages/Admin';
import Login from './pages/Login';
import AuthCallback from './pages/AuthCallback';
import Privacy from './pages/Privacy';
import ProductDetail from './pages/ProductDetail';
import XRay from './pages/XRay';
import {ProtectedRoute} from './lib/rbac';
import './index.css';

if('serviceWorker' in navigator){
 window.addEventListener('load',()=>{
  void navigator.serviceWorker.getRegistrations().then(registrations=>{
   registrations.forEach(registration=>{void registration.unregister()});
  });
  if('caches' in window){
   void caches.keys().then(keys=>{
    keys.filter(key=>key.includes('aeropulse')||key.includes('gateout')||key.includes('workbox')).forEach(key=>{void caches.delete(key)});
   });
  }
 });
}

createRoot(document.getElementById('root')!).render(
 <BrowserRouter>
  <AppProvider>
   <Shell>
    <Routes>
     <Route path="/" element={<Home/>}/>
     <Route path="/login" element={<Login/>}/>
     <Route path="/auth/callback" element={<AuthCallback/>}/>
     <Route path="/privacy" element={<Privacy/>}/>
     <Route path="/explore" element={<ProtectedRoute allowedRoles={['passenger','admin']}><Explore/></ProtectedRoute>}/>
     <Route path="/market" element={<ProtectedRoute allowedRoles={['passenger','admin']}><Market/></ProtectedRoute>}/>
     <Route path="/xray" element={<ProtectedRoute allowedRoles={['passenger','admin']}><XRay/></ProtectedRoute>}/>
     <Route path="/trace/:id" element={<Trace/>}/>
     <Route path="/product/:id" element={<ProductDetail/>}/>
     <Route path="/merchant" element={<ProtectedRoute allowedRoles={['merchant']}><Merchant/></ProtectedRoute>}/>
     <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><Admin/></ProtectedRoute>}/>
    </Routes>
   </Shell>
  </AppProvider>
 </BrowserRouter>
);
