import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import BaseHeader from '../partials/BaseHeader'
import BaseFooter from '../partials/BaseFooter'


// import Sidebar from './Partials/Sidebar'
// import Header from './Partials/Header'
import UserData from '../plugin/UserData'
import Toast from '../plugin/Toast'
import apiInstance from '../../utils/axios';
import { useAuthStore } from '../../store/auth';
import useAxios from '../../utils/useAxios';




function MemberProfile() {
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
    const userId = UserData()?.user_id;
    const [profile, setProfile] = useState([])
  


    const fetchProfileData = async() => {
        await apiInstance.get(`member/profile/${userId}/`).then((res) => {
            setProfile(res.data);

        });
    };

    useEffect (() => {
        fetchProfileData ()
    }, [])


    // Define button styles for each client level
  const levelStyles = {
    Modry: { class: 'btn btn-blue', text: 'Modry Stupen Limitless' },
    Fialovy: { class: 'btn btn-purple', text: 'Fialovy Stupen Limitless' },
    Zlty: { class: 'btn btn-yellow', text: 'Žltý Stupen Limitless' },
    Zeleny: { class: 'btn btn-green', text: 'Zelený Stupen Limitless' },
    Cerveny: { class: 'btn btn-red', text: 'Cerveny Stupen Limitless' },
    Oranz: { class: 'btn btn-orange', text: 'Oranžový (Orange Belt)' },
    Cierny: { class: 'btn btn-black', text: 'Cierny Stupen Limitless' },
    Biely: { class: 'btn btn-white', text: 'Biely Stupen Limitless' },
    Strieborny: { class: 'btn btn-silver', text: 'Strieborny Stupen Limitless' },
    Zlaty: { class: 'btn btn-gold', text: 'Zlaty Stupen Limitless' },
    Unknown: { class: 'btn btn-secondary', text: 'Ziadny Stupen Limitless' },
  };

  // Get button class and text based on client_level
  const clientLevel = profile.client_level || 'Unknown';
  const { class: buttonClass, text: buttonText } = levelStyles[clientLevel] || levelStyles.Unknown;

console.log(profile)


  

  
  return (
    <>
      <BaseHeader />

      <section className="pt-5 pb-5">
        <div className="container">
          <div className="row g-4">
            <div className="container d-flex justify-content-center align-items-center">
              <div className="cardMain" style={{ width: '42rem', padding: '1.5rem' }}>


                <div className="user text-center">
                  <div className="profile">
                    <img
                      src={profile?.image}
                      className="rounded-circle"
                      width="80"
                      alt="User profile picture"
                    />
                  </div>
                </div>

                <div className="mt-5 text-center">
                  <h4 className="mb-0">{profile?.full_name}</h4>
                  <span className="text-muted d-block mb-2">{profile?.fav_gym?.gym_name}</span>

                  <button className={buttonClass} aria-label={`Client level: ${buttonText}`}>
                    {buttonText}
                  </button>

                  <div className="d-flex justify-content-between align-items-center mt-4 px-4">
                    <div className="card2" style={{ width: '15rem', padding: '1.5rem' }}>
                      <div className="stats">
                        <p className="mb-0">Počet tréningov</p>
                        <hr />
                        <h5>{profile.training_count}</h5>
                        <i className="fas fa-medal fa-fw"></i>
                      </div>
                    </div>

                    <div className="card2" style={{ width: '15rem', padding: '1.5rem' }}>
                      <div className="stats">
                        <p className="mb-0">Zostatok permanentky</p>

                        <hr />
                        { profile?.user?.membership ? (
                          <h5>{profile?.user?.membership.remaining_sessions} <i className="bi bi-clipboard2-heart"></i></h5>
                        ) : (
                            <h5>Ziadna permanentka</h5>
                        )}
                        
                    
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="row g-4">

              </div>
            </div>
          </div>
        </div>
      </section>

      <BaseFooter />
    </>
  );
}

export default MemberProfile;