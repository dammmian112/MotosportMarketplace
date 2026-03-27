import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ProfileContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 100px 0 40px;
`;

const MainContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 60px;
`;

const Title = styled.h1`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 3rem;
  color: #FFFFFF;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  margin: 0;
`;

const BackButton = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  background: transparent;
  color: #FFFFFF;
  padding: 15px 30px;
  border: 3px solid #FFFFFF;
  font-size: 1rem;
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

const ProfileGrid = styled.div`
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 40px;
  
  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
    gap: 30px;
  }
`;

const ProfileCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px;
  height: fit-content;
`;

const ProfileHeader = styled.div`
  text-align: center;
  margin-bottom: 40px;
`;

const Avatar = styled.img`
  width: 150px;
  height: 150px;
  border: 3px solid #FFFFFF;
  object-fit: cover;
  margin: 0 auto 25px;
  display: block;
`;

const UserName = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 2rem;
  color: #FFFFFF;
  text-transform: uppercase;
  margin: 0 0 10px 0;
`;

const UserUsername = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 1.1rem;
  color: #CCCCCC;
  margin-bottom: 20px;
`;

const UserStats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 40px;
`;

const StatItem = styled.div`
  background: #111111;
  border: 2px solid #333333;
  padding: 20px;
  text-align: center;
`;

const StatValue = styled.div`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 2rem;
  color: #FF0B55;
  margin-bottom: 8px;
`;

const StatLabel = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 0.9rem;
  color: #CCCCCC;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const RatingSection = styled.div`
  text-align: center;
  margin-bottom: 40px;
`;

const RatingTitle = styled.h3`
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  font-size: 1.2rem;
  color: #FFFFFF;
  margin-bottom: 15px;
  text-transform: uppercase;
`;

const StarRating = styled.div`
  display: flex;
  justify-content: center;
  gap: 5px;
  margin-bottom: 10px;
`;

const Star = styled.span`
  color: ${props => props.filled ? '#FF0B55' : '#333333'};
  font-size: 1.5rem;
`;

const RatingText = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  color: #CCCCCC;
`;

const ActionButtons = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const PrimaryButton = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 15px 25px;
  border: none;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s;
  }
  
  &:hover::before {
    left: 100%;
  }
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(255, 11, 85, 0.4);
  }
`;

const SecondaryButton = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  background: transparent;
  color: #FFFFFF;
  padding: 15px 25px;
  border: 3px solid #FFFFFF;
  font-size: 1rem;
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

const ContentCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px;
  width: 100%;
  overflow: hidden;
`;

const SectionTitle = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 2rem;
  color: #FFFFFF;
  text-transform: uppercase;
  margin: 0 0 30px 0;
`;

const ListingsContainer = styled.div`
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 20px;
  width: 100%;
  max-width: 100%;
  
  &::-webkit-scrollbar {
    height: 12px;
  }
  
  &::-webkit-scrollbar-track {
    background: #111111;
    border-radius: 0;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #FF0B55;
    border-radius: 0;
    border: 2px solid #111111;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #FFFFFF;
  }
  
  /* Firefox */
  scrollbar-width: thin;
  scrollbar-color: #FF0B55 #111111;
`;

const ListingsGrid = styled.div`
  display: flex;
  gap: 30px;
  min-width: max-content;
  width: max-content;
`;

const ListingCard = styled.div`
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
  }
  
  &::after {
    content: 'ZOBACZ SZCZEGÓŁY';
    position: absolute;
    bottom: -50px;
    left: 0;
    right: 0;
    background: #FF0B55;
    color: #FFFFFF;
    padding: 15px;
    text-align: center;
    font-family: "Inter", sans-serif;
    font-weight: 700;
    font-size: 0.9rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: bottom 0.3s ease;
  }
`;

const CardImage = styled.div`
  width: 100%;
  height: 220px;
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
  padding: 25px 25px 60px 25px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`;

const CardTitle = styled.h3`
  font-family: "Inter", sans-serif;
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

const CardPrice = styled.div`
  font-family: "Montserrat", sans-serif;
  font-size: 1.8rem;
  font-weight: 900;
  color: #FF0B55;
  margin-bottom: 15px;
`;

const CardLocation = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  color: #FF0B55;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 15px;
  margin-right: 8px;
`;

const CardCategory = styled.div`
  font-family: "Inter", sans-serif;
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

const ReviewsSection = styled.div`
  margin-top: 40px;
`;

const ReviewCard = styled.div`
  background: #111111;
  border: 2px solid #333333;
  padding: 25px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const ReviewHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
`;

const ReviewerAvatar = styled.img`
  width: 50px;
  height: 50px;
  border: 2px solid #FFFFFF;
  object-fit: cover;
`;

const ReviewerInfo = styled.div`
  flex: 1;
`;

const ReviewerName = styled.div`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  color: #FFFFFF;
  font-size: 1.1rem;
  margin-bottom: 5px;
`;

const ReviewDate = styled.div`
  font-family: "Inter", sans-serif;
  color: #CCCCCC;
  font-size: 0.9rem;
`;

const ReviewStars = styled.div`
  display: flex;
  gap: 2px;
  margin-bottom: 15px;
`;

const ReviewStar = styled.span`
  color: ${props => props.filled ? '#FF0B55' : '#333333'};
  font-size: 1.2rem;
`;

const ReviewComment = styled.div`
  font-family: "Inter", sans-serif;
  color: #FFFFFF;
  line-height: 1.6;
  font-size: 1rem;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #CCCCCC;
  font-family: "Inter", sans-serif;
  font-size: 1.1rem;
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 60px;
  font-family: "Inter", sans-serif;
  font-size: 1.2rem;
  color: #CCCCCC;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 60px;
  color: #FF0B55;
  font-family: "Inter", sans-serif;
  font-size: 1.2rem;
`;

// Modal styles
const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModalTitle = styled.h3`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 1.5rem;
  color: #FFFFFF;
  margin-bottom: 30px;
  text-align: center;
  text-transform: uppercase;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 25px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Label = styled.label`
  font-family: "Inter", sans-serif;
  font-weight: 600;
  color: #FFFFFF;
  font-size: 1rem;
`;

const TextArea = styled.textarea`
  font-family: "Inter", sans-serif;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #111111;
  color: #FFFFFF;
  font-size: 1rem;
  resize: vertical;
  min-height: 120px;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #666666;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 20px;
`;

const Button = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 15px 30px;
  border: none;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s;
  }
  
  &:hover::before {
    left: 100%;
  }
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(255, 11, 85, 0.4);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const SecondaryButtonModal = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  background: transparent;
  color: #FFFFFF;
  padding: 15px 30px;
  border: 3px solid #FFFFFF;
  font-size: 1rem;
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

const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [userListings, setUserListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [isRating, setIsRating] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);
  const [hasUserRated, setHasUserRated] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageContent, setMessageContent] = useState('');
  const [isSubmittingMessage, setIsSubmittingMessage] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, [id]);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [userResponse, listingsResponse] = await Promise.all([
        axios.get(`/api/user/${id}`, { headers }),
        axios.get(`/api/listings/user/${id}`, { headers })
      ]);

      if (userResponse.data.success) {
        setUser(userResponse.data.user);
        setUserRating(userResponse.data.user.rating || 0);
        setTotalRatings(userResponse.data.user.totalRatings || 0);
      } else {
        setError('Nie udało się pobrać danych użytkownika');
      }

      if (listingsResponse.data.success) {
        setUserListings(listingsResponse.data.listings);
      }

      // Pobierz recenzje użytkownika
      try {
        const reviewsResponse = await axios.get(`/api/user/reviews/${id}`, { headers });
        if (reviewsResponse.data.success) {
          setReviews(reviewsResponse.data.reviews);
        }
      } catch (error) {
        console.error('Błąd podczas pobierania recenzji:', error);
      }

      // Sprawdź czy aktualny użytkownik już ocenił tego użytkownika
      if (currentUser && currentUser._id !== id) {
        try {
          const ratingCheckResponse = await axios.get(`/api/user/check-rating/${id}`, { headers });
          setHasUserRated(ratingCheckResponse.data.hasRated);
        } catch (error) {
          console.error('Błąd podczas sprawdzania oceny:', error);
          setHasUserRated(false);
        }
      }

      setLoading(false);
    } catch (error) {
      console.error('Błąd podczas pobierania profilu użytkownika:', error);
      setError('Nie udało się załadować profilu użytkownika');
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: 'PLN'
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('pl-PL');
  };

  const handleMessageClick = () => {
    setShowMessageModal(true);
  };

  const handleMessageSubmit = async (e) => {
    e.preventDefault();

    if (!messageContent.trim()) {
      alert('Wpisz treść wiadomości');
      return;
    }

    if (!currentUser) {
      alert('Musisz być zalogowany, aby wysłać wiadomość');
      return;
    }

    setIsSubmittingMessage(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/messages/request', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          receiverId: id,
          content: messageContent.trim()
        })
      });

      const data = await response.json();

      if (response.ok) {
        setShowMessageModal(false);
        setMessageContent('');
      } else {
        alert(data.message || 'Błąd podczas wysyłania wiadomości');
      }
    } catch (error) {
      console.error('Błąd podczas wysyłania wiadomości:', error);
      alert('Błąd podczas wysyłania wiadomości');
    } finally {
      setIsSubmittingMessage(false);
    }
  };

  const handleListingClick = (listingId) => {
    navigate(`/ogloszenie/${listingId}`);
  };

  const handleRatingSubmit = async () => {
    if (!selectedRating || selectedRating === 0) {
      alert('Wybierz ocenę przed wysłaniem');
      return;
    }

    if (!currentUser) {
      alert('Musisz być zalogowany, aby ocenić użytkownika');
      return;
    }

    setIsRating(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/rate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: id,
          rating: selectedRating
        })
      });

      const data = await response.json();

      if (data.success) {
        setUserRating(data.newRating);
        setTotalRatings(data.totalRatings);
        setSelectedRating(0);
        setHasUserRated(true);
        alert('Ocena została dodana pomyślnie!');
      } else {
        alert(data.message || 'Błąd podczas dodawania oceny');
      }
    } catch (error) {
      console.error('Błąd podczas oceniania:', error);
      alert('Błąd podczas dodawania oceny');
    } finally {
      setIsRating(false);
    }
  };

  const handleReviewSubmit = async () => {
    if (!reviewRating || reviewRating === 0) {
      alert('Wybierz ocenę przed wysłaniem');
      return;
    }

    if (!reviewComment.trim() || reviewComment.trim().length < 10) {
      alert('Komentarz musi mieć co najmniej 10 znaków');
      return;
    }

    if (!currentUser) {
      alert('Musisz być zalogowany, aby dodać recenzję');
      return;
    }

    setIsSubmittingReview(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/review', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          reviewedUserId: id,
          rating: reviewRating,
          comment: reviewComment.trim()
        })
      });

      const data = await response.json();

      if (data.success) {
        setShowReviewModal(false);
        setReviewRating(0);
        setReviewComment('');
        alert('Recenzja została dodana pomyślnie!');
        fetchUserProfile();
      } else {
        alert(data.message || 'Błąd podczas dodawania recenzji');
      }
    } catch (error) {
      console.error('Błąd podczas dodawania recenzji:', error);
      alert('Błąd podczas dodawania recenzji');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <ProfileContainer>
        <MainContainer>
          <LoadingSpinner>Ładowanie profilu...</LoadingSpinner>
        </MainContainer>
      </ProfileContainer>
    );
  }

  if (error) {
    return (
      <ProfileContainer>
        <MainContainer>
          <ErrorMessage>{error}</ErrorMessage>
          <BackButton onClick={() => navigate('/')}>Wróć do strony głównej</BackButton>
        </MainContainer>
      </ProfileContainer>
    );
  }

  if (!user) {
    return (
      <ProfileContainer>
        <MainContainer>
          <ErrorMessage>Użytkownik nie został znaleziony</ErrorMessage>
          <BackButton onClick={() => navigate('/')}>Wróć do strony głównej</BackButton>
        </MainContainer>
      </ProfileContainer>
    );
  }

  return (
    <ProfileContainer>
      <MainContainer>
        <Header>
          <Title>Profil użytkownika</Title>
          <BackButton onClick={() => navigate('/')}>
            Wróć do strony głównej
          </BackButton>
        </Header>

        <ProfileGrid>
          <ProfileCard>
            <ProfileHeader>
              <Avatar
                src={user.profileImage ? (user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5001/uploads/${user.profileImage}`) : '/default-avatar.png'}
                alt={`${user.firstName} ${user.lastName}`}
                onError={(e) => {
                  e.target.src = '/default-avatar.png';
                }}
              />
              <UserName>{user.firstName} {user.lastName}</UserName>
              <UserUsername>@{user.username}</UserUsername>
            </ProfileHeader>

            <UserStats>
              <StatItem>
                <StatValue>{userListings.length}</StatValue>
                <StatLabel>Ogłoszenia</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{totalRatings}</StatValue>
                <StatLabel>Oceny</StatLabel>
              </StatItem>
            </UserStats>

            <RatingSection>
              <RatingTitle>Średnia ocena</RatingTitle>
              <StarRating>
                {[1, 2, 3, 4, 5].map(star => (
                  <Star key={star} filled={star <= userRating}>
                    ★
                  </Star>
                ))}
              </StarRating>
              <RatingText>{userRating.toFixed(1)} / 5.0</RatingText>
            </RatingSection>

            <ActionButtons>
              {currentUser && currentUser._id !== id && (
                <PrimaryButton onClick={handleMessageClick}>
                  Napisz wiadomość
                </PrimaryButton>
              )}
            </ActionButtons>
          </ProfileCard>

          <ContentCard>
            <SectionTitle>Ogłoszenia użytkownika</SectionTitle>

            {userListings.length > 0 ? (
              <ListingsContainer>
                <ListingsGrid>
                  {userListings.map((listing) => (
                    <ListingCard key={listing._id} onClick={() => handleListingClick(listing._id)}>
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
                        <CardPrice>{listing.price} PLN</CardPrice>
                        <CardLocation>
                          {listing.location}
                        </CardLocation>
                        <CardCategory>
                          {listing.category}
                        </CardCategory>
                      </CardContent>
                    </ListingCard>
                  ))}
                </ListingsGrid>
              </ListingsContainer>
            ) : (
              <EmptyState>
                Ten użytkownik nie ma jeszcze żadnych ogłoszeń
              </EmptyState>
            )}

            <ReviewsSection>
              <SectionTitle>Recenzje użytkownika</SectionTitle>

              {currentUser && currentUser._id !== id && (
                <PrimaryButton onClick={() => setShowReviewModal(true)}>
                  Dodaj recenzję
                </PrimaryButton>
              )}

              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <ReviewCard key={review._id}>
                    <ReviewHeader>
                      <ReviewerAvatar
                        src={review.reviewer.profileImage ? (review.reviewer.profileImage.startsWith('http') ? review.reviewer.profileImage : `http://localhost:5001/uploads/${review.reviewer.profileImage}`) : '/default-avatar.png'}
                        alt={`${review.reviewer.firstName} ${review.reviewer.lastName}`}
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <ReviewerInfo>
                        <ReviewerName>
                          {review.reviewer.firstName} {review.reviewer.lastName}
                        </ReviewerName>
                        <ReviewDate>
                          {formatDate(review.createdAt)}
                        </ReviewDate>
                      </ReviewerInfo>
                    </ReviewHeader>

                    <ReviewStars>
                      {[1, 2, 3, 4, 5].map(star => (
                        <ReviewStar key={star} filled={star <= review.rating}>
                          ★
                        </ReviewStar>
                      ))}
                    </ReviewStars>

                    <ReviewComment>
                      {review.comment}
                    </ReviewComment>
                  </ReviewCard>
                ))
              ) : (
                <EmptyState>
                  Brak recenzji dla tego użytkownika
                </EmptyState>
              )}
            </ReviewsSection>
          </ContentCard>
        </ProfileGrid>

        {/* Modal do dodawania recenzji */}
        {showReviewModal && (
          <Modal onClick={() => setShowReviewModal(false)}>
            <ModalContent onClick={(e) => e.stopPropagation()}>
              <ModalTitle>Dodaj recenzję dla {user.firstName} {user.lastName}</ModalTitle>

              <Form onSubmit={(e) => { e.preventDefault(); handleReviewSubmit(); }}>
                <FormGroup>
                  <Label>Ocena:</Label>
                  <StarRating>
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star
                        key={star}
                        filled={star <= reviewRating}
                        onClick={() => setReviewRating(star)}
                        style={{ cursor: 'pointer' }}
                      >
                        ★
                      </Star>
                    ))}
                  </StarRating>
                </FormGroup>

                <FormGroup>
                  <Label>Komentarz (minimum 10 znaków):</Label>
                  <TextArea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Napisz swoją recenzję..."
                    maxLength={500}
                  />
                </FormGroup>

                <ButtonGroup>
                  <SecondaryButtonModal
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                  >
                    Anuluj
                  </SecondaryButtonModal>
                  <Button
                    type="submit"
                    disabled={isSubmittingReview || reviewRating === 0 || reviewComment.trim().length < 10}
                  >
                    {isSubmittingReview ? 'Dodawanie...' : 'Dodaj recenzję'}
                  </Button>
                </ButtonGroup>
              </Form>
            </ModalContent>
          </Modal>
        )}

        {/* Modal do wysyłania wiadomości */}
        {showMessageModal && (
          <Modal onClick={() => setShowMessageModal(false)}>
            <ModalContent onClick={(e) => e.stopPropagation()}>
              <ModalTitle>Napisz wiadomość do {user.firstName} {user.lastName}</ModalTitle>

              <Form onSubmit={handleMessageSubmit}>
                <FormGroup>
                  <Label>Treść wiadomości:</Label>
                  <TextArea
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder="Napisz swoją wiadomość..."
                    maxLength={500}
                  />
                </FormGroup>

                <ButtonGroup>
                  <SecondaryButtonModal
                    type="button"
                    onClick={() => setShowMessageModal(false)}
                  >
                    Anuluj
                  </SecondaryButtonModal>
                  <Button
                    type="submit"
                    disabled={isSubmittingMessage || !messageContent.trim()}
                  >
                    {isSubmittingMessage ? 'Wysyłanie...' : 'Wyślij wiadomość'}
                  </Button>
                </ButtonGroup>
              </Form>
            </ModalContent>
          </Modal>
        )}
      </MainContainer>
    </ProfileContainer>
  );
};

export default UserProfile;