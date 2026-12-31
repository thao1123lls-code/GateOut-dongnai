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
<<<<<<< HEAD
     <Route path="/xray" element={<ProtectedRoute allowedRoles={['passenger','admin']}><XRay/></ProtectedRoute>}/>
     <Route path="/trace/:id" element={<Trace/>}/>
     <Route path="/product/:id" element={<ProductDetail/>}/>
     <Route path="/merchant" element={<ProtectedRoute allowedRoles={['merchant']}><Merchant/></ProtectedRoute>}/>
=======
     <Route path="/trace/:id" element={<ProtectedRoute allowedRoles={['passenger','admin']}><Trace/></ProtectedRoute>}/>
     <Route path="/merchant" element={<ProtectedRoute allowedRoles={['merchant','admin']}><Merchant/></ProtectedRoute>}/>
>>>>>>> e63e8ea601f9d698d1f6e0270ec3c1b7f0fb0ff6
     <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><Admin/></ProtectedRoute>}/>
    </Routes>
   </Shell>
  </AppProvider>
 </BrowserRouter>
);
