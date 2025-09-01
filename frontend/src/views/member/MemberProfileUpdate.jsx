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




function MemberProfileUpdate() {
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
    const userId = UserData()?.user_id;
    const [profile, setProfile] = useState([])
    const [member, setMember] = useState({
    "full_name": "",
    "fav_gym": "",
    "location": "",
    "gender": ""
  })
    const [gyms, setGyms] = useState([]);


 

   const fetchProfileData = () => {
  useAxios()
    .get(`member/profile/${userId}/`)
    .then((res) => {
      setProfile(res.data);
      setMember({
        full_name: res.data.full_name,
        fav_gym: res.data.fav_gym?.id || "", // Handle object or ID
        location: res.data.location || "",
        gender: res.data.gender || "",
      });
    });
};

    const fecthGymList = () => {
        useAxios().get(`gym/list/`).then((res) => {
            setGyms(res.data);
        })
    };

    useEffect (() => {
        fetchProfileData ();
        fecthGymList ();
    }, [])


    
 const handleProfileChange= (event) => {
    setMember({
    ...member,
    [event.target.name]: event.target.value
    });
  };

  const handleFormSubmit = async (e) => {
  e.preventDefault();
  const formdata = new FormData();
  formdata.append("location", member.location);
  formdata.append("full_name", member.full_name);
  formdata.append("fav_gym", member.fav_gym);
  formdata.append("gender", member.gender); // Should be the gym ID
  for (let [key, value] of formdata.entries()) {
    console.log(key, value); // Debug payload
  }
  await useAxios()
    .patch(`member/profile-update/${userId}/`, formdata)
    .then((response) => {
      setMember(response.data);

      Toast().fire({
        icon: "success",
        title: message.response?.data,
      });
    })
    .catch((error) => {
      console.error("API error:", error.response?.data);
      Toast().fire({
        icon: "error",
        title: "Chyba pri aktualizácii profilu",
      });
    });
};

  console.log(member)
  console.log(gyms)
  
  return (
    <>
      <BaseHeader />
      <section className="pt-5 pb-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="cardMain" style={{ padding: '1.5rem' }}>
                <div className="card-body">
                  <h4 className="mb-0">Osobne udaje</h4>
                  <p className="mb-4">Zmen alebo aktualizuj svoje osobne udaje</p>
                  <hr className="my-4" />
                  <form onSubmit={handleFormSubmit}>
                    <div className="row g-3">
                      {/* Full Name */}
                      <div className="col-12">
                        <label className="form-label" htmlFor="fname">
                          Tvoje cele meno
                        </label>
                        <input
                          type="text"
                          id="fname"
                          className="form-control"
                          placeholder="Meno a Priezvisko"
                          required
                          value={member.full_name || ''}
                          onChange={handleProfileChange}
                          name="full_name"
                        />
                        <div className="invalid-feedback">Please enter first name.</div>
                      </div>

                      {/* Favorite Gym */}
                      <div className="col-12">
                        <label className="form-label" htmlFor="fgym">
                          Tvoje oblubene Fitko
                        </label>
                        <select
                          id="fgym"
                          className="form-control"
                          name="fav_gym"
                          value={member.fav_gym || ''}
                          onChange={handleProfileChange}
                          required
                        >
                          <option value="">Vyber fitko</option>
                          {gyms.map((gym) => (
                            <option key={gym.id} value={gym.id}>
                              {gym.gym_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Gender */}
                      <div className="col-12">
                        <label className="form-label" htmlFor="gender">
                          Pohlavie
                        </label>
                        <select
                          id="gender"
                          className="form-control"
                          name="gender"
                          value={member.gender || ''}
                          onChange={handleProfileChange}
                          required
                        >
                          <option value="">Vyber pohlavie</option>
                          <option value="F">Žena</option>
                          <option value="M">Muž</option>
                        </select>
                      </div>

                      {/* Location */}
                      <div className="col-12">
                        <label className="form-label" htmlFor="flocation">
                          Tvoje bydlisko
                        </label>
                        <input
                          type="text"
                          id="flocation"
                          className="form-control"
                          placeholder="Bydlisko"
                          required
                          value={member.location || ''}
                          onChange={handleProfileChange}
                          name="location"
                        />
                      </div>

                      {/* Submit Button */}
                      <div className="col-12">
                        <button className="btn btn-primary" type="submit">
                          Update Profile <i className="fas fa-check-circle"></i>
                        </button>
                      </div>
                    </div>
                  </form>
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

export default MemberProfileUpdate;