import React from 'react';
import { BrowserRouter as Router, Route, Routes} from 'react-router-dom';
import Register from './components/Register/register';

import Homepage from './components/Homepage/homepage';
import Login from './components/Login/loginn';
// import Welcome from './components/welcome/welcome';

import Profile from './components/profile/profile';
import Explore from './components/explorepage/explore';
import Search from './components/search/search';

function App() {
  return (
    <Router>
      <Routes>
      {/* <Route exact path="/" element={<Welcome/>} /> */}

        <Route exact path="/" element={<Login/> } />
        <Route path="/register" element={<Register/> }/>
        <Route path="/homepage" element={<Homepage/>} />
        <Route path="/search" element={<Search/>} />
        <Route path="/explore" element={<Explore/>} />
        <Route path="/profile" element={<Profile/>}/>
      </Routes>
    </Router>
  );
}

export default App;
