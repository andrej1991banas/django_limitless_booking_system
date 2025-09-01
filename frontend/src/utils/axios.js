import axios from 'axios'
import { API_BASE_URL } from './constants';


const apiInstance = axios.create ({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
        Accept: "application/json",
    },
});


export default apiInstance


// headers define what format of data we are accepting in frontend from backend
// can define any kind of data in the headers section 
 