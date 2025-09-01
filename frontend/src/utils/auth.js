import {useAuthStore} from '../store/auth';
import axios from './axios';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';
import Swal from "sweetalert2";
import apiInstance from './axios';
import Toast from '../views/plugin/Toast'

// funciton login req parameters upon initiation some data
export const login = async (email, password) => {
    try {
        console.log('Sending login request:', { email, password }); // Debug log
        const { data, status } = await axios.post(`user/token/`, {
            email,
            password,
        });
        console.log('Login API Response:', { status, data }); // Debug log

        if (status === 200) {
            setAuthUser(data.access, data.refresh);
            
            Toast().fire({
                icon: "success",
                title: "Prihlasenie uspesne!"
                });
        }
        return { data, error: null };
    } catch (error) {
        const errorMessage = error.response?.data?.message || 'Something went wrong';
        console.error('Login error:', errorMessage, error.response); // Debug log
        return { data: null, error: errorMessage };
    }
};



export const register = async (full_name, email, password, password2) => {
    try {
        console.log('Sending register request:', { full_name, email, password, password2 }); // Debug log
        const { data, status } = await apiInstance.post('user/register/', {
            full_name,
            email,
            password,
            password2,
        });
        console.log('Register API Response:', { status, data }); // Debug log

        if (status === 201) {
            const loginResponse = await login(email, password);
            if (loginResponse.error) {
                return { data: null, error: `Login failed after registration: ${loginResponse.error}` };
            }
            return { data, error: null };
        } else {
            return { data: null, error: `Registration failed: Unexpected status ${status}` };
        }
    } catch (error) {
        const errorMessage =
            error.response?.data?.message ||
            Object.values(error.response?.data || {}).join(', ') ||
            'Something went wrong during registration';
        console.error('Registration error:', errorMessage, error.response); // Debug log
        return { data: null, error: errorMessage };
    }
};

// clear data from Cookie and delete access and refresh token
export const logout = () => {
    Cookies.remove('access_token'); // Fixed
    Cookies.remove('refresh_token'); // Fixed
    useAuthStore.getState().setUser(null);
    Toast().fire({
                icon: "success",
                title: "Prihlasenie uspesne!"
                });
};

// set usr data with data from Cookie, access and refresh tokens
export const setUser = async () => {
    const access_token = Cookies.get("access_token");
    const refresh_token = Cookies.get("refresh_token");

    if (!access_token || !refresh_token) {
        console.log("Tokens do not exist");
        return;
    }

    if (isAccessTokenExpired(access_token)) {
            try {
                const response = await getRefreshedToken(refresh_token);
                setAuthUser(response.access, response.refresh);
            } catch (error) {
                console.error('Failed to refresh token:', error);
                return;
            }
    } else {
        setAuthUser(access_token, refresh_token);
    }
};


export const setAuthUser = (access_token, refresh_token) => {
    Cookies.set('access_token', access_token, { expires: 1, secure: true }); // Fixed
    Cookies.set('refresh_token', refresh_token, { expires: 7, secure: true }); // Fixed
    const user = jwtDecode(access_token) ?? null;
    if (user) {
        useAuthStore.getState().setUser(user);
    }
    useAuthStore.getState().setLoading(false);
};




export const getRefreshedToken = async () => {
      

       const refresh_token = Cookies.get("refresh_token");
       const response = await axios.post(`user/token/refresh/`, {
           refresh: refresh_token,
       });
       
       return response.data;
   }





export const isAccessTokenExpired = (access_token) => {
    try {
        const decodedToken = jwtDecode(access_token)
        return decodedToken.exp < Date.now() / 1000
    } catch (error) {
        console.log(error) 
        return true
    }
};











