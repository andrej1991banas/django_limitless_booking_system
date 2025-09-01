import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/auth";


const PrivateRoute = ({children}) => {
    const loggedIn = useAuthStore((state) => state.isLoggedIn)();

    return loggedIn ? <> {children}</> : <Navigate to='/login/' /> ;
};

export default PrivateRoute;

// the private route is for setting default access for loggedin user to access some pages. 
// it is default condition what will hapen if the user si not auth 