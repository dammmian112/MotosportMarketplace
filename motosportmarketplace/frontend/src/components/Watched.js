import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import HeartButton from './HeartButton';

const WatchedContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 120px 0 80px;
`;

const Title = styled.h1`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 900;
  font-style: normal;
  text-align: center;
  color: #FFFFFF;
  margin-bottom: 60px;
  font-size: 3rem;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const TabsContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
  border-bottom: 2px solid #333333;
`;

const Tab = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 600;
  padding: 15px 30px;
  background: none;
  border: none;
  color: ${props => props.$active ? '#FF0B55' : '#CCCCCC'};
  cursor: pointer;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  border-bottom: 3px solid ${props => props.$active ? '#FF0B55' : 'transparent'};
  transition: all 0.3s ease;
  
  &:hover {
    color: #FF0B55;
  }
`;

const ContentContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

// Event Card Component (identical to Events.js)
const EventCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
  
  &:hover {
    transform: translateY(-10px);
    border-color: #FF0B55;
    box-shadow: 0 20px 50px rgba(255, 11, 85, 0.3);
  }
  
  &:hover::after {
    bottom: 0;
    opacity: 1;
  }
  
  &::after {
    content: "ZOBACZ SZCZEGÓŁY";
    position: absolute;
    left: 0;
    bottom: -50px;
    background: #FF0B55;
    color: #FFFFFF;
    height: 50px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: all 0.3s ease;
    opacity: 0;
    z-index: 10;
  }
`;

const EventImage = styled.div`
  width: 100%;
  height: 250px;
  background: #111111;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  border-bottom: 3px solid #FF0B55;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const EventContent = styled.div`
  padding: 25px 25px 60px 25px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`;

const EventTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: #FFFFFF;
  margin: 0 0 15px 0;
  line-height: 1.3;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const EventPrice = styled.div`
  font-size: 1.8rem;
  font-weight: 900;
  color: #FF0B55;
  margin-bottom: 15px;
`;

const EventLocation = styled.div`
  font-size: 1rem;
  color: #CCCCCC;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  margin-right: 8px;
`;

const EventCategory = styled.div`
  font-size: 0.9rem;
  color: #FFFFFF;
  background: #FF0B55;
  padding: 8px 12px;
  align-self: flex-start;
  margin-top: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 600;
`;

// Group Card Component (identical to Groups.js)
const GroupCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 0;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-10px);
    border-color: #FF0B55;
    box-shadow: 0 20px 50px rgba(255, 11, 85, 0.3);
  }
  
  &:hover::after {
    bottom: 0;
    opacity: 1;
  }
  
  &::after {
    content: "ZOBACZ SZCZEGÓŁY";
    position: absolute;
    left: 0;
    bottom: -50px;
    background: #FF0B55;
    color: #FFFFFF;
    height: 50px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "Inter", sans-serif;
    font-optical-sizing: auto;
    font-weight: 700;
    font-style: normal;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: all 0.3s ease;
    opacity: 0;
    z-index: 10;
  }
`;

const GroupImage = styled.img`
  width: 100%;
  height: 250px;
  object-fit: cover;
  display: block;
`;

const GroupContent = styled.div`
  padding: 30px;
`;

const GroupTitle = styled.h3`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  color: #FFFFFF;
  margin-bottom: 20px;
  font-size: 1.5rem;
  line-height: 1.3;
  text-transform: uppercase;
  letter-spacing: -0.01em;
`;

const GroupCategory = styled.span`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 8px 16px;
  font-size: 0.9rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

// Listing Card Component (identical to ListingCard.js)
const ListingCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
  height: 450px;
  
  &:hover {
    transform: translateY(-10px);
    border-color: #FF0B55;
    box-shadow: 0 20px 50px rgba(255, 11, 85, 0.3);
  }
  
  &:hover::after {
    bottom: 0;
    opacity: 1;
  }
  
  &::after {
    content: "ZOBACZ SZCZEGÓŁY";
    position: absolute;
    left: 0;
    bottom: -50px;
    background: #FF0B55;
    color: #FFFFFF;
    height: 50px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: all 0.3s ease;
    opacity: 0;
    z-index: 10;
  }
`;

const ImageContainer = styled.div`
  width: 100%;
  height: 280px;
  background: #111111;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  border-bottom: 3px solid #FF0B55;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Content = styled.div`
  padding: 12px 12px 60px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`;

const ListingTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: #FFFFFF;
  margin: 0 0 6px 0;
  line-height: 1.3;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;



const Price = styled.div`
  font-size: 1.8rem;
  font-weight: 900;
  color: #FF0B55;
  margin-bottom: 8px;
`;

const Location = styled.div`
  font-size: 1rem;
  color: #FF0B55;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 0;
  margin-right: 8px;
  font-family: "Inter", sans-serif;
`;

const Category = styled.div`
  font-size: 0.9rem;
  color: #FFFFFF;
  background: #FF0B55;
  padding: 8px 12px;
  align-self: flex-start;
  margin-top: 6px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 600;
`;

const HeartContainer = styled.div`
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 20;
`;

// Event-specific styles
const EventInfo = styled.div`
  color: #CCCCCC;
  font-size: 0.95rem;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  
  svg {
    width: 16px;
    height: 16px;
    color: #FF0B55;
  }
`;

// Group-specific styles  
const GroupMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #333333;
`;

const GroupStats = styled.div`
  display: flex;
  gap: 15px;
  color: #CCCCCC;
  font-size: 0.9rem;
  font-weight: 500;
  font-family: "Inter", sans-serif;
`;

const GroupCreator = styled.div`
  color: #CCCCCC;
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 20px;
  padding: 15px;
  background: #111111;
  border: 1px solid #333333;
  font-family: "Inter", sans-serif;
`;

const GroupActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: space-between;
  align-items: center;
`;

const JoinButton = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  padding: 15px 30px;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
  background: #FF0B55 !important;
  color: #FFFFFF !important;
  
  &:hover {
    background: #FFFFFF !important;
    color: #FF0B55 !important;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #666666 !important;
    cursor: not-allowed;
    opacity: 0.6;
    transform: none;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 80px 20px;
  color: #CCCCCC;
  
  h3 {
    font-size: 1.5rem;
    margin-bottom: 15px;
    color: #FFFFFF;
  }
  
  p {
    font-size: 1rem;
    line-height: 1.5;
  }
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 60px;
  font-size: 1.2rem;
  color: #CCCCCC;
  text-transform: uppercase;
  letter-spacing: 2px;
`;

const Watched = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('listings');
  const [watchedItems, setWatchedItems] = useState({
    listings: [],
    events: [],
    groups: []
  });
  const [loading, setLoading] = useState(true);

  // Helper functions
  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: 'PLN'
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('pl-PL');
  };

  const getCategoryName = (category) => {
    const categories = {
      'cars': 'Samochody',
      'parts': 'Części',
      'accessories': 'Akcesoria',
      'services': 'Usługi',
      'general': 'Ogólne',
      'racing': 'Wyścigi',
      'meetup': 'Spotkania',
      'workshop': 'Warsztaty',
      'bmw': 'BMW',
      'mercedes': 'Mercedes',
      'audi': 'Audi',
      'volkswagen': 'Volkswagen',
      'porsche': 'Porsche',
      'other': 'Inne'
    };
    return categories[category] || category;
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchWatchedItems();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchWatchedItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/watched', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setWatchedItems(data.watched);
      }
    } catch (error) {
      console.error('Błąd pobierania obserwowanych:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (itemType, itemId) => {
    switch (itemType) {
      case 'listing':
        navigate(`/ogloszenie/${itemId}`);
        break;
      case 'event':
        navigate(`/events/${itemId}`);
        break;
      case 'group':
        navigate(`/groups/${itemId}`);
        break;
      default:
        break;
    }
  };

  const handleHeartToggle = () => {
    // Odśwież listę po zmianie stanu serduszka
    fetchWatchedItems();
  };

  if (!isAuthenticated) {
    return (
      <WatchedContainer>
        <EmptyState>
          <h3>Musisz być zalogowany</h3>
          <p>Aby zobaczyć obserwowane elementy, musisz się zalogować.</p>
        </EmptyState>
      </WatchedContainer>
    );
  }

  if (loading) {
    return (
      <WatchedContainer>
        <LoadingSpinner>Ładowanie...</LoadingSpinner>
      </WatchedContainer>
    );
  }

  const currentItems = watchedItems[activeTab] || [];

  return (
    <WatchedContainer>
      <Title>Obserwowane</Title>

      <TabsContainer>
        <Tab
          $active={activeTab === 'listings'}
          onClick={() => setActiveTab('listings')}
        >
          Ogłoszenia ({watchedItems.listings.length})
        </Tab>
        <Tab
          $active={activeTab === 'events'}
          onClick={() => setActiveTab('events')}
        >
          Wydarzenia ({watchedItems.events.length})
        </Tab>
        <Tab
          $active={activeTab === 'groups'}
          onClick={() => setActiveTab('groups')}
        >
          Grupy ({watchedItems.groups.length})
        </Tab>
      </TabsContainer>

      <ContentContainer>
        {currentItems.length === 0 ? (
          <EmptyState>
            <h3>Brak obserwowanych {activeTab === 'listings' ? 'ogłoszeń' : activeTab === 'events' ? 'wydarzeń' : 'grup'}</h3>
            <p>
              {activeTab === 'listings' && 'Kliknij serduszko na ogłoszeniu, aby dodać je do obserwowanych.'}
              {activeTab === 'events' && 'Kliknij serduszko na wydarzeniu, aby dodać je do obserwowanych.'}
              {activeTab === 'groups' && 'Kliknij serduszko na grupie, aby dodać ją do obserwowanych.'}
            </p>
          </EmptyState>
        ) : (
          <Grid>
            {currentItems.map((item, index) => {
              // Render different card types based on activeTab
              if (activeTab === 'listings') {
                return (
                  <ListingCard
                    key={item._id || `item-${index}`}
                    onClick={() => handleItemClick('listing', item._id)}
                  >
                    <HeartContainer onClick={(e) => e.stopPropagation()}>
                      <HeartButton
                        itemType="listing"
                        itemId={item._id}
                        size="1.5em"
                        onToggle={handleHeartToggle}
                      />
                    </HeartContainer>

                    <ImageContainer>
                      {item.images && item.images.length > 0 ? (
                        <img
                          src={item.images[0].startsWith('http') ? item.images[0] : `http://localhost:5001/uploads/${item.images[0]}`}
                          alt={item.title}
                          onError={(e) => {
                            e.target.src = '/no_image.png';
                          }}
                        />
                      ) : (
                        <img
                          src="/no_image.png"
                          alt="Brak zdjęcia"
                        />
                      )}
                    </ImageContainer>

                    <Content>
                      <ListingTitle>{item.title}</ListingTitle>
                      <Price>{formatPrice(item.price)}</Price>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                        <Category>{getCategoryName(item.category)}</Category>
                        <Location>{item.location}</Location>
                      </div>
                    </Content>
                  </ListingCard>
                );
              } else if (activeTab === 'events') {
                return (
                  <EventCard
                    key={item._id || `item-${index}`}
                    onClick={() => handleItemClick('event', item._id)}
                  >
                    <HeartContainer onClick={(e) => e.stopPropagation()}>
                      <HeartButton
                        itemType="event"
                        itemId={item._id}
                        size="1.5em"
                        onToggle={handleHeartToggle}
                      />
                    </HeartContainer>

                    <EventImage>
                      {item.image ? (
                        <img
                          src={item.image.startsWith('http') ? item.image : `http://localhost:5001/uploads/${item.image}`}
                          alt={item.title}
                          onError={(e) => {
                            e.target.src = '/no_image.png';
                          }}
                        />
                      ) : (
                        <img
                          src="/no_image.png"
                          alt="Brak zdjęcia"
                        />
                      )}
                    </EventImage>

                    <EventContent>
                      <EventTitle>{item.title}</EventTitle>

                      {item.isPaid && item.price > 0 ? (
                        <EventPrice>{item.price} PLN</EventPrice>
                      ) : (
                        <EventPrice>Darmowe</EventPrice>
                      )}

                      <EventLocation>
                        {typeof item.location === 'object' ? (item.location.address || item.location.name) : item.location}
                      </EventLocation>

                      <EventInfo>
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                        </svg>
                        {formatDate(item.date)}
                      </EventInfo>

                      <EventInfo>
                        <span className="material-icons" style={{ marginRight: '8px' }}>people</span>
                        {item.participants?.length || 0} uczestników
                        {item.maxParticipants > 0 && ` / ${item.maxParticipants}`}
                      </EventInfo>

                      <EventCategory>
                        {getCategoryName(item.category)}
                      </EventCategory>
                    </EventContent>
                  </EventCard>
                );
              } else if (activeTab === 'groups') {
                return (
                  <GroupCard
                    key={item._id || `item-${index}`}
                    onClick={() => handleItemClick('group', item._id)}
                  >
                    <HeartContainer onClick={(e) => e.stopPropagation()}>
                      <HeartButton
                        itemType="group"
                        itemId={item._id}
                        size="1.5em"
                        onToggle={handleHeartToggle}
                      />
                    </HeartContainer>

                    {item.image ? (
                      <GroupImage
                        src={item.image.startsWith('http') ? item.image : `http://localhost:5001/uploads/${item.image}`}
                        alt={item.name}
                        onError={(e) => {
                          e.target.src = '/no_image.png';
                        }}
                      />
                    ) : (
                      <GroupImage
                        src="/no_image.png"
                        alt="Brak zdjęcia"
                      />
                    )}

                    <GroupContent>
                      <GroupTitle>{item.name}</GroupTitle>
                      <GroupMeta>
                        <GroupCategory>
                          {getCategoryName(item.category)}
                        </GroupCategory>
                        <GroupStats>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="material-icons">people</span>
                            {item.memberCount} członków
                          </span>
                        </GroupStats>
                      </GroupMeta>

                      <GroupCreator>
                        <span className="material-icons" style={{ marginRight: '8px' }}>person</span>
                        Założyciel: {item.creator?.firstName || item.creator?.name || 'Nieznany'} {item.creator?.lastName || ''}
                      </GroupCreator>

                      <GroupActions>
                        <JoinButton
                          onClick={(e) => {
                            e.stopPropagation();
                            // Handle join group logic here if needed
                          }}
                          disabled={item.members?.some(m => m.user?._id === user?._id)}
                        >
                          {item.members?.some(m => m.user?._id === user?._id)
                            ? 'Już jesteś członkiem'
                            : 'Dołącz'
                          }
                        </JoinButton>
                      </GroupActions>
                    </GroupContent>
                  </GroupCard>
                );
              }
              return null;
            })}
          </Grid>
        )}
      </ContentContainer>
    </WatchedContainer>
  );
};

export default Watched;
