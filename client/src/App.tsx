import React from 'react';
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ItineraryPage from './pages/ItineraryPage';
import BookingPage from './pages/BookingPage';
import Navbar from './components/Navbar';

const App: React.FC = () => {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <Switch>
          <Route path="/" exact component={HomePage} />
          <Route path="/itinerary" component={ItineraryPage} />
          <Route path="/booking" component={BookingPage} />
        </Switch>
      </div>
    </Router>
  );
};

export default App;