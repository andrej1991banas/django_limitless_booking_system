import {useState, useEffect} from 'react'
import BaseHeader from '../partials/BaseHeader'
import BaseFooter from '../partials/BaseFooter'
import apiInstance from '../../utils/axios'
import { useNavigate, useSearchParams } from 'react-router-dom'





function CreateNewPassword() {

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [searchParam] = useSearchParams ()

  const otp =searchParam.get("otp");
  const uuidb64 =searchParam.get("uuidb64");
  const refresh_token =searchParam.get("refresh_token");


  // navigate is variable for redirection 
  const navigate = useNavigate()

  const handleCreatePassword = async(e) => {
    e.preventDefault();
    setIsLoading(true);

    if(confirmPassword !== password){
        alert("Heslá sa nezhodujú!");
        return;
    } else{
      const formdata = new FormData();
      formdata.append("otp", otp);
      formdata.append("uuidb64", uuidb64);
      formdata.append("password", password);
      formdata.append("refresh_token", refresh_token);

     try{
        await apiInstance.post('user/password-change/', formdata).then((res) => {
        
        alert(res.data.message);
        setIsLoading(false);

        navigate ("/login/")
      });
     } catch (error) {
        console.log(error);
        setIsLoading(false);
     }
    }
    
    console.log("Password Created")
  };





  return (
    <>
      <BaseHeader />

      <section className="container d-flex flex-column vh-100" style={{ marginTop: "150px" }}>
        <div className="row align-items-center justify-content-center g-0 h-lg-100 py-8">
          <div className="col-lg-5 col-md-8 py-8 py-xl-0">
            <div className="card shadow">
              <div className="card-body p-6">
                <div className="mb-4">
                  <h1 className="mb-1 fw-bold">Vytvor nove heslo</h1>
                  <span>
                    Vytvor si nove heslo pre tvoje konto
                  </span>
                </div>
                <form className="needs-validation" noValidate="" onSubmit={handleCreatePassword}>
                  <div className="mb-3">
                    <label htmlFor="password" className="form-label">
                      Napis svoje nove heslo
                    </label>
                    <input
                      type="password"
                      id="password"
                      className="form-control"
                      name="password"
                      placeholder="**************"
                      required=""
                      onChange = { (e) => setPassword(e.target.value)}
                    />
                    <div className="invalid-feedback">
                      Prosim pouzi spravne heslo.
                    </div>
                  </div>


                  <div className="mb-3">
                    <label htmlFor="password" className="form-label">
                      Potvrd nove heslo
                    </label>
                    <input
                      type="password"
                      id="passwordconf"
                      className="form-control"
                      name="passwordconf"
                      placeholder="**************"
                      required=""
                      onChange = { (e) => setConfirmPassword(e.target.value)}
                    />
                    <div className="invalid-feedback">
                      Prosim pouzi spravne heslo.
                    </div>
                  </div>



                  <div>
                    <div className="d-grid">
                      {isLoading === false && (
                        <button type="submit" className="btn btn-primary">
                        Uloz nove heslo <i className='fas fa-check-circle'></i>
                      </button>
                      )}
                      {isLoading === true && (
                        <button disabled type="submit" className="btn btn-primary">
                        Spracuvam... <i className='fas fa-spinner fa-spin'></i>
                      </button>
                      )}
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BaseFooter />
    </>
  )
}

export default CreateNewPassword