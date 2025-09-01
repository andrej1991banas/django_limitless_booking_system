import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import BaseHeader from '../partials/BaseHeader'
import BaseFooter from '../partials/BaseFooter'


import UserData from '../plugin/UserData'
import apiInstance from '../../utils/axios';





function TrainerList () {

    const [trainer, setTrainer] = useState([]);

    useEffect (() => {
        apiInstance.get(`trainers/list/`).then((res) => {
            setTrainer(res.data)
        })
    }, []);


    console.log(trainer)

 return (
    <div>
      <BaseHeader />

      <section className="container mt-5">
        <h2>Trenersky zoznam</h2>
        {trainer.length > 0 ? (
          <div>
            {trainer.map((trainer) => (
              <div key={trainer.id} className="mb-4">
                <div className="card">
                  {/* <img
                    src={trainer.full_name}
                    className="card-img-top"
                    alt={gymItem.gym_name}
                    style={{ height: '200px', objectFit: 'cover' }}
                  /> */}
                  <div className="card-body">
                    <h5 className="card-title">{trainer.full_name}</h5>
                    <p className="card-text">
                      <strong>Kratky opis:</strong> {trainer.email}
                    </p>
                    <p className="card-text">
                      <strong>Trenersky level:</strong> {trainer?.trainer?.level}
                    </p>
                    <p className="card-text">
                      <strong>Odtrenovane treningy:</strong> {trainer?.trainer?.session_count}
                    </p>
                    <Link to="" className="btn btn-outline-success w-50 mt-2">
                      Rezervacia
                    </Link>
                    <br />
                    <Link
                      to=""
                      className="btn btn-outline-success w-50 mt-2"
                    >
                      Detail
                    </Link>
            
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p> Ziadni treneri na zobrazenie.</p>
        )}
      </section>

      <BaseFooter />
    </div>
  );
}


export default TrainerList