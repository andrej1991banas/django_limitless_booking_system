import { useState } from 'react';
import {Route, Routes, BrowserRouter} from "react-router-dom";
import './App.css';
import MainWrapper from "./layouts/MainWrapper";
import PrivateRoute from "./layouts/PrivateRoutes";


import { useEffect } from 'react';
import { useAuthStore } from './store/auth';
import useAxios from './utils/useAxios';


import Register from "../src/views/auth/Register";
import Login from "../src/views/auth/Login";
import Logout from "../src/views/auth/Logout";
import ForgotPassword from "../src/views/auth/ForgotPassword";
import CreateNewPassword from "../src/views/auth/CreateNewPassword";
import HomeView from "../src/views/auth/Home";
import MemberProfile from "../src/views/member/MemberProfile";
import MemberProfileUpdate from "../src/views/member/MemberProfileUpdate";
import Gym from "../src/views/gym/Gym";
import GymDetail from "../src/views/gym/GymDetail";
import GymUpdate from "../src/views/gym/GymUpdate";

import TrainingSessionList from "../src/views/training_ses/TrainSesList";
import TrainerList from "../src/views/trainer/Trainers";


function App() {



  return (
    <BrowserRouter>
      <MainWrapper>

        <Routes>
          <Route path="/" element={<HomeView />} />

          <Route path="/register/" element={<Register />} />
          <Route path="/login/" element={<Login />} />
          <Route path="/logout/" element={<Logout />} />
          <Route path="/forgot-password/" element={<ForgotPassword />} />
          <Route path="/create-new-password/" element={<CreateNewPassword />} />



          {/* members pages */}
          <Route path="/member-profile/:user_id/" element={<PrivateRoute> <MemberProfile /> </PrivateRoute>} />
          <Route path="/member-profile/update/:user_id/" element={<PrivateRoute> <MemberProfileUpdate /> </PrivateRoute>} />

     


          {/* gym pages */}
          <Route path="/gym-list/" element={<Gym /> } />
          <Route path="/gym/:id/" element={<GymDetail /> } />
          <Route path="/gym/update/:id/" element={<GymUpdate /> } />


           {/* training sessions pages */}
          <Route path="/training/session/list/:gym_id/" element={<PrivateRoute> <TrainingSessionList /> </PrivateRoute>} />
          {/* <Route path="/train_session/list/:id/:session_id/" element={<PrivateRoute> <TrainingSessionList /> </PrivateRoute>} /> */}


          {/* trainer pages */}
          <Route path="/trainer/list/" element={ <TrainerList /> } />
        </Routes>
      </MainWrapper>
    
    </BrowserRouter>
  )

}

export default App
