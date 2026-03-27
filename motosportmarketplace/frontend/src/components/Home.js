import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const HomeContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
`;

const HeroSection = styled.section`
  background: #000000;
  padding: 120px 0 80px;
  position: relative;
  overflow: hidden;
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 80px;
  align-items: center;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 40px;
    text-align: center;
  }
`;

const HeroAnimation = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  
  & > div {
    width: 100%;
    max-width: 700px;
    height: auto;
  }
  
  @media (max-width: 1024px) {
    height: 400px;
    
    & > div {
      max-width: 100%;
    }
  }
`;

const HeroText = styled.div`
  h1 {
    font-family: "Montserrat", sans-serif;
    font-optical-sizing: auto;
    font-weight: 900;
    font-style: normal;
    font-size: 5rem;
    margin: 0 0 30px 0;
    line-height: 0.9;
    text-transform: uppercase;
    letter-spacing: -0.02em;
    
    .highlight {
      color: #FF0B55;
      position: relative;
      
      &::after {
        content: '';
        position: absolute;
        bottom: -10px;
        left: 0;
        width: 100%;
        height: 8px;
        background: #FF0B55;
        transform: skew(-15deg);
      }
    }
    
    @media (max-width: 768px) {
      font-size: 3rem;
    }
  }
  
  p {
    font-family: "Inter", sans-serif;
    font-optical-sizing: auto;
    font-weight: 400;
    font-style: normal;
    font-size: 1.3rem;
    color: #CCCCCC;
    margin-bottom: 40px;
    line-height: 1.6;
    max-width: 500px;
  }
`;

const HeroActions = styled.div`
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
`;

const PrimaryButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 12px 30px;
  border: none;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(255, 11, 85, 0.4);
  }
`;

const SecondaryButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: transparent;
  color: #FFFFFF;
  padding: 12px 30px;
  border: 3px solid #FFFFFF;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(255, 255, 255, 0.2);
  }
`;

const StatsSection = styled.section`
  background: #000000;
  padding: 80px 0;
  margin-top: 0;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 40px;
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
`;

const StatItem = styled.div`
  text-align: center;
  padding: 30px 20px;
  background: #000000;
  border: 2px solid #FFFFFF;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: #FF0B55;
  }
  
  .number {
    font-size: 3rem;
    font-weight: 900;
    color: #FF0B55;
    margin-bottom: 10px;
    display: block;
  }
  
  .label {
    font-size: 1rem;
    color: #CCCCCC;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
`;

const ListingsSection = styled.section`
  padding: 80px 0;
  background: #000000;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 60px;
  padding-bottom: 20px;
  border-bottom: 3px solid #FF0B55;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 20px;
    text-align: center;
  }
`;

const SectionTitle = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 900;
  font-style: normal;
  font-size: 3rem;
  color: #FFFFFF;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const ViewAllButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 15px 30px;
  border: none;
  font-size: 1rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
  }
`;

const CarouselTrack = styled.div`
  display: flex;
  transition: transform 0.5s ease;
  gap: 30px;
  padding: 20px;
  width: ${props => props.$totalSlides * 100}%;
`;

const CarouselContainer = styled.div`
  position: relative;
  overflow: hidden;
  margin: 0 -20px;
  display: flex;
  justify-content: flex-start;
`;


const NewListingCard = styled.div`
  position: relative;
  width: 320px;
  height: 450px;
  flex-shrink: 0;
  background: #000000;
  border: 3px solid #FFFFFF;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  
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

const CardImage = styled.div`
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

const CardContent = styled.div`
  padding: 12px 12px 60px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`;

const CardTitle = styled.h3`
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

const CardPrice = styled.div`
  font-size: 1.8rem;
  font-weight: 900;
  color: #FF0B55;
  margin-bottom: 8px;
`;

const CardLocation = styled.div`
  font-size: 1rem;
  color: #FF0B55;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 0;
  margin-right: 8px;
  font-family: "Inter", sans-serif;
`;

const CardCategory = styled.div`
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

const HowItWorksSection = styled.section`
  padding: 80px 0;
  background: #000000;
  margin-top: 40px;
  margin-bottom: 80px;
`;

const HowItWorksContainer = styled.div`
  border-top: 3px solid #FF0B55;
  padding-top: 40px;
`;

const StepsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
  margin-top: 60px;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 30px;
  }
`;

const StepCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px 30px;
  text-align: center;
  transition: all 0.3s ease;
  position: relative;
  
  &:hover {
    border-color: #FF0B55;
    transform: translateY(-5px);
    box-shadow: 0 15px 40px rgba(255, 11, 85, 0.2);
  }
  
  .step-number {
    font-family: "Montserrat", sans-serif;
    font-weight: 900;
    font-size: 4rem;
    color: #FF0B55;
    margin-bottom: 20px;
    line-height: 1;
  }
  
  .step-title {
    font-family: "Montserrat", sans-serif;
    font-weight: 700;
    font-size: 1.5rem;
    color: #FFFFFF;
    margin-bottom: 15px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  
  .step-description {
    font-family: "Inter", sans-serif;
    font-size: 1rem;
    color: #CCCCCC;
    line-height: 1.6;
  }
`;

const CategoriesSection = styled.section`
  padding: 60px 0;
  background: #000000;
  margin-top: 0;
`;

const CategoriesContainer = styled.div`
  padding-top: 0;
`;

const CategoriesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
  
  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const CategoryCardNew = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px 30px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  
  &:hover {
    border-color: #FF0B55;
    transform: translateY(-5px);
    box-shadow: 0 15px 40px rgba(255, 11, 85, 0.2);
  }
  
  .icon {
    font-size: 3rem;
    margin-bottom: 20px;
    color: #FF0B55;
  }
  
  .title {
    font-size: 1.5rem;
    font-weight: 700;
    color: #FFFFFF;
    margin-bottom: 15px;
    letter-spacing: 1px;
  }
  
  .description {
    font-size: 1rem;
    color: #CCCCCC;
    line-height: 1.5;
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
  font-size: 1.5rem;
  color: #CCCCCC;
  text-transform: uppercase;
  letter-spacing: 2px;
`;

const NoListings = styled.div`
  text-align: center;
  padding: 80px 20px;
  color: #CCCCCC;
  font-size: 1.5rem;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const Home = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentEventSlide, setCurrentEventSlide] = useState(0);
  const [stats, setStats] = useState({ listings: 0, users: 0, events: 0, groups: 0 });
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [groups, setGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const navigate = useNavigate();
  const carouselRef = useRef(null);
  const eventsCarouselRef = useRef(null);

  useEffect(() => {
    fetchListings();
    fetchStats();
    fetchLatestEvents();
    fetchPopularGroups();
  }, []);

  useEffect(() => {
    if (listings.length > 0) {
      const interval = setInterval(() => {
        const totalSlides = Math.ceil(listings.length / 3);
        setCurrentSlide((prev) => (prev + 1) % totalSlides);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [listings]);

  useEffect(() => {
    if (events.length > 0) {
      const interval = setInterval(() => {
        const totalSlides = Math.ceil(events.length / 3);
        setCurrentEventSlide((prev) => (prev + 1) % totalSlides);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [events]);

  const fetchListings = async () => {
    try {
      const response = await axios.get('/api/listings');
      setListings(response.data.slice(0, 12));
      setLoading(false);
    } catch (error) {
      console.error('Błąd podczas pobierania ogłoszeń:', error);
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/stats');
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Błąd podczas pobierania statystyk:', error);
    }
  };

  const fetchLatestEvents = async () => {
    try {
      const response = await axios.get('/api/user/events');
      if (response.data.success) {
        // Pobierz tylko najnowsze wydarzenia (sortowane po dacie, najbliższe)
        const sortedEvents = response.data.events
          .filter(event => new Date(event.date) >= new Date())
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .slice(0, 12);
        setEvents(sortedEvents);
      }
      setEventsLoading(false);
    } catch (error) {
      console.error('Błąd podczas pobierania wydarzeń:', error);
      setEventsLoading(false);
    }
  };

  const fetchPopularGroups = async () => {
    try {
      const response = await axios.get('/api/user/groups');
      if (response.data.success) {
        // Pobierz najpopularniejsze grupy (sortowane po liczbie członków)
        const popularGroups = response.data.groups
          .sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0))
          .slice(0, 6);
        setGroups(popularGroups);
      }
      setGroupsLoading(false);
    } catch (error) {
      console.error('Błąd podczas pobierania grup:', error);
      setGroupsLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: 'PLN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const getEventTotalSlides = () => {
    return Math.ceil(events.length / 3);
  };

  const getAllEventSlides = () => {
    const slides = [];
    const totalSlides = getEventTotalSlides();

    for (let i = 0; i < totalSlides; i++) {
      const startIndex = i * 3;
      const slideEvents = events.slice(startIndex, startIndex + 3);

      // Dodaj puste miejsca jeśli potrzeba
      while (slideEvents.length < 3) {
        slideEvents.push(null);
      }

      slides.push(slideEvents);
    }

    return slides;
  };

  const categories = [
    {
      title: 'Samochody',
      description: 'Osobowe, dostawcze, sportowe',
      icon: '/car_icon2.png',
      path: '/kategoria/samochody'
    },
    {
      title: 'Części',
      description: 'Silnik, zawieszenie, hamulce',
      icon: '/wrench_icon.png',
      path: '/kategoria/czesci'
    },
    {
      title: 'Akcesoria',
      description: 'Wnętrze, zewnątrz, multimedia',
      icon: '/accesories_icon.png',
      path: '/kategoria/akcesoria'
    },
    {
      title: 'Usługi',
      description: 'Serwis, tuning, diagnostyka',
      icon: '/gear_icon.png',
      path: '/kategoria/uslugi'
    }
  ];

  const handleListingClick = (listingId) => {
    navigate(`/ogloszenie/${listingId}`);
  };

  const handleViewAllClick = () => {
    navigate('/kategoria/samochody');
  };

  const handleBrowseClick = () => {
    navigate('/kategoria/samochody');
  };

  const getTotalSlides = () => {
    return Math.ceil(listings.length / 3);
  };

  const getAllSlides = () => {
    const slides = [];
    const totalSlides = getTotalSlides();

    for (let i = 0; i < totalSlides; i++) {
      const startIndex = i * 3;
      const slideListings = listings.slice(startIndex, startIndex + 3);

      // Dodaj puste miejsca jeśli potrzeba
      while (slideListings.length < 3) {
        slideListings.push(null);
      }

      slides.push(slideListings);
    }

    return slides;
  };

  return (
    <HomeContainer>
      <HeroSection>
        <div className="container">
          <HeroContent>
            <HeroText>
              <h1>
                Motosport<br />
                <span className="highlight">Marketplace</span>
              </h1>
              <p>
                Odkrywaj samochody, części, akcesoria i usługi.
                Dołącz do wydarzeń i grup, czytaj wiadomości i buduj swoją pasję.
              </p>
              <HeroActions>
                <PrimaryButton onClick={() => navigate('/dodaj')}>
                  Dodaj ogłoszenie
                </PrimaryButton>
                <SecondaryButton onClick={handleBrowseClick}>
                  Przeglądaj
                </SecondaryButton>
              </HeroActions>
            </HeroText>
            <HeroAnimation>
              <DotLottieReact
                src="https://lottie.host/8f0c2f61-ebbb-4bd3-87e9-9cbbab184fb4/5OhCOIS7Ba.lottie"
                loop
                autoplay
              />
            </HeroAnimation>
          </HeroContent>
        </div>
      </HeroSection>

      <div className="container">
        <ListingsSection>
          <SectionHeader>
            <SectionTitle>Najnowsze ogłoszenia</SectionTitle>
            <ViewAllButton onClick={handleViewAllClick}>
              Zobacz wszystkie
            </ViewAllButton>
          </SectionHeader>

          {loading ? (
            <LoadingSpinner>Ładowanie...</LoadingSpinner>
          ) : listings.length > 0 ? (
            <>
              <CarouselContainer>
                <CarouselTrack
                  ref={carouselRef}
                  $totalSlides={getTotalSlides()}
                  style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                >
                  {getAllSlides().map((slide, slideIndex) => (
                    <div key={slideIndex} style={{ width: '100%', display: 'flex', gap: '30px', flexShrink: 0, justifyContent: 'flex-start' }}>
                      {slide.map((listing, index) => (
                        listing ? (
                          <NewListingCard
                            key={listing._id}
                            onClick={() => handleListingClick(listing._id)}
                          >
                            <CardImage>
                              {listing.images && listing.images.length > 0 ? (
                                <img
                                  src={listing.images[0].startsWith('http') ? listing.images[0] : `http://localhost:5001/uploads/${listing.images[0]}`}
                                  alt={listing.title}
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
                            </CardImage>
                            <CardContent>
                              <CardTitle>{listing.title}</CardTitle>
                              <CardPrice>{formatPrice(listing.price)}</CardPrice>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                                <CardCategory>
                                  {listing.category}
                                </CardCategory>
                                <CardLocation>
                                  {listing.location}
                                </CardLocation>
                              </div>
                            </CardContent>
                          </NewListingCard>
                        ) : (
                          <div key={`empty-${slideIndex}-${index}`} style={{ width: '320px', height: '450px', flexShrink: 0 }} />
                        )
                      ))}
                    </div>
                  ))}
                </CarouselTrack>
              </CarouselContainer>
            </>
          ) : (
            <NoListings>
              Brak ogłoszeń. Bądź pierwszy i dodaj swoje ogłoszenie!
            </NoListings>
          )}
        </ListingsSection>
      </div>

      <HowItWorksSection>
        <HowItWorksContainer className="container">
          <SectionTitle style={{ textAlign: 'center', marginBottom: '60px' }}>
            Jak to działa
          </SectionTitle>
          <StepsGrid>
            <StepCard>
              <div className="step-number">1</div>
              <div className="step-title">Zarejestruj się</div>
              <div className="step-description">
                Stwórz konto w kilka minut i dołącz do społeczności pasjonatów motoryzacji.
              </div>
            </StepCard>
            <StepCard>
              <div className="step-number">2</div>
              <div className="step-title">Dodaj ogłoszenie</div>
              <div className="step-description">
                Wystaw swoje auto, części lub usługi. Dodaj zdjęcia i szczegóły oferty.
              </div>
            </StepCard>
            <StepCard>
              <div className="step-number">3</div>
              <div className="step-title">Znajdź swoje auto</div>
              <div className="step-description">
                Przeglądaj oferty, filtruj według kategorii i znajdź idealne rozwiązanie dla siebie.
              </div>
            </StepCard>
          </StepsGrid>
        </HowItWorksContainer>
      </HowItWorksSection>

      <div className="container" style={{ marginTop: '0', marginBottom: '60px' }}>
        <div style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(20px)', padding: '60px 40px', border: '3px solid #FF0B55', textAlign: 'center' }}>
          <SectionTitle style={{ marginBottom: '30px', fontSize: '2.5rem' }}>
            Rozpocznij już dziś
          </SectionTitle>
          <p style={{ color: '#CCCCCC', fontSize: '1.2rem', marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px' }}>
            Znajdź swój wymarzony samochód, części lub usługi. Wystaw ogłoszenie lub przeglądaj dostępne oferty w naszej społeczności motoryzacyjnej.
          </p>
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <PrimaryButton onClick={() => navigate('/dodaj')} style={{ padding: '15px 40px', fontSize: '1.1rem' }}>
              Dodaj ogłoszenie
            </PrimaryButton>
            <SecondaryButton onClick={() => navigate('/kategoria/samochody')} style={{ padding: '15px 40px', fontSize: '1.1rem' }}>
              Przeglądaj oferty
            </SecondaryButton>
          </div>
        </div>
      </div>

      {events.length > 0 && (
        <div className="container">
          <ListingsSection>
            <SectionHeader>
              <SectionTitle>Nadchodzące wydarzenia</SectionTitle>
              <ViewAllButton onClick={() => navigate('/events')}>
                Zobacz wszystkie
              </ViewAllButton>
            </SectionHeader>
            {eventsLoading ? (
              <LoadingSpinner>Ładowanie...</LoadingSpinner>
            ) : (
              <>
                <CarouselContainer>
                  <CarouselTrack
                    ref={eventsCarouselRef}
                    $totalSlides={getEventTotalSlides()}
                    style={{ transform: `translateX(-${currentEventSlide * 100}%)` }}
                  >
                    {getAllEventSlides().map((slide, slideIndex) => (
                      <div key={slideIndex} style={{ width: '100%', display: 'flex', gap: '30px', flexShrink: 0, justifyContent: 'flex-start' }}>
                        {slide.map((event, index) => (
                          event ? (
                            <NewListingCard
                              key={event._id}
                              onClick={() => navigate(`/events/${event._id}`)}
                            >
                              <CardImage>
                                {event.image ? (
                                  <img
                                    src={event.image.startsWith('http') ? event.image : `http://localhost:5001/uploads/${event.image}`}
                                    alt={event.title}
                                    onError={(e) => {
                                      e.target.src = '/no_image.png';
                                    }}
                                  />
                                ) : (
                                  <img src="/no_image.png" alt="Brak zdjęcia" />
                                )}
                              </CardImage>
                              <CardContent>
                                <CardTitle>{event.title}</CardTitle>
                                <div style={{ color: '#CCCCCC', fontSize: '0.9rem', marginBottom: '8px' }}>
                                  {new Date(event.date).toLocaleDateString('pl-PL', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </div>
                                {event.location && (
                                  <div style={{ color: '#FF0B55', fontSize: '0.9rem', marginBottom: '8px', fontFamily: '"Inter", sans-serif' }}>
                                    {event.location.name || event.location.address}
                                  </div>
                                )}
                                <CardCategory>
                                  {event.category === 'meet' ? 'Spotkanie' :
                                    event.category === 'race' ? 'Wyścig' :
                                      event.category === 'show' ? 'Pokaz' : event.category}
                                </CardCategory>
                              </CardContent>
                            </NewListingCard>
                          ) : (
                            <div key={`empty-event-${slideIndex}-${index}`} style={{ width: '320px', height: '450px', flexShrink: 0 }} />
                          )
                        ))}
                      </div>
                    ))}
                  </CarouselTrack>
                </CarouselContainer>
              </>
            )}
          </ListingsSection>
        </div>
      )}

      <CategoriesSection>
        <CategoriesContainer className="container">
          <SectionTitle style={{ textAlign: 'center', marginBottom: '60px', marginTop: '0' }}>
            Kategorie
          </SectionTitle>
          <CategoriesGrid>
            {categories.map((category, index) => (
              <CategoryCardNew
                key={index}
                onClick={() => navigate(category.path)}
              >
                <div className="icon">
                  <img src={category.icon} alt={category.title} style={{ width: '60px', height: '60px', objectFit: 'contain', borderRadius: '0' }} />
                </div>
                <div className="title">{category.title}</div>
                <div className="description">{category.description}</div>
              </CategoryCardNew>
            ))}
          </CategoriesGrid>
        </CategoriesContainer>
      </CategoriesSection>

      {groups.length > 0 && (
        <div className="container">
          <ListingsSection>
            <SectionHeader>
              <SectionTitle>Popularne grupy</SectionTitle>
              <ViewAllButton onClick={() => navigate('/groups')}>
                Zobacz wszystkie
              </ViewAllButton>
            </SectionHeader>
            {groupsLoading ? (
              <LoadingSpinner>Ładowanie...</LoadingSpinner>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', marginTop: '40px' }}>
                {groups.map((group) => (
                  <CategoryCardNew
                    key={group._id}
                    onClick={() => navigate(`/groups/${group._id}`)}
                    style={{ cursor: 'pointer', textAlign: 'left', padding: '30px' }}
                  >
                    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                      {group.image && (
                        <img
                          src={group.image.startsWith('http') ? group.image : `http://localhost:5001/uploads/${group.image}`}
                          alt={group.name}
                          style={{ width: '80px', height: '80px', objectFit: 'cover', border: '2px solid #FF0B55' }}
                          onError={(e) => {
                            e.target.src = '/no_image.png';
                          }}
                        />
                      )}
                      <div style={{ flex: 1 }}>
                        <div className="title" style={{ marginBottom: '10px', fontSize: '1.3rem' }}>
                          {group.name}
                        </div>
                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center', fontSize: '0.85rem', color: '#FF0B55', fontFamily: '"Inter", sans-serif' }}>
                          <span>{group.memberCount || 0} członków</span>
                          {group.category && (
                            <span style={{ background: '#FF0B55', color: '#FFFFFF', padding: '4px 12px', borderRadius: '0', textTransform: 'uppercase', fontSize: '0.75rem', fontFamily: '"Inter", sans-serif' }}>
                              {group.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CategoryCardNew>
                ))}
              </div>
            )}
          </ListingsSection>
        </div>
      )}

      <StatsSection>
        <div className="container">
          <StatsGrid>
            <StatItem>
              <span className="number">{stats.listings}</span>
              <span className="label">Ogłoszenia</span>
            </StatItem>
            <StatItem>
              <span className="number">{stats.users}</span>
              <span className="label">Użytkownicy</span>
            </StatItem>
            <StatItem>
              <span className="number">{stats.events}</span>
              <span className="label">Wydarzenia</span>
            </StatItem>
            <StatItem>
              <span className="number">{stats.groups}</span>
              <span className="label">Grupy</span>
            </StatItem>
          </StatsGrid>
        </div>
      </StatsSection>
    </HomeContainer>
  );
};

export default Home;
