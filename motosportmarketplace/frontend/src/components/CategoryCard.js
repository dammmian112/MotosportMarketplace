import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const Card = styled(Link)`
  background: #000000;
  border-radius: var(--border-radius);
  padding: 30px;
  text-decoration: none;
  color: inherit;
  box-shadow: 0 2px 10px rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  text-align: center;
  border: 2px solid #FFFFFF;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(255, 255, 255, 0.15);
    border-color: #FFFFFF;
  }
`;

const Icon = styled.img`
  width: 64px;
  height: 64px;
  margin-bottom: 20px;
  object-fit: contain;
`;

const Title = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  color: #FFFFFF;
  margin-bottom: 10px;
`;

const Description = styled.p`
  color: #CCCCCC;
  line-height: 1.5;
`;

const CategoryCard = ({ title, description, icon, path, color }) => {
  return (
    <Card to={path}>
      <Icon src={icon} alt={title} />
      <Title>{title}</Title>
      <Description>{description}</Description>
    </Card>
  );
};

export default CategoryCard;
