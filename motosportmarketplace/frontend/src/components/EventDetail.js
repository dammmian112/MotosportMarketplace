
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import HeartButton from './HeartButton';

// Dodajemy Google Maps API
const GOOGLE_MAPS_API_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '';

const EventDetailContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 0;
  
  @media (max-width: 768px) {
    padding: 0;
  }
`;

const HeroSection = styled.div`
  position: relative;
  width: 100%;
  height: 70vh;
  min-height: 500px;
  max-height: 800px;
  overflow: hidden;
  
  @media (max-width: 768px) {
    height: 50vh;
    min-height: 400px;
  }
`;

const HeroImage = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.7) 100%);
  }
`;

const HeroContent = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 60px 80px;
  z-index: 10;
  
  @media (max-width: 768px) {
    padding: 40px 20px;
  }
`;

const HeroTitle = styled.h1`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 4rem;
  color: #FFFFFF;
  margin: 0 0 20px 0;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  text-shadow: 2px 2px 10px rgba(0, 0, 0, 0.8);
  
  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const HeroBadges = styled.div`
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 30px;
`;

const BackButton = styled.button`
  position: absolute;
  top: 40px;
  left: 40px;
  font-family: "Inter", sans-serif;
  font-weight: 700;
  background: rgba(0, 0, 0, 0.7);
  color: #FFFFFF;
  padding: 15px 30px;
  border: 2px solid #FFFFFF;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 10px;
  z-index: 20;
  backdrop-filter: blur(10px);
  
  &:hover {
    background: #FF0B55;
    border-color: #FF0B55;
    transform: translateY(-2px);
  }
  
  @media (max-width: 768px) {
    top: 20px;
    left: 20px;
    padding: 12px 20px;
    font-size: 0.9rem;
  }
`;

const HeartButtonContainer = styled.div`
  position: absolute;
  top: 40px;
  right: 40px;
  z-index: 20;
  
  @media (max-width: 768px) {
    top: 20px;
    right: 20px;
  }
`;

const ContentWrapper = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 60px 40px;
  
  @media (max-width: 768px) {
    padding: 40px 20px;
  }
`;

const TwoColumnLayout = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 40px;
  margin-bottom: 60px;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 40px;
`;

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 30px;
`;

const InfoCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px;
  
  @media (max-width: 768px) {
    padding: 30px 20px;
  }
`;

const InfoCardTitle = styled.h3`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 1.5rem;
  color: #FF0B55;
  margin: 0 0 30px 0;
  text-transform: uppercase;
  letter-spacing: -0.01em;
  padding-bottom: 15px;
  border-bottom: 2px solid #FF0B55;
`;

const EventInfo = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  margin-bottom: 60px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 30px;
  }
`;

const MainInfo = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const InfoRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 20px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  
  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  
  &:first-child {
    padding-top: 0;
  }
`;

const InfoLabel = styled.span`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  color: #FF0B55;
  min-width: 140px;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  flex-shrink: 0;
`;

const InfoValue = styled.span`
  font-family: "Inter", sans-serif;
  font-weight: 400;
  color: #FFFFFF;
  font-size: 1rem;
  flex: 1;
  line-height: 1.5;
`;

const FileInput = styled.input`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  padding: 12px 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  width: 100%;
  
  &::file-selector-button {
    background: #FF0B55;
    color: #FFFFFF;
    padding: 8px 16px;
    border: none;
    cursor: pointer;
    transition: all 0.3s ease;
    font-family: "Inter", sans-serif;
    font-optical-sizing: auto;
    font-weight: 700;
    font-style: normal;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-right: 15px;
    
    &:hover {
      background: #FFFFFF;
      color: #FF0B55;
    }
  }
`;

const EventImageContainer = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 500px;
`;

const EventImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
`;

const NoImage = styled.div`
  width: 100%;
  height: 100%;
  background: #111111;
  display: flex;
  align-items: center;
  justify-content: center;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const StatusBadge = styled.span`
  padding: 8px 16px;
  font-size: 0.9rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-style: normal;
  background: ${props => {
    switch (props.status) {
      case 'nadchodzące': return '#FF0B55';
      case 'w trakcie': return '#FF9800';
      case 'zakończone': return '#4CAF50';
      case 'anulowane': return '#F44336';
      default: return '#666666';
    }
  }};
  color: #FFFFFF;
`;

const PriceBadge = styled.span.withConfig({
  shouldForwardProp: (prop) => prop !== 'isPaid',
})`
  padding: 8px 16px;
  font-size: 0.9rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-style: normal;
  background: ${props => props.isPaid ? '#4CAF50' : '#666666'};
  color: #FFFFFF;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 40px;
  flex-wrap: wrap;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 15px;
  }
`;

const Button = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  padding: 20px 40px;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const JoinButton = styled(Button)`
  background: #FF0B55 !important;
  color: #FFFFFF !important;
  
  &:hover:not(:disabled) {
    background: #FFFFFF !important;
    color: #FF0B55 !important;
    transform: translateY(-2px);
  }
`;

const CommentButton = styled(Button)`
  background: #FF0B55 !important;
  color: #FFFFFF !important;
  
  &:hover:not(:disabled) {
    background: #FFFFFF !important;
    color: #FF0B55 !important;
    transform: translateY(-2px);
  }
`;

const CancelButton = styled(Button)`
  background: transparent !important;
  color: #FFFFFF !important;
  border: 2px solid #FFFFFF !important;
  
  &:hover:not(:disabled) {
    background: #FF0B55 !important;
    color: #FFFFFF !important;
    transform: translateY(-2px);
  }
`;

const LeaveButton = styled(Button)`
  background: #FF0B55 !important;
  color: #FFFFFF !important;
  
  &:hover:not(:disabled) {
    background: #FFFFFF !important;
    color: #FF0B55 !important;
    transform: translateY(-2px);
  }
`;

const UpdateButton = styled(Button)`
  background: #FF0B55 !important;
  color: #FFFFFF !important;
  
  &:hover:not(:disabled) {
    background: #FFFFFF !important;
    color: #FF0B55 !important;
    transform: translateY(-2px);
  }
`;

const GalleryButton = styled(Button)`
  background: #FF0B55 !important;
  color: #FFFFFF !important;
  
  &:hover:not(:disabled) {
    background: #FFFFFF !important;
    color: #FF0B55 !important;
    transform: translateY(-2px);
  }
`;

const Section = styled.div`
  margin-bottom: 40px;
`;

const SectionTitle = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  color: #FFFFFF;
  margin-bottom: 30px;
  font-size: 2rem;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  padding-bottom: 15px;
  border-bottom: 3px solid #FF0B55;
`;

const DescriptionSection = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 50px;
  margin-bottom: 0;
  
  @media (max-width: 768px) {
    padding: 30px 20px;
  }
`;

const DescriptionTitle = styled.h3`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  color: #FF0B55;
  margin-bottom: 30px;
  font-size: 2rem;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  padding-bottom: 15px;
  border-bottom: 3px solid #FF0B55;
`;

const DescriptionText = styled.div`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  color: #CCCCCC;
  line-height: 1.6;
  font-size: 1rem;
  
  * {
    color: #CCCCCC !important;
  }
  
  p {
    margin: 0 0 15px 0;
    color: #CCCCCC !important;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  ul, ol {
    margin: 15px 0;
    padding-left: 30px;
    color: #CCCCCC !important;
  }
  
  li {
    margin: 8px 0;
    color: #CCCCCC !important;
  }
  
  strong {
    font-weight: 700;
    color: #FFFFFF !important;
  }
  
  em {
    font-style: italic;
    color: #CCCCCC !important;
  }
  
  u {
    text-decoration: underline;
    color: #CCCCCC !important;
  }
  
  div {
    color: #CCCCCC !important;
  }
  
  span {
    color: #CCCCCC !important;
  }
`;

const CommentsSection = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px;
  max-height: 500px;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #111111;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #FF0B55;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #FFFFFF;
  }
`;

const CommentCard = styled.div`
  background: #111111;
  border: 2px solid #333333;
  padding: 20px;
  margin-bottom: 20px;
  transition: border-color 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
  }
`;

const CommentHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
`;

const CommentAuthorAvatar = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 0;
  object-fit: cover;
  border: 2px solid #FF0B55;
`;

const CommentAuthorInfo = styled.div`
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const CommentAuthor = styled(Link)`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  color: #FF0B55;
  font-size: 1rem;
  text-decoration: none;
  cursor: pointer;
`;

const CommentDate = styled.small`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  color: #CCCCCC;
  font-size: 0.9rem;
`;

const CommentContent = styled.p`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  color: #FFFFFF;
  margin: 0 0 15px 0;
  line-height: 1.6;
  font-size: 1rem;
  max-height: 4.8em !important;
  overflow: hidden !important;
  display: -webkit-box !important;
  -webkit-line-clamp: 3 !important;
  -webkit-box-orient: vertical !important;
  word-wrap: break-word;
  overflow-wrap: break-word;
`;

const ReplyButton = styled.button`
  background: none;
  border: none;
  color: #FF0B55;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 0;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 600;
  font-style: normal;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    color: #FFFFFF;
  }
`;

const ReplyForm = styled.div`
  margin-top: 15px;
  padding-left: 30px;
  border-left: 3px solid #FF0B55;
`;

const ReplyInput = styled.textarea`
  width: 100%;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  resize: vertical;
  min-height: 80px;
  margin-bottom: 15px;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const ReplyActions = styled.div`
  display: flex;
  gap: 15px;
`;

const CommentForm = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px;
  margin-bottom: 40px;
`;

const CommentTextArea = styled.textarea`
  width: 100%;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  resize: vertical;
  min-height: 120px;
  margin-bottom: 20px;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const CommentFormActions = styled.div`
  display: flex;
  gap: 15px;
  justify-content: flex-end;
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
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
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModalTitle = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 900;
  font-style: normal;
  color: #FFFFFF;
  margin-bottom: 30px;
  font-size: 2rem;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  text-align: center;
`;

const FormGroup = styled.div`
  margin-bottom: 25px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 600;
  font-style: normal;
  color: #FFFFFF;
  font-size: 1rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  resize: vertical;
  min-height: 120px;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  appearance: none !important;
  -webkit-appearance: none !important;
  -moz-appearance: none !important;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FFFFFF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e") !important;
  background-repeat: no-repeat !important;
  background-position: right 15px center !important;
  background-size: 16px !important;
  padding-right: 45px !important;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  option {
    background: #000000 !important;
    color: #FFFFFF !important;
    padding: 8px !important;
  }
`;

const ModalActions = styled.div`
  display: flex;
  gap: 20px;
  justify-content: space-between;
  margin-top: 30px;
`;

const ModalButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  padding: 20px 40px;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  flex: 1;
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ModalPrimaryButton = styled(ModalButton)`
  background: #FF0B55;
  color: #FFFFFF;
  
  &:hover:not(:disabled) {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
  }
`;

const ModalSecondaryButton = styled(ModalButton)`
  background: transparent;
  color: #FFFFFF;
  border: 3px solid #FFFFFF;
  
  &:hover:not(:disabled) {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 255, 255, 0.2);
  }
`;

const ModalDangerButton = styled(ModalButton)`
  background: transparent;
  color: #FFFFFF;
  border: 3px solid #FFFFFF;
  
  &:hover:not(:disabled) {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 255, 255, 0.2);
  }
`;

const GalleryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 15px;
  margin-top: 10px;
`;

const GalleryItem = styled.div`
  position: relative;
  width: 120px;
  height: 120px;
  border: 2px solid #FFFFFF;
  overflow: hidden;
`;

const GalleryImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.3s ease;
  
  &:hover {
    transform: scale(1.05);
  }
`;

const DeleteButton = styled.button`
  position: absolute;
  top: 5px;
  right: 5px;
  width: 25px;
  height: 25px;
  background: #DC2626;
  color: #FFFFFF;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #DC2626;
    transform: scale(1.1);
  }
`;

const NavButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  ${props => props.left ? 'left: 20px;' : 'right: 20px;'}
  width: 50px;
  height: 50px;
  background: rgba(0, 0, 0, 0.7);
  color: #FFFFFF;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 24px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 10;
  
  &:hover {
    background: rgba(255, 11, 85, 0.8);
    transform: translateY(-50%) scale(1.1);
  }
`;

const ImageCounter = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: #FFFFFF;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: bold;
`;

const MapContainer = styled.div`
  width: 100%;
  height: 400px;
  border: 3px solid #FFFFFF;
  overflow: hidden;
  margin-top: 20px;
`;

const MapIframe = styled.iframe`
  width: 100%;
  height: 100%;
  border: none;
`;

const MapPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  background: #111111;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #CCCCCC;
  font-size: 1.1rem;
  text-align: center;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const ImageModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  cursor: pointer;
`;

const EnlargedImage = styled.img`
  max-width: 90%;
  max-height: 90%;
  object-fit: contain;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
`;

const LocationSearchContainer = styled.div`
  position: relative;
  width: 100%;
`;

const LocationSuggestions = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #000000;
  border: 3px solid #FFFFFF;
  border-top: none;
  max-height: 200px;
  overflow-y: auto;
  z-index: 1000;
`;

const SuggestionItem = styled.div`
  padding: 12px 15px;
  cursor: pointer;
  border-bottom: 1px solid #333333;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: #FF0B55;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const SuggestionName = styled.div`
  font-weight: 600;
  color: #FFFFFF;
  margin-bottom: 4px;
`;

const SuggestionAddress = styled.div`
  font-size: 0.9rem;
  color: #CCCCCC;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  width: 40px;
  height: 40px;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: white;
  }
`;

const EventDetail = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [showAllComments, setShowAllComments] = useState(false);
  const [showReplies, setShowReplies] = useState({});
  const [selectedImages, setSelectedImages] = useState([]);
  const [editEventData, setEditEventData] = useState({});
  const [enlargedImage, setEnlargedImage] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Stan dla wyszukiwania lokalizacji (jak w tworzeniu wydarzenia)
  const [locationSearch, setLocationSearch] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  // Przewijanie do góry po załadowaniu wydarzenia
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [eventId]);

  // Obsługa kliknięć poza sugestiami lokalizacji
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSuggestions && !event.target.closest('.location-search-container')) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showSuggestions]);

  // Inicjalizacja locationSearch gdy event się załaduje
  useEffect(() => {
    if (event && event.locationName) {
      setLocationSearch(event.locationName);
    }
  }, [event]);

  // Funkcje wyszukiwania lokalizacji (jak w tworzeniu wydarzenia)
  const searchLocation = async (query) => {
    if (query.length < 3) {
      setLocationSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await fetch(
        `https://places.googleapis.com/v1/places:searchText`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
            'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location'
          },
          body: JSON.stringify({
            textQuery: query,
            languageCode: 'pl'
          })
        }
      );

      const data = await response.json();
      setLocationSuggestions(data.places || []);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Błąd wyszukiwania miejsca:', error);
      setLocationSuggestions([]);
    }
  };

  const handleLocationSelect = (place) => {
    const displayName = place.displayName?.text || '';
    const address = place.formattedAddress || '';
    const location = place.location;

    setEditEventData({
      ...editEventData,
      locationName: displayName,
      address: address,
      lat: location?.latitude || '',
      lng: location?.longitude || ''
    });

    setLocationSearch(displayName);
    setShowSuggestions(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === 'file') {
      setEditEventData({
        ...editEventData,
        [name]: files[0]
      });
    } else if (type === 'select-one' && name === 'isPaid') {
      setEditEventData({
        ...editEventData,
        [name]: value === 'true'
      });
    } else {
      setEditEventData({
        ...editEventData,
        [name]: value
      });
    }

    // Obsługa wyszukiwania lokalizacji
    if (name === 'locationName') {
      setLocationSearch(value);
      if (value.length >= 3) {
        searchLocation(value);
      } else {
        setLocationSuggestions([]);
        setShowSuggestions(false);
      }
    }
  };

  const fetchEvent = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Brak tokenu autoryzacji');
        return;
      }

      const response = await fetch(`/api/user/events/${eventId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError('Sesja wygasła. Zaloguj się ponownie.');
        } else {
          setError('Błąd pobierania wydarzenia');
        }
        return;
      }

      const data = await response.json();
      setEvent(data.event);
    } catch (error) {
      console.error('Błąd pobierania wydarzenia:', error);
      setError('Błąd połączenia z serwerem');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinEvent = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/user/events/${eventId}/join`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        fetchEvent();
        alert('Dołączono do wydarzenia!');
      } else {
        const data = await response.json();
        alert(data.message || 'Błąd dołączania do wydarzenia');
      }
    } catch (error) {
      console.error('Błąd dołączania:', error);
      alert('Błąd połączenia z serwerem');
    }
  };

  const handleLeaveEvent = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/user/events/${eventId}/leave`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        fetchEvent();
        alert('Zrezygnowano z udziału w wydarzeniu');
      } else {
        const data = await response.json();
        alert(data.message || 'Błąd rezygnacji');
      }
    } catch (error) {
      console.error('Błąd rezygnacji:', error);
      alert('Błąd połączenia z serwerem');
    }
  };

  const handleAddComment = async (parentCommentId = null) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/user/events/${eventId}/comment`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: commentContent,
          parentCommentId
        })
      });

      if (response.ok) {
        setCommentContent('');
        setReplyingTo(null);
        fetchEvent();
      } else {
        const data = await response.json();
        alert(data.message || 'Błąd dodawania komentarza');
      }
    } catch (error) {
      console.error('Błąd dodawania komentarza:', error);
      alert('Błąd połączenia z serwerem');
    }
  };

  const handleAddImages = async () => {
    try {
      if (selectedImages.length === 0) {
        alert('Wybierz przynajmniej jedno zdjęcie');
        return;
      }

      // Sprawdź limit 10 zdjęć na raz
      if (selectedImages.length > 10) {
        alert('Możesz dodać maksymalnie 10 zdjęć na raz');
        return;
      }

      // Sprawdź limit 30 zdjęć dla wydarzenia
      const currentGalleryCount = event?.gallery?.length || 0;
      if (currentGalleryCount + selectedImages.length > 30) {
        alert(`Możesz dodać maksymalnie ${30 - currentGalleryCount} zdjęć (limit 30 dla wydarzenia)`);
        return;
      }

      const token = localStorage.getItem('token');
      const formData = new FormData();

      selectedImages.forEach(image => {
        formData.append('images', image);
      });

      const response = await fetch(`/api/user/events/${eventId}/gallery`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        setShowGalleryModal(false);
        setSelectedImages([]);
        fetchEvent();
        alert('Zdjęcia zostały dodane do galerii');
      } else {
        const responseText = await response.text();

        try {
          const data = JSON.parse(responseText);
          alert(data.message || 'Błąd dodawania zdjęć');
        } catch (parseError) {
          console.error('Debug - JSON parse error:', parseError);
          alert('Błąd serwera podczas dodawania zdjęć');
        }
      }
    } catch (error) {
      console.error('Błąd dodawania zdjęć:', error);
      alert('Błąd połączenia z serwerem');
    }
  };

  const handleDeleteImage = async (imageName) => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`/api/user/events/${eventId}/gallery/${imageName}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        fetchEvent(); // Odśwież dane wydarzenia
      } else {
        const data = await response.json();
        alert(data.message || 'Błąd usuwania zdjęcia');
      }
    } catch (error) {
      console.error('Błąd usuwania zdjęcia:', error);
      alert('Błąd połączenia z serwerem');
    }
  };

  const handleEditEvent = async () => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();

      Object.keys(editEventData).forEach(key => {
        if (key === 'image' && editEventData[key] instanceof File) {
          formData.append(key, editEventData[key]);
        } else if (key !== 'image') {
          formData.append(key, editEventData[key]);
        }
      });

      const response = await fetch(`/api/user/events/${eventId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        setShowUpdateModal(false);
        setEditEventData({});
        fetchEvent();
        alert('Wydarzenie zostało zaktualizowane');
      } else {
        const data = await response.json();
        alert(data.message || 'Błąd edycji wydarzenia');
      }
    } catch (error) {
      console.error('Błąd edycji wydarzenia:', error);
      alert('Błąd połączenia z serwerem');
    }
  };

  const handleDeleteEvent = async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`/api/user/events/${eventId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        alert('Wydarzenie zostało usunięte!');
        navigate('/events');
      } else {
        alert(data.message || 'Błąd usuwania wydarzenia');
      }
    } catch (error) {
      console.error('Błąd usuwania wydarzenia:', error);
      alert('Błąd serwera');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pl-PL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isParticipant = () => {
    return event?.participants?.some(p => p.user?._id === user?._id) || false;
  };

  const isOrganizer = () => {
    return event?.organizer?._id === user?._id || event?.organizer?._id === user?.id;
  };

  const getVisibleComments = () => {
    const mainComments = event?.comments?.filter(c => !c.parentComment) || [];
    return showAllComments ? mainComments : mainComments.slice(0, 3);
  };

  const getMainCommentsCount = () => {
    return event?.comments?.filter(c => !c.parentComment)?.length || 0;
  };

  const getRepliesForComment = (commentId) => {
    return event?.comments?.filter(c => c.parentComment === commentId) || [];
  };

  const toggleShowReplies = (commentId) => {
    setShowReplies(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  if (loading) {
    return <EventDetailContainer>Ładowanie...</EventDetailContainer>;
  }

  if (error) {
    return (
      <EventDetailContainer>
        <div style={{ textAlign: 'center', color: 'red' }}>
          {error}
          <br />
          <button onClick={fetchEvent}>Spróbuj ponownie</button>
        </div>
      </EventDetailContainer>
    );
  }

  if (!event) {
    return <EventDetailContainer>Wydarzenie nie zostało znalezione</EventDetailContainer>;
  }

  return (
    <EventDetailContainer>
      <HeroSection>
        <BackButton onClick={() => navigate('/events')}>
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path fillRule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" />
          </svg>
          Powrót
        </BackButton>

        <HeartButtonContainer>
          <HeartButton
            itemType="event"
            itemId={event._id}
            size="2em"
          />
        </HeartButtonContainer>

        <HeroImage>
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
        </HeroImage>

        <HeroContent>
          <HeroTitle>{event.title}</HeroTitle>
          <HeroBadges>
            <StatusBadge status={event.status}>{event.status}</StatusBadge>
            <PriceBadge isPaid={event.isPaid}>
              {event.isPaid ? `${event.price} zł` : 'Darmowe'}
            </PriceBadge>
            <span style={{
              padding: '8px 16px',
              background: '#000000',
              border: '2px solid #FFFFFF',
              color: '#FFFFFF',
              fontSize: '0.9rem',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              {event.category === 'meet' ? 'Spotkanie' :
                event.category === 'race' ? 'Wyścig' :
                  event.category === 'show' ? 'Pokaz' : event.category}
            </span>
          </HeroBadges>
        </HeroContent>
      </HeroSection>

      <ContentWrapper>
        <ActionButtons>
          {isAuthenticated && !isParticipant() && (
            <JoinButton onClick={handleJoinEvent}>
              Dołącz do wydarzenia
            </JoinButton>
          )}

          {isAuthenticated && isParticipant() && (
            <LeaveButton onClick={handleLeaveEvent}>
              Zrezygnuj z udziału
            </LeaveButton>
          )}

          {isAuthenticated && isOrganizer() && (
            <>
              <UpdateButton onClick={() => {
                setEditEventData({
                  title: event.title,
                  description: event.description,
                  date: event.date.slice(0, 16),
                  locationName: event.location?.name || '',
                  address: event.location?.address || '',
                  lat: event.location?.coordinates?.lat || '',
                  lng: event.location?.coordinates?.lng || '',
                  category: event.category,
                  maxParticipants: event.maxParticipants || '',
                  isPaid: event.isPaid,
                  price: event.price || ''
                });
                setShowUpdateModal(true);
              }}>
                Edytuj wydarzenie
              </UpdateButton>
              <GalleryButton onClick={() => setShowGalleryModal(true)}>
                Dodaj zdjęcia
              </GalleryButton>
            </>
          )}
        </ActionButtons>

        <TwoColumnLayout>
          <MainContent>
            <DescriptionSection>
              <DescriptionTitle>Opis wydarzenia</DescriptionTitle>
              <DescriptionText dangerouslySetInnerHTML={{ __html: event.description }} />
            </DescriptionSection>

            <Section>
              <SectionTitle>Lokalizacja</SectionTitle>
              <MapContainer>
                {event.location?.coordinates ? (
                  <MapIframe
                    src={`https://maps.google.com/maps?q=${event.location.coordinates.lat},${event.location.coordinates.lng}&z=15&output=embed`}
                    title="Mapa lokalizacji wydarzenia"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <MapPlaceholder>
                    Brak współrzędnych lokalizacji
                  </MapPlaceholder>
                )}
              </MapContainer>
            </Section>

            {(event.gallery?.length || 0) > 0 && (
              <Section>
                <SectionTitle>Galeria zdjęć ({event.gallery?.length || 0}/30)</SectionTitle>
                <GalleryGrid>
                  {event.gallery.map((image, index) => (
                    <GalleryImage
                      key={index}
                      src={image.startsWith('http') ? image : `http://localhost:5001/uploads/${image}`}
                      alt={`Zdjęcie ${index + 1}`}
                      onClick={() => {
                        setEnlargedImage(image.startsWith('http') ? image : `http://localhost:5001/uploads/${image}`);
                        setCurrentImageIndex(index);
                      }}
                      style={{ cursor: 'pointer' }}
                      onError={(e) => {
                        e.target.src = '/no_image.png';
                      }}
                    />
                  ))}
                </GalleryGrid>
              </Section>
            )}

            <Section>
              <SectionTitle>Komentarze ({getMainCommentsCount()})</SectionTitle>

              {isAuthenticated && (
                <CommentForm>
                  <CommentTextArea
                    placeholder="Napisz komentarz..."
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                  />
                  <CommentFormActions>
                    <CommentButton onClick={() => handleAddComment()}>
                      Dodaj komentarz
                    </CommentButton>
                  </CommentFormActions>
                </CommentForm>
              )}

              <CommentsSection>
                {getVisibleComments().map(comment => (
                  <CommentCard key={comment._id}>
                    <CommentHeader>
                      <CommentAuthorAvatar
                        src={comment.user.profileImage ? (comment.user.profileImage.startsWith('http') ? comment.user.profileImage : `http://localhost:5001/uploads/${comment.user.profileImage}`) : '/default-avatar.png'}
                        alt={comment.user.firstName}
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <CommentAuthorInfo>
                        <CommentAuthor to={`/user/${comment.user._id}`}>
                          {comment.user.firstName} {comment.user.lastName}
                        </CommentAuthor>
                        <CommentDate>{formatDate(comment.createdAt)}</CommentDate>
                      </CommentAuthorInfo>
                    </CommentHeader>
                    <CommentContent>{comment.content}</CommentContent>

                    {isAuthenticated && (
                      <ReplyButton onClick={() => setReplyingTo(comment._id)}>
                        Odpowiedz
                      </ReplyButton>
                    )}

                    {replyingTo === comment._id && (
                      <ReplyForm>
                        <ReplyInput
                          placeholder="Napisz odpowiedź..."
                          value={commentContent}
                          onChange={(e) => setCommentContent(e.target.value)}
                        />
                        <ReplyActions>
                          <CommentButton
                            onClick={() => handleAddComment(comment._id)}
                            style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                          >
                            Odpowiedz
                          </CommentButton>
                          <CancelButton
                            onClick={() => setReplyingTo(null)}
                            style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                          >
                            Anuluj
                          </CancelButton>
                        </ReplyActions>
                      </ReplyForm>
                    )}

                    {getRepliesForComment(comment._id).length > 0 && (
                      <div style={{ marginTop: '10px', paddingLeft: '20px', borderLeft: '3px solid #FF0B55' }}>
                        {getRepliesForComment(comment._id).slice(0, 2).map(reply => (
                          <div key={reply._id} style={{ marginBottom: '10px' }}>
                            <CommentHeader>
                              <CommentAuthorAvatar
                                src={reply.user.profileImage ? (reply.user.profileImage.startsWith('http') ? reply.user.profileImage : `http://localhost:5001/uploads/${reply.user.profileImage}`) : '/default-avatar.png'}
                                alt={reply.user.firstName}
                                onError={(e) => {
                                  e.target.src = '/default-avatar.png';
                                }}
                              />
                              <CommentAuthorInfo>
                                <CommentAuthor to={`/user/${reply.user._id}`}>
                                  {reply.user.firstName} {reply.user.lastName}
                                </CommentAuthor>
                                <CommentDate>{formatDate(reply.createdAt)}</CommentDate>
                              </CommentAuthorInfo>
                            </CommentHeader>
                            <CommentContent>{reply.content}</CommentContent>
                          </div>
                        ))}

                        {getRepliesForComment(comment._id).length > 2 && (
                          <ReplyButton onClick={() => toggleShowReplies(comment._id)}>
                            {showReplies[comment._id] ? 'Ukryj odpowiedzi' : `Zobacz wszystkie odpowiedzi (${getRepliesForComment(comment._id).length})`}
                          </ReplyButton>
                        )}

                        {showReplies[comment._id] && getRepliesForComment(comment._id).slice(2).map(reply => (
                          <div key={reply._id} style={{ marginBottom: '10px' }}>
                            <CommentHeader>
                              <CommentAuthorAvatar
                                src={reply.user.profileImage ? (reply.user.profileImage.startsWith('http') ? reply.user.profileImage : `http://localhost:5001/uploads/${reply.user.profileImage}`) : '/default-avatar.png'}
                                alt={reply.user.firstName}
                                onError={(e) => {
                                  e.target.src = '/default-avatar.png';
                                }}
                              />
                              <CommentAuthorInfo>
                                <CommentAuthor to={`/user/${reply.user._id}`}>
                                  {reply.user.firstName} {reply.user.lastName}
                                </CommentAuthor>
                                <CommentDate>{formatDate(reply.createdAt)}</CommentDate>
                              </CommentAuthorInfo>
                            </CommentHeader>
                            <CommentContent>{reply.content}</CommentContent>
                          </div>
                        ))}
                      </div>
                    )}
                  </CommentCard>
                ))}

                {!showAllComments && getMainCommentsCount() > 3 && (
                  <div style={{
                    textAlign: 'center',
                    padding: '20px',
                    background: '#111111',
                    border: '2px solid #333333',
                    color: '#CCCCCC',
                    fontFamily: '"Inter", sans-serif',
                    fontSize: '0.9rem'
                  }}>
                    <span style={{ color: '#FF0B55', fontWeight: '700' }}>
                      +{getMainCommentsCount() - 3} więcej komentarzy
                    </span>
                    <br />
                    <span style={{ fontSize: '0.8rem', marginTop: '5px', display: 'block' }}>
                      Kliknij "Zobacz wszystkie komentarze" poniżej
                    </span>
                  </div>
                )}
              </CommentsSection>

              {getMainCommentsCount() > 3 && (
                <CommentButton
                  onClick={() => setShowAllComments(!showAllComments)}
                  style={{ marginTop: '15px', padding: '12px 24px', fontSize: '0.9rem' }}
                >
                  {showAllComments ? 'Ukryj komentarze' : `Zobacz wszystkie komentarze (${getMainCommentsCount()})`}
                </CommentButton>
              )}
            </Section>
          </MainContent>

          <Sidebar>
            <InfoCard>
              <InfoCardTitle>Szczegóły wydarzenia</InfoCardTitle>
              <InfoRow>
                <InfoLabel>Organizator:</InfoLabel>
                <InfoValue>{event.organizer?.firstName} {event.organizer?.lastName}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Data:</InfoLabel>
                <InfoValue>{formatDate(event.date)}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Lokalizacja:</InfoLabel>
                <InfoValue>{event.location?.name || 'Brak informacji'}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Adres:</InfoLabel>
                <InfoValue>{event.location?.address || 'Brak informacji'}</InfoValue>
              </InfoRow>
              <InfoRow>
                <InfoLabel>Uczestnicy:</InfoLabel>
                <InfoValue>{event.participantCount || event.participants?.length || 0} / {event.maxParticipants || '∞'}</InfoValue>
              </InfoRow>
            </InfoCard>
          </Sidebar>
        </TwoColumnLayout>
      </ContentWrapper>

      {/* Modal dla edycji wydarzenia */}
      {showUpdateModal && (
        <Modal>
          <ModalContent>
            <ModalTitle>Edytuj wydarzenie</ModalTitle>
            <FormGroup>
              <Label>Tytuł wydarzenia</Label>
              <Input
                type="text"
                value={editEventData.title || ''}
                onChange={(e) => setEditEventData({ ...editEventData, title: e.target.value })}
                placeholder="Tytuł wydarzenia"
              />
            </FormGroup>
            <FormGroup>
              <Label>Opis</Label>
              <TextArea
                value={editEventData.description || ''}
                onChange={(e) => setEditEventData({ ...editEventData, description: e.target.value })}
                placeholder="Opis wydarzenia"
              />
            </FormGroup>
            <FormGroup>
              <Label>Data i godzina</Label>
              <Input
                type="datetime-local"
                value={editEventData.date || ''}
                onChange={(e) => setEditEventData({ ...editEventData, date: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label>Nazwa lokalizacji</Label>
              <LocationSearchContainer className="location-search-container">
                <Input
                  id="locationName"
                  name="locationName"
                  type="text"
                  value={locationSearch}
                  onChange={handleInputChange}
                  placeholder="Wpisz nazwę miejsca (np. Tor Poznań, Stadion Narodowy)"
                />
                {showSuggestions && locationSuggestions.length > 0 && (
                  <LocationSuggestions>
                    {locationSuggestions.map((place, index) => (
                      <SuggestionItem
                        key={index}
                        onClick={() => handleLocationSelect(place)}
                      >
                        <SuggestionName>
                          {place.displayName?.text || 'Brak nazwy'}
                        </SuggestionName>
                        <SuggestionAddress>
                          {place.formattedAddress || 'Brak adresu'}
                        </SuggestionAddress>
                      </SuggestionItem>
                    ))}
                  </LocationSuggestions>
                )}
              </LocationSearchContainer>
            </FormGroup>
            <FormGroup>
              <Label>Adres</Label>
              <Input
                type="text"
                value={editEventData.address || ''}
                onChange={(e) => setEditEventData({ ...editEventData, address: e.target.value })}
                placeholder="Adres (wypełniany automatycznie)"
                readOnly
              />
            </FormGroup>
            <FormGroup>
              <Label>Kategoria</Label>
              <Select
                value={editEventData.category || 'meet'}
                onChange={(e) => setEditEventData({ ...editEventData, category: e.target.value })}
              >
                <option value="meet">Spotkanie</option>
                <option value="wyścig">Wyścig</option>
                <option value="wystawa">Wystawa</option>
                <option value="warsztat">Warsztat</option>
                <option value="inne">Inne</option>
              </Select>
            </FormGroup>
            <FormGroup>
              <Label>Czy wydarzenie jest płatne?</Label>
              <Select
                value={editEventData.isPaid || false}
                onChange={(e) => setEditEventData({ ...editEventData, isPaid: e.target.value === 'true' })}
              >
                <option value={false}>Darmowe</option>
                <option value={true}>Płatne</option>
              </Select>
            </FormGroup>
            {editEventData.isPaid && (
              <FormGroup>
                <Label>Cena (zł)</Label>
                <Input
                  type="number"
                  value={editEventData.price || ''}
                  onChange={(e) => setEditEventData({ ...editEventData, price: e.target.value })}
                  min="0"
                  step="0.01"
                />
              </FormGroup>
            )}
            <FormGroup>
              <Label>Limit uczestników (0 = bez limitu)</Label>
              <Input
                type="number"
                value={editEventData.maxParticipants || ''}
                onChange={(e) => setEditEventData({ ...editEventData, maxParticipants: e.target.value })}
                min="0"
              />
            </FormGroup>
            <FormGroup>
              <Label>Zdjęcie wydarzenia (opcjonalne)</Label>
              <FileInput
                type="file"
                accept="image/*"
                onChange={(e) => setEditEventData({ ...editEventData, image: e.target.files[0] })}
              />
            </FormGroup>
            <ModalActions>
              <ModalSecondaryButton
                onClick={() => {
                  setShowUpdateModal(false);
                  setEditEventData({});
                }}
                style={{ padding: '12px 24px', fontSize: '0.9rem' }}
              >
                Anuluj
              </ModalSecondaryButton>
              <ModalDangerButton
                onClick={() => setShowDeleteConfirm(true)}
                style={{ padding: '12px 24px', fontSize: '0.9rem' }}
              >
                Usuń wydarzenie
              </ModalDangerButton>
              <ModalPrimaryButton
                onClick={handleEditEvent}
                style={{ padding: '12px 24px', fontSize: '0.9rem' }}
              >
                Zapisz zmiany
              </ModalPrimaryButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}

      {/* Modal potwierdzenia usunięcia wydarzenia */}
      {showDeleteConfirm && (
        <Modal>
          <ModalContent>
            <ModalTitle>Usuń wydarzenie</ModalTitle>
            <p style={{ marginBottom: '20px', color: '#CCCCCC', fontSize: '1rem' }}>
              Czy na pewno chcesz usunąć wydarzenie "{event?.title}"?
              <br />
              <strong style={{ color: '#FF0B55' }}>Ta akcja jest nieodwracalna!</strong>
            </p>
            <ModalActions>
              <ModalSecondaryButton
                onClick={() => setShowDeleteConfirm(false)}
                style={{ padding: '12px 24px', fontSize: '0.9rem' }}
              >
                Anuluj
              </ModalSecondaryButton>
              <ModalDangerButton
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setShowUpdateModal(false);
                  handleDeleteEvent();
                }}
                style={{ padding: '12px 24px', fontSize: '0.9rem' }}
              >
                Usuń wydarzenie
              </ModalDangerButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}

      {/* Modal dla galerii */}
      {showGalleryModal && (
        <Modal>
          <ModalContent>
            <ModalTitle>Edytuj galerię</ModalTitle>
            <p style={{ marginBottom: '20px', color: '#666' }}>
              Zarządzaj zdjęciami w galerii wydarzenia. Możesz dodawać nowe zdjęcia i usuwać istniejące.
              <br />
              <strong>Limity:</strong> Maksymalnie 10 zdjęć na raz, maksymalnie 30 zdjęć dla wydarzenia.
              <br />
              <strong>Aktualnie:</strong> {event?.gallery?.length || 0}/30 zdjęć
            </p>

            {/* Istniejące zdjęcia w galerii */}
            {event?.gallery && event.gallery.length > 0 && (
              <FormGroup>
                <Label>Istniejące zdjęcia w galerii</Label>
                <GalleryGrid>
                  {event.gallery.map((image, index) => (
                    <GalleryItem key={index}>
                      <GalleryImage src={image.startsWith('http') ? image : `http://localhost:5001/uploads/${image}`}
                        alt={`Zdjęcie ${index + 1}`}
                        onClick={() => {
                          setEnlargedImage(image.startsWith('http') ? image : `http://localhost:5001/uploads/${image}`);
                          setCurrentImageIndex(index);
                        }}
                      />
                      <DeleteButton onClick={() => handleDeleteImage(image)}>
                        ×
                      </DeleteButton>
                    </GalleryItem>
                  ))}
                </GalleryGrid>
              </FormGroup>
            )}

            <FormGroup>
              <Label>Zdjęcia (maksymalnie 10 na raz)</Label>
              <FileInput
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  const files = Array.from(e.target.files);
                  if (files.length > 10) {
                    alert('Możesz wybrać maksymalnie 10 zdjęć na raz');
                    e.target.value = '';
                    return;
                  }
                  setSelectedImages(files);
                }}
              />
            </FormGroup>
            {selectedImages.length > 0 && (
              <div style={{ marginBottom: '20px' }}>
                <p>Wybrane zdjęcia: {selectedImages.length}</p>
                <ul style={{ fontSize: '0.9rem', color: '#666' }}>
                  {selectedImages.map((file, index) => (
                    <li key={index}>{file.name}</li>
                  ))}
                </ul>
              </div>
            )}
            <ModalActions>
              <ModalSecondaryButton onClick={() => {
                setShowGalleryModal(false);
                setSelectedImages([]);
              }}>
                Anuluj
              </ModalSecondaryButton>
              <ModalPrimaryButton onClick={handleAddImages}>
                Dodaj zdjęcia
              </ModalPrimaryButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}

      {/* Modal dla powiększonego zdjęcia */}
      {enlargedImage && (
        <ImageModal onClick={() => setEnlargedImage(null)}>
          <CloseButton onClick={(e) => {
            e.stopPropagation();
            setEnlargedImage(null);
          }}>
            ×
          </CloseButton>

          {/* Nawigacja w lewo */}
          {event?.gallery && event.gallery.length > 1 && currentImageIndex > 0 && (
            <NavButton
              left
              onClick={(e) => {
                e.stopPropagation();
                const newIndex = currentImageIndex - 1;
                setCurrentImageIndex(newIndex);
                setEnlargedImage(event.gallery[newIndex].startsWith('http') ? event.gallery[newIndex] : `http://localhost:5001/uploads/${event.gallery[newIndex]}`);
              }}
            >
              ‹
            </NavButton>
          )}

          {/* Nawigacja w prawo */}
          {event?.gallery && event.gallery.length > 1 && currentImageIndex < event.gallery.length - 1 && (
            <NavButton
              right
              onClick={(e) => {
                e.stopPropagation();
                const newIndex = currentImageIndex + 1;
                setCurrentImageIndex(newIndex);
                setEnlargedImage(event.gallery[newIndex].startsWith('http') ? event.gallery[newIndex] : `http://localhost:5001/uploads/${event.gallery[newIndex]}`);
              }}
            >
              ›
            </NavButton>
          )}

          <EnlargedImage
            src={enlargedImage}
            alt="Powiększone zdjęcie"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Informacja o numerze zdjęcia */}
          {event?.gallery && event.gallery.length > 1 && (
            <ImageCounter>
              {currentImageIndex + 1} / {event.gallery.length}
            </ImageCounter>
          )}
        </ImageModal>
      )}
    </EventDetailContainer>
  );
};

export default EventDetail;