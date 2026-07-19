import "./explore.css";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AddSongDialog from "../AddsongDialog/addsongdialog";
import Sidebar from "../sidebar/sidebar";

const Explore = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [songs, setSongs] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const response = await axios.get('http://localhost:4000/api/user', {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        });
        setIsAdmin(response.data.isAdmin);
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };

    fetchCurrentUser();
    fetchSongs(); 
  }, []);

  const fetchSongs = async () => {
    try {
      const storedToken = localStorage.getItem('token');
      const response = await axios.get('http://localhost:4000/songs', {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });
      setSongs(response.data);
    } catch (error) {
      console.error('Error fetching songs:', error);
    }
  };

  const handleAddSong = async (song) => {
    try {
      const storedToken = localStorage.getItem('token');
      await axios.post('http://localhost:4000/add-song', song, {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });
      fetchSongs(); 
    } catch (error) {
      console.error('Error adding song:', error);
    }
  };

  const handleDeleteSong = async (songId) => {
    try {
      const storedToken = localStorage.getItem('token');
      await axios.delete(`http://localhost:4000/songs/${songId}`, {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });
      fetchSongs();
    } catch (error) {
      console.error('Error deleting song:', error);
    }
  };

  const extractTrackId = (url) => {
    const parts = url.split('/');
    return parts[parts.length - 1];
  };

  return (
    <div className="container">
      <div className="sidebar"><Sidebar/></div> 
      {isAdmin && (
        <button className="addsong_btn" onClick={() => setOpenDialog(true)}>
          Add Songs
        </button>
      )}
      <div className="songs">
        {songs.map((song) => (
          <div key={song._id} className="song-card">
            <div className="song">
              <h2>{song.title}</h2>
              <p>{song.name}</p>
            </div>
            <iframe 
              src={`https://open.spotify.com/embed/track/${extractTrackId(song.link)}`} 
              width="300" 
              height="380" 
              frameBorder="0" 
              allowtransparency="true" 
              allow="encrypted-media"
              title={song.title}
            ></iframe>
            {isAdmin && (
              <button className="delete_btn" onClick={() => handleDeleteSong(song._id)}>
                Delete
              </button>
            )}
          </div>
        ))}
      </div>
      <AddSongDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onSubmit={handleAddSong}
      />
    </div>
  );
};

export default Explore;
