import React from 'react';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import useAxios from '../../utils/useAxios';

const CreateBooking = ({ gym, session, profile, isOpen, onClose }) => {




  const addBooking = async () => {
    try {
      // Call Django API to add product to cart
      await useAxios().post(`training/bookings/list/${gym.id}/${session.id}/`, {
        profile: profile.id,
        gym_id: gym.id,
        session_id: session.id,
        
      });
      alert('Rezervacia treinngu vytvorena');
      onClose(); // Close modal after adding to cart
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Rezervacia zlyhala. Skuste este raz.');
    }
  };

  return (
    <Modal open={isOpen} onClose={onClose}>
      <div style={{ background: '#fff', padding: '20px', margin: '50px auto', width: '400px' }}>
        <h2>{session.id}</h2>
        <p>{gym.id}</p>
        <p>Price: ${profile.training_count}</p>
        <Button variant="contained" color="primary" onClick={addBooking}>
          Add to Cart
        </Button>
        <Button variant="outlined" onClick={onClose} style={{ marginLeft: '10px' }}>
          Close
        </Button>
      </div>
    </Modal>
  );
};

export default CreateBooking;