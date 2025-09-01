import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../utils/auth';
import Swal from 'sweetalert2';
import BaseHeader from '../partials/BaseHeader';
import BaseFooter from '../partials/BaseFooter';

function Register() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [password2, setPassword2] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Client-side validation
        if (!fullName.trim()) {
            Swal.fire({
                title: 'Error',
                text: 'Full name is required',
                icon: 'error',
            });
            setIsLoading(false);
            return;
        }
        if (!email.includes('@') || !email.includes('.')) {
            Swal.fire({
                title: 'Error',
                text: 'Please enter a valid email address',
                icon: 'error',
            });
            setIsLoading(false);
            return;
        }
        if (password !== password2) {
            Swal.fire({
                title: 'Error',
                text: 'Passwords do not match',
                icon: 'error',
            });
            setIsLoading(false);
            return;
        }
        if (password.length < 8) {
            Swal.fire({
                title: 'Error',
                text: 'Password must be at least 8 characters long',
                icon: 'error',
            });
            setIsLoading(false);
            return;
        }

        const { error } = await register(fullName, email, password, password2);
        if (error) {
            Swal.fire({
                title: 'Error',
                text: error,
                icon: 'error',
            });
            setIsLoading(false);
        } else {
            navigate('/');
            setIsLoading(false);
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
                  <h1 className="mb-1 fw-bold">Zaregistruj sa </h1>
                  <span>
                    Mas uz svoje konto?
                    <Link to="/login/" className="ms-1">
                      Prihlas sa kliknutim
                    </Link>
                  </span>
                </div>
                {/* Form */}
                <form className="needs-validation" noValidate="" onSubmit={handleSubmit}>
                  {/* Username */}
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Cele meno</label>
                    <input
                      type="text"
                      id="full_name"
                      className="form-control"
                      name="full_name"
                      placeholder="Jan Novek"
                      required=""
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Emailova adresa</label>
                    <input
                      type="email"
                      id="email"
                      className="form-control"
                      name="email"
                      placeholder="uzivatel@gmail.com"
                      required=""
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  
                  {/* Password */}
                  <div className="mb-3">
                    <label htmlFor="password" className="form-label">Heslo</label>
                    <input
                      type="password"
                      id="password"
                      className="form-control"
                      name="password"
                      placeholder="**************"
                      required=""
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="password" className="form-label">Potvrd svoje heslo</label>
                    <input
                      type="password"
                      id="password2"
                      className="form-control"
                      name="password2"
                      placeholder="**************"
                      required=""
                      onChange={(e) => setPassword2(e.target.value)}
                    />
                  </div>
                  <div>
                    <div className="d-grid">
                      {isLoading === true &&(
                        <button type="submit" className="btn btn-primary">
                        Proccesing <i className='fas fa-spinner fa-spin'></i>
                      </button>
                      )}

                       {isLoading === false &&(
                        <button type="submit" className="btn btn-primary">
                        Potvrd registraciu <i className='fas fa-user-plus'></i>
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

export default Register