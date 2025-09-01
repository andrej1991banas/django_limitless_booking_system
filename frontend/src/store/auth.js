import {create} from 'zustand'
import {mountStoreDevtool} from 'simple-zustand-devtools'
import useAxios from '../utils/useAxios';
import Cookies from 'js-cookie';

// this is variable that will store Auth instance of the user in the store of the app
//  whenever we call this variable we get info aabout users if they are auth or not 
// this is store for authenticated users and their data 
const useAuthStore = create((set, get) => ({
    allUserData: null,
    loading: false,

    user: () => ({
        user_id: get().allUserData?.user_id || null,
        username: get().allUserData?.username || null,
    }),
// this function setUser will set data of the certain user in variable we can work with later
    setUser: (user) => set({
        allUserData: user
    }),

    setLoading: (loading) => set({loading}),

    isLoggedIn: () => get().allUserData !== null,

}));


if (import.meta.env.DEV) {
    mountStoreDevtool("Store", useAuthStore)
}


export { useAuthStore };
