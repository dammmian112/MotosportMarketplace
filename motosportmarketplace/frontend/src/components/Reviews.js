import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';

const ReviewsContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 120px 0 80px;
`;

const MainContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 50px;
`;

const Title = styled.h1`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 3rem;
  color: #FFFFFF;
  margin-bottom: 20px;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const StatsCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 30px;
  margin-bottom: 40px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

const StatItem = styled.div`
  text-align: center;
  padding: 20px;
  border: 2px solid #333333;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
    background: rgba(255, 11, 85, 0.05);
  }
`;

const StatValue = styled.div`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 2.5rem;
  color: #FF0B55;
  margin-bottom: 10px;
`;

const StatLabel = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  color: #CCCCCC;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const ReviewsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

const ReviewCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 30px;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
    transform: translateY(-5px);
    box-shadow: 0 15px 40px rgba(255, 11, 85, 0.2);
  }
`;

const ReviewHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
`;

const ReviewerAvatar = styled.img`
  width: 60px;
  height: 60px;
  object-fit: cover;
  border: 3px solid #FFFFFF;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
  }
`;

const ReviewerInfo = styled.div`
  flex: 1;
`;

const ReviewerName = styled.h3`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  font-size: 1.1rem;
  color: #FFFFFF;
  margin: 0 0 5px 0;
`;

const ReviewDate = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 0.9rem;
  color: #CCCCCC;
`;

const StarRating = styled.div`
  display: flex;
  gap: 5px;
  margin-bottom: 20px;
`;

const Star = styled.span`
  color: ${props => props.$filled ? '#FF0B55' : '#333333'};
  font-size: 1.5rem;
  transition: color 0.2s ease;
`;

const ReviewComment = styled.p`
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  color: #FFFFFF;
  line-height: 1.6;
  margin: 0;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 80px 40px;
  background: #000000;
  border: 3px solid #FFFFFF;
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  color: #FF0B55;
  margin-bottom: 30px;
`;

const EmptyTitle = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  font-size: 2rem;
  color: #FFFFFF;
  margin-bottom: 15px;
  text-transform: uppercase;
  letter-spacing: -0.01em;
`;

const EmptyText = styled.p`
  font-family: "Inter", sans-serif;
  font-size: 1.1rem;
  color: #CCCCCC;
  margin-bottom: 40px;
  line-height: 1.6;
`;

const Reviews = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (user) {
      fetchReviews();
    }
  }, [user]);

  const fetchReviews = async () => {
    try {
      const response = await fetch(`/api/user/reviews/${user._id}`);
      const data = await response.json();

      if (data.success) {
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error('Błąd pobierania recenzji:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pl-PL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <ReviewsContainer>
      <MainContainer>
        <Header>
          <Title>Recenzje o mnie</Title>
        </Header>

        <StatsCard>
          <StatItem>
            <StatValue>{reviews.length}</StatValue>
            <StatLabel>Wszystkich recenzji</StatLabel>
          </StatItem>
          <StatItem>
            <StatValue>{averageRating}</StatValue>
            <StatLabel>Średnia ocena</StatLabel>
          </StatItem>
          <StatItem>
            <StatValue>{reviews.filter(r => r.rating >= 4).length}</StatValue>
            <StatLabel>Pozytywnych</StatLabel>
          </StatItem>
          <StatItem>
            <StatValue>{reviews.filter(r => r.rating <= 2).length}</StatValue>
            <StatLabel>Negatywnych</StatLabel>
          </StatItem>
        </StatsCard>

        {reviews.length > 0 ? (
          <ReviewsGrid>
            {reviews.map(review => (
              <ReviewCard key={review._id}>
                <ReviewHeader>
                  <ReviewerAvatar
                    src={review.reviewer.profileImage ? (review.reviewer.profileImage.startsWith('http') ? review.reviewer.profileImage : `http://localhost:5001/uploads/${review.reviewer.profileImage}`) : '/default-avatar.png'}
                    alt={review.reviewer.username}
                    onError={(e) => {
                      e.target.src = '/default-avatar.png';
                    }}
                  />
                  <ReviewerInfo>
                    <ReviewerName>
                      {review.reviewer.firstName} {review.reviewer.lastName}
                    </ReviewerName>
                    <ReviewDate>{formatDate(review.createdAt)}</ReviewDate>
                  </ReviewerInfo>
                </ReviewHeader>

                <StarRating>
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} $filled={star <= review.rating}>
                      ★
                    </Star>
                  ))}
                </StarRating>

                <ReviewComment>{review.comment}</ReviewComment>
              </ReviewCard>
            ))}
          </ReviewsGrid>
        ) : (
          <EmptyState>
            <EmptyTitle>Brak recenzji</EmptyTitle>
            <EmptyText>
              Jeszcze nikt nie zostawił recenzji o Tobie.
              <br />
              Prowadź się dobrze, a wkrótce pojawią się pierwsze opinie!
            </EmptyText>
          </EmptyState>
        )}
      </MainContainer>
    </ReviewsContainer>
  );
};

export default Reviews;