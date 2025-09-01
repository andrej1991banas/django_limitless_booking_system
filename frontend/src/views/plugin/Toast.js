import Swal from "sweetalert2";


function Toast() {
    const Toast = Swal.mixin({
        toast: true,
        position: 'center-start',
        showConfirmButton: false,
        timer: 1000,
        timerProgressBar:true
    })

    return Toast
}   

export default Toast