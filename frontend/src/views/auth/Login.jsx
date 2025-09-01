import React from 'react';
import BaseHeader from '../partials/BaseHeader';
import BaseFooter from '../partials/BaseFooter';
import { Link, useNavigate } from 'react-router-dom';
import {login } from "../../utils/auth";
import { useState, useEffect } from 'react';
import Toast from '../plugin/Toast'




function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);


  const handleSubmit = async(e) => {
    e.preventDefault();
    setIsLoading(true)
    const{error} = await login(email, password)
    if (error) { 
      alert (error)
      setIsLoading(false)
    }else {
      navigate("/");
      setIsLoading(false)
    }
  };

  return (
    <>
      <BaseHeader />

      <section className="container d-flex flex-column vh-100" style={{ marginTop: "150px" }}>
        <div className="row align-items-center justify-content-center g-0 h-lg-100 py-8">
          <div className="col-lg-5 col-md-8 py-8 py-xl-0">
            <div className="cardMain" style={{  padding: '1.5rem' }}>
              <div className="card-body p-6">
                <div className="mb-4">
                  <h1 className="mb-1 fw-bold">Prihlasenie</h1>
                  <span>
                    Este nemas registrovane konto?
                    <Link to="/register/" className="ms-1">
                      Zaregistruj sa kliknuti
                    </Link>
                  </span>
                </div>
                {/* Form */}
                <form className="needs-validation" noValidate="" onSubmit={handleSubmit}>
                  {/* Username */}
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">
                      Tvoj Email 
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="form-control"
                      name="email"
                      placeholder="johndoe@gmail.com"
                      required=""
                      onChange = {(e) => setEmail(e.target.value)}
                    />
                    <div className="invalid-feedback">
                      Uved svoj email ako prihlasovacie meno.
                    </div>
                  </div>
                  {/* Password */}
                  <div className="mb-3">
                    <label htmlFor="password" className="form-label">
                      Heslo
                    </label>
                    <input
                      type="password"
                      id="password"
                      className="form-control"
                      name="password"
                      placeholder="**************"
                      required=""
                      onChange = {(e) => setPassword(e.target.value)}
                    />
                    <div className="invalid-feedback">
                      Prosim, pouzi spravne heslo.
                    </div>
                  </div>
                  {/* Checkbox */}
                  <div className="d-lg-flex justify-content-between align-items-center mb-4">
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="rememberme"
                        required=""
                      />
                      <label className="form-check-label" htmlFor="rememberme">
                        Zapmataj si ma
                      </label>
                      <div className="invalid-feedback">
                        Pred potvrdenim musis suhlasit.
                      </div>
                    </div>
                    <div>
                      <Link to="/forgot-password/">Zabudol si svoje heslo?</Link>
                    </div>
                  </div>
                  <div>
                    <div className="d-grid">
                       {isLoading === true &&(
                        <button type="submit" className="btn btn-primary">
                        Spracuvam <i className='fas fa-spinner fa-spin'></i>
                      </button>
                      )}

                       {isLoading === false &&(
                        <button type="submit" className="btn btn-primary">
                        Prihlas sa !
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

export default Login