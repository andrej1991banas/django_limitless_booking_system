import React, { useState, useEffect } from 'react';

import { useParams, Link } from 'react-router-dom';

import BaseHeader from '../partials/BaseHeader';
import BaseFooter from '../partials/BaseFooter';

import apiInstance from '../../utils/axios';
import UserData from '../plugin/UserData'
import Toast from '../plugin/Toast'

import { useAuthStore } from '../../store/auth';
import useAxios from '../../utils/useAxios';


function GymUpdate() {
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
    const userId = UserData()?.user_id;

    
    const [gym, setGym] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);


    const params = useParams()
    useEffect(() => {
        setLoading(true);
        apiInstance
        .get(`gym/detail/${params.gym_id}/`)
        .then((res) => {
            setGym(res.data);
            setLoading(false);
        })
        .catch((err) => {
            setError('Failed to fetch gym details.');
            setLoading(false);
        });
    }, []);
    
    return (
    <>
      <BaseHeader />

      <section className="pt-5 pb-5">
        <div className="container">
          <div className="row g-4">


            <div className="col-lg-8">
              <div className="row g-4">
  

                <div className="col-md-12">
                  <div
                    className="card shadow-sm border-0 bg-info bg-opacity-10"
                    style={{
                      backgroundColor: 'var(--card-color)',
                      boxShadow: '0 0 3px 3px var(--glow-color2)',
                      borderColor: 'var(--primary-color)',
                    }}
                  >
                    <div className="card-body d-flex align-items-center justify-content-between">
                      <div>


                        
                        <p className="mb-0 text-muted">Current Membership Level</p>
                      </div>
                    
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BaseFooter />
    </>
  );
}

export default GymUpdate;