import Login from "./component/page/login/Login"
import { Routes, Route, Navigate } from "react-router-dom"
import MainLayout from "./component/layout/MainLayout"
import { useAuth } from "./context/AuthContext"

function App() {
   const {isInitialized, isAuthenticated} = useAuth();

   if (!isInitialized) {
    return null;
   }

    return (
      <Routes>
        {/*Login*/}
        <Route path="/login" element={isAuthenticated ? <Navigate to="/main" replace/> : <Login/>}/>
        
        {/*Main Layout*/}
        <Route path="/*" element={isAuthenticated ? <MainLayout/> : <Navigate to="/login" replace/>}/>
      </Routes>
    )
}

export default App
