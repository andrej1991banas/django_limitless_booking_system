import {useState, useEffect} from 'react'
import BaseHeader from '../partials/BaseHeader'
import BaseFooter from '../partials/BaseFooter'
import { Link } from 'react-router-dom'
import apiInstance from '../../utils/axios'
import Toast from '../plugin/Toast'






function ForgotPassword() {



  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [passwordData, setPasswordData] = useState([])

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      apiInstance.get(`user/password-reset/${email}/`).then ((res) => {
      setPasswordData(res.data);
      console.log("passworddata", res.data)
      createPasswordDataInstance(passwordData);
      setIsLoading(false);

    })
    } catch (error) {
      console.log ("error: ", error);
      setIsLoading(false);
    }
  };


  const createPasswordDataInstance = (passwordData) => {
    try {
      apiInstance.post(`user/password-data-save/`, passwordData).then((res) => {
        Toast().fire({
                icon: "success",
                title: res.data.message
                });
      })
    } catch (error) {
      console.log(error);
    };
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
                  <h1 className="mb-1 fw-bold">Zabudnute heslo</h1>
                  <span>
                    Pomozeme ti dostat sa spat k svojmu kontu!
                  </span>
                </div>
                <form className="needs-validation" noValidate="" onSubmit={handleEmailSubmit}>
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Emailova adresa</label>
                    <input
                      type="email"
                      id="email"
                      className="form-control"
                      name="email"
                      placeholder="johndoe@gmail.com"
                      required=""
                      onChange = {(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <div className="d-grid">
                      {isLoading === true && (
                      <button disabled type="submit" className="btn btn-primary">
                        Spracuvam... <i className='fas fa-spinner fa-spin'></i>
                      </button>
                      )}
                        {isLoading === false && (
                      <button type="submit" className="btn btn-primary">
                        Reset Hesla <i className='fas fa-arrow-right'></i>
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

export default ForgotPassword