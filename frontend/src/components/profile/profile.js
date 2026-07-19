import React, { useState, useEffect } from 'react';
import axios from 'axios';

import Sidebar from '../sidebar/sidebar';
import './profile.css';

const ProfilePage = () => {
  const [userData, setUserData] = useState({});

  useEffect(() => {
    const token = localStorage.getItem('token');
    const fetchUserProfile = async () => {
      try {
        if (token) {
          

          const response = await axios.get('http://localhost:4000/user/profile', {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          setUserData(response.data);
          // console.log(response.data)
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    fetchUserProfile();
  }, []);
  




  
return (
  <div className="home-container">
    <Sidebar />
    <div className="user-profile">
      <h2>User Profile</h2>
      <div>
        <p>Username: {userData.username}</p>
        <p>Email: {userData.email}</p>
      </div>
    </div>

    
    </div>
  
);
      };
  
  export default ProfilePage;
