import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import styled from 'styled-components';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './components/Home';
import AddListing from './components/AddListing';
import ListingDetail from './components/ListingDetail';
import CategoryListings from './components/CategoryListings';
import MyListings from './components/MyListings';
import UserProfile from './components/UserProfile';
import Login from './components/Login';
import Register from './components/Register';
import Profile from './components/Profile';
import Events from './components/Events';
import Groups from './components/Groups';
import Reviews from './components/Reviews';
import GroupFeed from './components/GroupFeed';
import EventDetail from './components/EventDetail';
import Messages from './components/Messages';
import Watched from './components/Watched';
import AIChatbot from './components/AIChatbot';

const AppContainer = styled.div`
  min-height: 100vh;
  background-color: var(--color-bg);
`;

const MainContent = styled.main`
  padding-top: 70px;
  min-height: calc(100vh - 70px);
`;

function App() {
    return (
    <Router>
      <AuthProvider>
        <AppContainer>
          <Header />
          <MainContent>
            <Routes>
              <Route path="/" element={<Home />} />
                      <Route path="/dodaj" element={<AddListing />} />
        <Route path="/ogloszenie/:id" element={<ListingDetail />} />
        <Route path="/kategoria/:category" element={<CategoryListings />} />
                      <Route path="/my-listings" element={<MyListings />} />
              <Route path="/user/:id" element={<UserProfile />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/events" element={<Events />} />
              <Route path="/groups" element={<Groups />} />
                            <Route path="/groups/:groupId" element={<GroupFeed />} />
              <Route path="/events/:eventId" element={<EventDetail />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/watched" element={<Watched />} />
            </Routes>
          </MainContent>
          <Footer />
          <AIChatbot />
        </AppContainer>
      </AuthProvider>
    </Router>
  );
}

export default App;