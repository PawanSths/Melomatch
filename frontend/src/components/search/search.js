import React, { useState } from 'react';
import axios from 'axios';
import Sidebar from '../sidebar/sidebar';
import './search.css'; 

const Search = () => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
   

  const handleSearch = async (event) => {
    event.preventDefault();
    try {
      const response = await axios.get(`http://localhost:4000/songs`);
      const filteredSongs = response.data.filter(song => 
        song.title.toLowerCase().includes(query.toLowerCase()) 
        
    );
      
      
      setSearchResults(filteredSongs);
      
      
    } catch (error) {
      console.error('Error searching songs:', error);
    }
  };
  

  const handleChange = (event) => {
    setQuery(event.target.value);
  };

  const extractTrackId = (url) => {
    const parts = url.split('/');
    return parts[parts.length - 1];
  };

  return (
    <div className="search-container"> 
      <Sidebar />
      
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Search by title..."
        />
        <button type="submit">Search</button>
      </form>
      <div className="search-results"> 
        {searchResults.map((song) => (
          <div key={song._id} className="song-card"> 
            <div className="song"> 
              <h2>{song.title}</h2>
              <iframe 
                src={`https://open.spotify.com/embed/track/${extractTrackId(song.link)}`} 
                width="300" 
                height="380" 
                frameBorder="0" 
                allowtransparency="true" 
                allow="encrypted-media"
                title={song.title} 
              ></iframe>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Search;
