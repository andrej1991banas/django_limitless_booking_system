import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import BaseHeader from '../partials/BaseHeader';
import BaseFooter from '../partials/BaseFooter';
import apiInstance from '../../utils/axios';

function GymDetail() {
  
  const [gym, setGym] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  const params = useParams()
  useEffect(() => {
    setLoading(true);
    apiInstance
      .get(`gym/detail/${params.id}/`)
      .then((res) => {
        setGym(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError('Failed to fetch gym details.');
        setLoading(false);
      });
  }, []);

  
  if (loading) {
    return (
      <div>
        <BaseHeader />
        <section className="container mt-5">
          <p>Loading...</p>
        </section>
        <BaseFooter />
      </div>
    );
  }


  if (error || !gym) {
    return (
      <div>
        <BaseHeader />
        <section className="container mt-5">
          <p>{error || 'Gym not found.'}</p>
          <Link to="/gym" className="btn btn-primary">
            Back to Gym List
          </Link>
        </section>
        <BaseFooter />
      </div>
    );
  }

  console.log(gym)

  // Parse opening_hours into an array of lines
  const openingHoursLines = gym.opening_hours
    ? gym.opening_hours.split(',').map(line => line.trim())
    : [];


    console.log(gym)

 return (
    <div>
      <BaseHeader />

      <section className="container mt-5">
        <h2> {gym.gym_name}  v {gym.facility?.location}</h2>
        <br/><br/>

        {gym.length !== 0 ? (
          <div>

              <div key={gym.id} className="mb-4">
                <div className="cardMain" style={{  padding: '1.5rem' }}>
                  <img
                    src={gym.gallery}
                    className="card-img-top"
                    alt={gym.gym_name}
                    style={{ height: '200px', objectFit: 'cover' }}
                  />
                  <div className="card-body">
                    <h5 className="card-title">{gym.gym_name}</h5>
                    <div className="card-text">
                        <strong>Otvaracie hodiny:</strong>
                        {openingHoursLines.length > 0 ? (
                            <ul>
                            {openingHoursLines.map((line, index) => (
                            <ul key={index}>{line}</ul>
                        ))}
                            </ul>
                        ) : (
                            <p>{gym.opening_hours || 'Not available'}</p>
                        )}
                    </div>
                    <p className="card-text">
                      <strong>Zalozene:</strong> {gym.established}
                    </p>
                    <p className="card-text">
                      <strong>Posobenie:</strong> {gym.facility.location}
                    </p>
                    <p className="card-text">
                      <strong>Adresa:</strong> {gym.facility.address}
                    </p>

                    <br />
                    <div className="d-flex gap-2">
                        <Link
                            to={`/gym/${gym.id}/trainers`}
                            className="btn btn-outline-success w-50 mt-2"
                        >
                            Treneri
                        </Link>
                        <Link
                            to={`/gym/${gym.id}/clients`}
                            className="btn btn-outline-success w-50 mt-2"
                        >
                            Klienti
                        </Link>
                    </div>
                  </div>
                </div>
              </div>

          </div>
        ) : (
          <p>No gyms available.</p>
        )}
      </section>

      <BaseFooter />
    </div>
  );
}


export default GymDetail;