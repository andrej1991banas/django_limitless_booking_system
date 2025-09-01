import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import BaseHeader from '../partials/BaseHeader'
import BaseFooter from '../partials/BaseFooter'


// import Sidebar from './Partials/Sidebar'
// import Header from './Partials/Header'
import UserData from '../plugin/UserData'
import apiInstance from '../../utils/axios';





function Gym () {

    const [gym, setGym] = useState([]);

    useEffect (() => {
        apiInstance.get(`gym/list/`).then((res) => {
            setGym(res.data)
        })
    }, []);


    console.log(gym)

 return (
    <div>
      <BaseHeader />

      <section className="container mt-5">
        <h2>Gym List</h2>
        <br/>
        {gym.length > 0 ? (
          <div>
            {gym.map((gymItem) => (
              <div key={gymItem.id} className="mb-4">
                <div className="cardMain" style={{  padding: '1.5rem' }}>
                  <img
                    src={gymItem.gallery}
                    className="card-img-top"
                    alt={gymItem.gym_name}
                    style={{ height: '200px', objectFit: 'cover' }}
                  />
                
                  <div className="card-body">
                    <br/>
                    <h5 className="card-title">{gymItem.gym_name}</h5>
                    <br/>
                    <p className="card-text">
                      <strong>Kratky opis:</strong> {gymItem.description}
                    </p>
                    <p className="card-text">
                      <strong>Zalozene:</strong> {gymItem.established}
                    </p>
                    <p className="card-text">
                      <strong>Posobenie:</strong> {gymItem.facility.location}
                    </p>
                    <p className="card-text">
                      <strong>Adresa:</strong> {gymItem.facility.address}
                    </p>
                    {/* <p className="card-text">
                      <strong>Otvaracie hodiny:</strong> {gymItem.opening_hours}
                    </p> */}
                    <Link to={`/training/session/list/${gymItem.id}/`} className="btn btn-outline-success w-50 mt-2">
                      Rezervacia
                    </Link>
                    <br />
                    <Link
                      to={`/gym/${gymItem.id}/`}
                      className="btn btn-outline-success w-50 mt-2"
                    >
                      Detail
                    </Link>
                    {/* <br />
                    <Link
                      to={`/gym/${gymItem.id}/clients`}
                      className="btn btn-outline-success w-50 mt-2"
                    >
                      Klienti
                    </Link> */}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No gyms available.</p>
        )}
      </section>

      <BaseFooter />
    </div>
  );
}


export default Gym;