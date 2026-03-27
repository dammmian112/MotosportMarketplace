import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import HeartButton from './HeartButton';

const Card = styled.div`
  position: relative;
  width: 100%;
  height: 450px;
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
    font-family: "Inter", sans-serif;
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
`;

const Image = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
  
  ${Card}:hover & {
    transform: scale(1.05);
  }
`;

const NoImage = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #111111;
  color: #CCCCCC;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const Content = styled.div`
  padding: 12px 12px 60px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`;

const Title = styled.h3`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  font-size: 1.2rem;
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

const Description = styled.p`
  color: #CCCCCC;
  margin-bottom: 6px;
  line-height: 1.5;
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

const ListingCard = ({ listing }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: 'PLN'
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('pl-PL');
  };

  return (
    <Card onClick={() => window.location.href = `/ogloszenie/${listing._id}`}>
      <HeartContainer onClick={(e) => e.stopPropagation()}>
        <HeartButton
          itemType="listing"
          itemId={listing._id}
          size="1.5em"
        />
      </HeartContainer>
      <ImageContainer>
        {listing.images && listing.images.length > 0 ? (
          <Image
            src={listing.images[0].startsWith('http') ? listing.images[0] : `http://localhost:5001/uploads/${listing.images[0]}`}
            alt={listing.title}
            onError={(e) => {
              e.target.src = '/no_image.png';
            }}
          />
        ) : (
          <Image
            src="/no_image.png"
            alt="Brak zdjęcia"
          />
        )}
      </ImageContainer>

      <Content>
        <div>
          <Title>{listing.title}</Title>
          <Description>{listing.description}</Description>
          <Price>{formatPrice(listing.price)}</Price>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Category>{listing.category}</Category>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Location style={{ marginBottom: 0 }}>
              {listing.location}
            </Location>
            <span style={{ fontSize: '0.75rem', color: '#CCCCCC' }}>
              {formatDate(listing.createdAt)}
            </span>
          </div>
        </div>
      </Content>
    </Card>
  );
};

export default ListingCard;
