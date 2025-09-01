import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import BaseHeader from '../partials/BaseHeader';
import BaseFooter from '../partials/BaseFooter';
import { useAuthStore } from '../../store/auth';
import UserData from '../plugin/UserData'
import useAxios from '../../utils/useAxios';


function HomeView() {
    
    // const [isLoading, setIsLoading] = useState(false);
    
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
    const [profile, setProfile] = useState([])
    const userId = UserData()?.user_id;



    const fetchProfile = () => {
        useAxios().get(`member/profile/${userId}/`).then((res) => {
            setProfile(res.data)
        });
    };

    useEffect (() => {
            fetchProfile ();
        }, [isLoggedIn])
  
    console.log(profile)
    return (
        <>
            <BaseHeader />
            <section className="container d-flex flex-column vh-100" style={{ marginTop: '150px' }}>
                <div className="row align-items-center justify-content-center g-0 h-lg-100 py-8">
                    {/* Carousel */}

                        <div id="carouselExampleCaptions" class="carousel slide">
                            <div class="carousel-indicators">
                                <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="0" class="active" aria-current="true" aria-label="Slide 1"></button>
                                <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="1" aria-label="Slide 2"></button>
                                <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="2" aria-label="Slide 3"></button>
                            </div>
                            <div class="carousel-inner">
                                <div class="carousel-item active">
                                {/* <img src="..." class="d-block w-100" alt="..."> */}
                                <div class="carousel-caption d-none d-md-block">
                                    <h5>First slide label</h5>
                                    <p>Some representative placeholder content for the first slide.</p>
                                </div>
                                </div>
                                <div class="carousel-item">
                                {/* <img src="..." class="d-block w-100" alt="..."> */}
                                <div class="carousel-caption d-none d-md-block">
                                    <h5>Second slide label</h5>
                                    <p>Some representative placeholder content for the second slide.</p>
                                </div>
                                </div>
                                <div class="carousel-item">
                                {/* <img src="..." class="d-block w-100" alt="..."> */}
                                <div class="carousel-caption d-none d-md-block">
                                    <h5>Third slide label</h5>
                                    <p>Some representative placeholder content for the third slide.</p>
                                </div>
                                </div>
                            </div>
                            <button class="carousel-control-prev" type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide="prev">
                                <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                                <span class="visually-hidden">Previous</span>
                            </button>
                            <button class="carousel-control-next" type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide="next">
                                <span class="carousel-control-next-icon" aria-hidden="true"></span>
                                <span class="visually-hidden">Next</span>
                            </button>
                            </div>

                    {isLoggedIn() === true ? (
            <div className="col-lg-5 col-md-8 py-8 py-xl-0">
                        <div className="cardMain" style={{ width: '35rem', padding: '1.5rem' }}>
                            <div className="card-body p-6">
                                <div className="mb-4">
                                    <h1>Ahoj {profile.full_name}</h1>
                                    {profile?.fav_gym !== null ? (
                                        <span>
                                            <br/>  
                                       <h4 className="mb-1 fw-bold">{profile?.fav_gym?.gym_name} </h4> 
                                       <br/>
                                       <h3> <Link to= {`/training/session/list/${profile?.fav_gym?.id}/`} className="ms-1">Rezervuj sem!</Link></h3> 
                                      
                                    </span>
                                    ) : (
                                        <span>
                                        Pridaj si oblubene fitko: <Link to="/gym-list/" className="ms-1">Klikni sem!</Link>
                                    </span>
                                    )}
                                    
                                    </div>
                                
                                </div>
                            </div>
                        </div> 
                    
                    ) : (
                        <div className="col-lg-5 col-md-8 py-8 py-xl-0">
                        <div className="cardMain" style={{  padding: '1.5rem' }}>
                            <div className="card-body p-6">
                                <div className="mb-4">
                                    <h1 className="mb-1 fw-bold">Co je nove</h1>
                                    <span>
                                        Ako zacat? <Link to="/some-route/" className="ms-1">Klikni sem!</Link>
                                    </span>
                                </div>
                               
                            </div>
                        </div>
                    </div>
                    )}
                   
                </div>
            </section>
            <BaseFooter />
        </>
    );
}

export default HomeView;