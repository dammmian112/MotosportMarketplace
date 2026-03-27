import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import HeartButton from './HeartButton';

const CATEGORY_LABELS = {
  bmw: 'BMW',
  mercedes: 'Mercedes',
  audi: 'Audi',
  volkswagen: 'Volkswagen',
  porsche: 'Porsche',
  general: 'Ogólne',
  other: 'Inne'
};

const FeedContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 0;
  width: 100%;
`;

const GroupHero = styled.div`
  position: relative;
  width: 100%;
  margin-bottom: 40px;
  border-bottom: 3px solid #FF0B55;
  overflow: hidden;
  
  @media (max-width: 768px) {
    margin-bottom: 30px;
  }
`;

const GroupHeroImage = styled.div`
  width: 100%;
  min-height: 60vh;
  max-height: 700px;
  background: #000000;
  position: relative;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    opacity: 0.85;
  }
  
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.8) 100%);
  }
`;

const GroupHeroContent = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 10;
  padding: 60px 80px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  
  @media (max-width: 768px) {
    padding: 30px 20px 40px;
    gap: 15px;
  }
`;

const GroupHeroInfo = styled.div`
  h1 {
    margin: 0;
    font-size: 4rem;
    font-weight: 900;
    font-family: "Montserrat", sans-serif;
    text-transform: uppercase;
    letter-spacing: -0.02em;
    color: #FFFFFF;
    text-shadow: 0 10px 35px rgba(0, 0, 0, 0.6);
    
    @media (max-width: 768px) {
      font-size: 2.5rem;
    }
  }
`;

const HeroBadges = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const HeroBadge = styled.span`
  padding: 10px 18px;
  border: 2px solid #FFFFFF;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 700;
  font-size: 0.9rem;
  font-family: "Inter", sans-serif;
  color: #FFFFFF;
  background: ${props => props.variant === 'accent' ? '#FF0B55' : 'rgba(0, 0, 0, 0.6)'};
`;

const HeroButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 10px;
`;

const HeroButton = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: none;
  padding: 16px 32px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  min-width: 160px;
`;

const EditHeroButton = styled(HeroButton)`
  background: #FF0B55;
  color: #FFFFFF;
  border: 2px solid #FF0B55;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const DeleteHeroButton = styled(HeroButton)`
  background: transparent;
  color: #FFFFFF;
  border: 2px solid #FFFFFF;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
  }
`;

const BackButton = styled.button`
  position: absolute;
  top: 40px;
  left: 40px;
  z-index: 20;
  background: rgba(0, 0, 0, 0.7);
  color: #FFFFFF;
  border: 2px solid #FFFFFF;
  font-family: "Inter", sans-serif;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  
  &:hover {
    background: #FF0B55;
    border-color: #FF0B55;
    transform: translateY(-2px);
  }
  
  @media (max-width: 768px) {
    top: 20px;
    left: 20px;
    padding: 10px 18px;
    font-size: 0.85rem;
  }
`;

const HeroHeartButton = styled.div`
  position: absolute;
  top: 40px;
  right: 40px;
  z-index: 20;
  
  @media (max-width: 768px) {
    top: 20px;
    right: 20px;
  }
`;

const CreatorInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  color: #CCCCCC;
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  margin-top: 10px;
  
  .material-icons {
    color: #FF0B55;
    font-size: 1.2rem;
  }
`;

const ContentWrapper = styled.div`
  padding: 40px;
  max-width: 1200px;
  margin: 0 auto;
  
  @media (max-width: 768px) {
    padding: 20px 15px;
  }
`;

const PostCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  margin-bottom: 40px;
  overflow: hidden;
  
  &:hover {
    border-color: #FF0B55;
  }
  
  @media (max-width: 768px) {
    margin-bottom: 30px;
  }
`;

const PostHeader = styled.div`
  display: flex;
  align-items: center;
  padding: 30px;
  gap: 20px;
  border-bottom: 2px solid #333333;
  
  @media (max-width: 768px) {
    padding: 20px;
    gap: 15px;
  }
`;

const AuthorAvatar = styled.img`
  width: 60px;
  height: 60px;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.2s ease;
  border: 2px solid #FFFFFF;
  
  &:hover {
    transform: scale(1.05);
    border-color: #FF0B55;
  }
  
  @media (max-width: 768px) {
    width: 50px;
    height: 50px;
  }
`;

const AuthorInfo = styled.div`
  flex: 1;
  cursor: pointer;
  
  h3 {
    margin: 0;
    font-size: 1.3rem;
    color: #FFFFFF;
    font-weight: 700;
    font-family: "Inter", sans-serif;
    transition: color 0.2s ease;
    
    &:hover {
      color: #FF0B55;
    }
  }
  p {
    margin: 0;
    font-size: 1rem;
    color: #CCCCCC;
    font-family: "Inter", sans-serif;
  }
  
  @media (max-width: 768px) {
    h3 {
      font-size: 1.1rem;
    }
    p {
      font-size: 0.9rem;
    }
  }
`;

const PostContent = styled.div`
  padding: 30px;
  
  @media (max-width: 768px) {
    padding: 20px;
  }
`;

const PostText = styled.div`
  margin: 0 0 30px;
  line-height: 1.6;
  color: #FFFFFF;
  font-size: 1.1rem;
  font-family: "Inter", sans-serif;
  
  @media (max-width: 768px) {
    margin: 0 0 20px;
    font-size: 1rem;
  }
  
  * {
    color: #FFFFFF !important;
  }
  
  p {
    margin: 0 0 15px 0;
    color: #FFFFFF !important;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  ul, ol {
    margin: 15px 0;
    padding-left: 30px;
    color: #FFFFFF !important;
  }
  
  li {
    margin: 8px 0;
    color: #FFFFFF !important;
  }
  
  strong {
    font-weight: 700;
    color: #FFFFFF !important;
  }
  
  em {
    font-style: italic;
    color: #FFFFFF !important;
  }
  
  u {
    text-decoration: underline;
    color: #FFFFFF !important;
  }
  
  div {
    color: #FFFFFF !important;
  }
  
  span {
    color: #FFFFFF !important;
  }
`;

const PostMedia = styled.div`
  margin-bottom: 30px;
  position: relative;
  
  img, video {
    width: 100%;
    max-height: 500px;
    object-fit: cover;
    border: 2px solid #FFFFFF;
  }
`;

const ImageSlider = styled.div`
  position: relative;
  width: 100%;
  overflow: hidden;
  background: #000000;
  border: 2px solid #FFFFFF;
`;

const ImageContainer = styled.div.withConfig({
  shouldForwardProp: (prop) => !['currentIndex', 'imageCount'].includes(prop),
})`
  display: flex;
  transition: transform 0.3s ease;
  transform: translateX(${props => props.currentIndex * -100}%);
  width: 100%;
`;

const SliderImage = styled.img.withConfig({
  shouldForwardProp: (prop) => !['imageCount'].includes(prop),
})`
  width: ${props => 100 / (props.imageCount || 1)}%;
  height: auto;
  max-height: 600px;
  object-fit: contain;
  border: 2px solid #FFFFFF;
  cursor: pointer;
  display: block;
  flex-shrink: 0;
`;

const SliderArrow = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: #FFFFFF;
  border: 2px solid #FFFFFF;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 10;
  
  &:hover {
    background: #FF0B55;
    border-color: #FF0B55;
  }
  
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const SliderArrowLeft = styled(SliderArrow)`
  left: 10px;
`;

const SliderArrowRight = styled(SliderArrow)`
  right: 10px;
`;

const ImageCounter = styled.div`
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.8);
  color: #FFFFFF;
  padding: 6px 12px;
  font-size: 0.8rem;
  font-family: "Inter", sans-serif;
  font-weight: 600;
  z-index: 10;
  border: 1px solid #FFFFFF;
`;

const CommentsSection = styled.div`
  padding: 30px;
  border-top: 2px solid #333333;
  max-height: 500px;
  overflow-y: auto;
  background: #111111;
  
  /* Stylowanie paska przewijania dla Webkit (Chrome, Safari, Edge) */
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
  }
  
  &::-webkit-scrollbar-thumb {
    background: #FF0B55;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #FFFFFF;
  }
  
  /* Stylowanie paska przewijania dla Firefox */
  scrollbar-width: thin;
  scrollbar-color: #FF0B55 rgba(255, 255, 255, 0.1);
`;

const Comment = styled.div`
  background: #000000;
  padding: 20px;
  border: 2px solid #333333;
  margin-bottom: 20px;
  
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
  object-fit: cover;
  border: 2px solid #FFFFFF;
`;

const CommentAuthorInfo = styled.div`
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const CommentAuthor = styled.span`
  font-weight: 700;
  color: #FF0B55;
  font-family: "Inter", sans-serif;
`;

const CommentDate = styled.small`
  color: #CCCCCC;
  font-family: "Inter", sans-serif;
`;

const CommentContent = styled.div`
  color: #FFFFFF;
  margin: 0 0 15px 0;
  line-height: 1.5;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  max-height: 4.5em !important;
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
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    color: #FFFFFF;
  }
`;

const AddComment = styled.div`
  display: flex;
  gap: 15px;
  margin-top: 20px;
`;

const CommentInput = styled.input`
  flex: 1;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const CommentButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  border: none;
  padding: 15px 25px;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 40px;
  color: #CCCCCC;
  font-family: "Inter", sans-serif;
`;

const ErrorContainer = styled.div`
  text-align: center;
  padding: 60px 40px;
  background: #000000;
  border: 2px solid #FF0B55;
  border-radius: 0px;
  margin: 40px auto;
  max-width: 500px;
`;

const ErrorIcon = styled.img`
  width: 80px;
  height: 80px;
  margin-bottom: 20px;
`;

const ErrorTitle = styled.h3`
  color: #FF0B55;
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  font-size: 2rem;
  margin-bottom: 15px;
  text-transform: uppercase;
  letter-spacing: 2px;
`;

const ErrorMessage = styled.p`
  color: #CCCCCC;
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  margin-bottom: 30px;
  line-height: 1.6;
`;

const RetryButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  border: 2px solid #FF0B55;
  padding: 15px 30px;
  border-radius: 0px;
  font-family: "Inter", sans-serif;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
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
  font-size: 1.8rem;
  margin: 0 0 20px 0;
  text-align: center;
`;

const ModalMessage = styled.p`
  color: #FFFFFF;
  font-size: 1rem;
  margin: 0 0 30px 0;
  line-height: 1.5;
  text-align: center;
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

const ModalPrimaryButton = styled(ModalButton)`
  background: #FF0B55;
  color: #FFFFFF;
  
  &:hover:not(:disabled) {
    background: #FFFFFF;
    color: #FF0B55;
    border-color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const DeleteConfirmButton = styled(ModalButton)`
  background: #FF0B55;
  color: #FFFFFF;
  border: 3px solid #FF0B55;
  
  &:hover:not(:disabled) {
    background: #FFFFFF;
    color: #FF0B55;
    border-color: #FF0B55;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #666666;
    color: #CCCCCC;
    cursor: not-allowed;
    opacity: 0.6;
    transform: none;
  }
`;

const Select = styled.select`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  padding: 18px 25px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  font-size: 1rem;
  background: rgba(0, 0, 0, 0.3);
  color: #FFFFFF;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  border-radius: 0;
  appearance: none;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
    background: rgba(0, 0, 0, 0.5);
    box-shadow: 0 0 20px rgba(255, 11, 85, 0.2);
  }
  
  option {
    background: rgba(0, 0, 0, 0.9);
    color: #FFFFFF;
    padding: 10px;
  }
`;

const FileInput = styled.input`
  font-family: "Source Code Pro", monospace;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  padding: 15px;
  width: 100%;
  box-sizing: border-box;
  
  &::file-selector-button {
    background: #FF0B55;
    color: #FFFFFF;
    padding: 8px 16px;
    border: none;
    cursor: pointer;
    margin-right: 10px;
    transition: background 0.3s ease;
    font-family: "Source Code Pro", monospace;
    font-optical-sizing: auto;
    font-weight: 400;
    font-style: normal;
  }
  
  &::file-selector-button:hover {
    background: #FFFFFF;
    color: #FF0B55;
  }
`;

const ModalForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const ModalField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ModalLabel = styled.label`
  font-family: "Inter", sans-serif;
  font-weight: 600;
  color: #FFFFFF;
  font-size: 1rem;
`;

const ModalInput = styled.input`
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
`;

const GroupActionButtons = styled.div`
  display: flex;
  gap: 20px;
  margin-top: 30px;
  flex-wrap: wrap;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 15px;
  }
`;

const GroupActionButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  padding: 15px 30px;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #FF0B55;
  color: #FFFFFF;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
  }
  
  &.secondary {
    background: transparent;
    border: 2px solid #FFFFFF;
    color: #FFFFFF;
    
    &:hover {
      background: #FFFFFF;
      color: #000000;
    }
  }
  
  &.delete {
    background: transparent;
    border: 2px solid #FF0B55;
    color: #FF0B55;
    
    &:hover {
      background: #FF0B55;
      color: #FFFFFF;
    }
  }
`;

const EnlargedImageModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  cursor: pointer;
`;

const EnlargedImageContainer = styled.div`
  position: relative;
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const EnlargedImage = styled.img`
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border: 3px solid #FFFFFF;
  cursor: default;
`;

const EnlargedImageNav = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid #FFFFFF;
  color: #FFFFFF;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.5rem;
  font-weight: bold;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: translateY(-50%) scale(1.1);
  }
  
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const EnlargedImageNavLeft = styled(EnlargedImageNav)`
  left: 20px;
`;

const EnlargedImageNavRight = styled(EnlargedImageNav)`
  right: 20px;
`;

const EnlargedImageCounter = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  color: #FFFFFF;
  font-size: 1rem;
  font-weight: 600;
  background: rgba(0, 0, 0, 0.7);
  padding: 10px 20px;
  border: 2px solid #FFFFFF;
`;

const EnlargedImageClose = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid #FFFFFF;
  color: #FFFFFF;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.2rem;
  font-weight: bold;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: scale(1.1);
  }
`;

const CreatePostSection = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  margin-bottom: 40px;
  padding: 40px;
  
  &:hover {
    border-color: #FF0B55;
  }
`;

const CreatePostHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 25px;
`;

const CreatePostAvatar = styled.img`
  width: 50px;
  height: 50px;
  object-fit: cover;
  border: 2px solid #FFFFFF;
`;

const CreatePostInput = styled.textarea`
  width: 100%;
  min-height: 120px;
  padding: 20px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1.1rem;
  font-family: "Inter", sans-serif;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const EditorContainer = styled.div`
  border: 2px solid #FFFFFF;
  background: #000000;
  transition: all 0.3s ease;
  
  &:focus-within {
    border-color: #FF0B55;
    box-shadow: 0 0 0 2px rgba(255, 11, 85, 0.2);
  }
`;

const Toolbar = styled.div`
  display: flex;
  gap: 5px;
  padding: 10px;
  border-bottom: 2px solid #FFFFFF;
  background: #111111;
  flex-wrap: wrap;
`;

const ToolbarButton = styled.button`
  background: transparent;
  border: 1px solid #FFFFFF;
  color: #FFFFFF;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 35px;
  
  &:hover {
    background: #FF0B55;
    border-color: #FF0B55;
  }
  
  &.active {
    background: #FF0B55;
    border-color: #FF0B55;
  }
`;

const EditorContent = styled.div`
  min-height: 120px;
  padding: 15px;
  font-family: "Inter", sans-serif;
  font-size: 1.1rem;
  color: #FFFFFF !important;
  background: #000000;
  overflow-y: auto;
  max-height: 400px;
  caret-color: #FFFFFF !important;
  -webkit-text-fill-color: #FFFFFF !important;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &[contenteditable="true"] {
    caret-color: #FFFFFF !important;
  }
  
  &[contenteditable="true"]:empty:before {
    content: attr(placeholder);
    color: #CCCCCC;
    pointer-events: none;
  }
  
  * {
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
    -webkit-text-fill-color: #FFFFFF !important;
  }
  
  p {
    margin: 0 0 10px 0;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  ul, ol {
    margin: 10px 0;
    padding-left: 30px;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  li {
    margin: 5px 0;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  strong {
    font-weight: 700;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  em {
    font-style: italic;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  u {
    text-decoration: underline;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  div {
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  span {
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  /* Wymuszenie widocznego kursora dla wszystkich elementów */
  &[contenteditable="true"] * {
    caret-color: #FFFFFF !important;
  }
`;

const CreatePostActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 25px;
  gap: 15px;
`;

const MediaInput = styled.input`
  display: none;
`;

const MediaButton = styled.label`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 15px 20px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 700;
  font-family: "Inter", sans-serif;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 10px;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const PostButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 15px 30px;
  border: none;
  font-size: 1rem;
  font-weight: 700;
  font-family: "Inter", sans-serif;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #666666;
    cursor: not-allowed;
    transform: none;
  }
`;

const MediaPreview = styled.div`
  display: flex;
  gap: 15px;
  margin-top: 20px;
  flex-wrap: wrap;
`;

const MediaPreviewItem = styled.div`
  position: relative;
  width: 80px;
  height: 80px;
  overflow: hidden;
  background: #111111;
  border: 2px solid #FFFFFF;
`;

const MediaPreviewImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const RemoveMediaButton = styled.button`
  position: absolute;
  top: 5px;
  right: 5px;
  background: rgba(255, 0, 0, 0.8);
  color: white;
  border: none;
  width: 20px;
  height: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  
  &:hover {
    background: rgba(255, 0, 0, 1);
  }
`;

const LikeButton = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
  padding: 10px 15px;
  transition: all 0.2s ease;
  width: fit-content;
  
  &:hover {
    background: rgba(255, 11, 85, 0.1);
  }
  
  &:has(input:disabled) {
    cursor: not-allowed;
    opacity: 0.7;
  }
`;

const LikeCheckbox = styled.input`
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
`;

const LikeIcon = styled.svg`
  position: relative;
  top: 0;
  left: 0;
  height: 24px;
  width: 24px;
  transition: all 0.3s;
  fill: #666666;
  
  ${LikeButton}:hover & {
    transform: scale(1.1) rotate(-10deg);
  }
  
  ${LikeCheckbox}:checked ~ & {
    fill: #FF0B55;
  }
`;

const LikeCount = styled.span`
  font-weight: 700;
  font-size: 1rem;
  color: #CCCCCC;
  font-family: "Inter", sans-serif;
  
  ${LikeCheckbox}:checked ~ & {
    color: #FF0B55;
  }
`;

const PostActions = styled.div`
  display: flex;
  gap: 15px;
  padding: 0 30px 20px;
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  color: #CCCCCC;
  cursor: pointer;
  font-size: 1rem;
  padding: 8px 12px;
  transition: all 0.2s ease;
  font-family: "Inter", sans-serif;
  font-weight: 600;
  
  &:hover {
    background: rgba(255, 11, 85, 0.1);
    color: #FF0B55;
  }
`;

const EditButton = styled(ActionButton)`
  color: #FF0B55;
`;

const DeleteButton = styled(ActionButton)`
  color: #F44336;
  
  &:hover {
    background: rgba(244, 67, 54, 0.1);
    color: #F44336;
  }
`;

const EditPostSection = styled.div`
  background: #111111;
  border: 2px solid #333333;
  margin: 20px 30px;
  padding: 25px;
`;

const EditPostHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const EditPostTitle = styled.h4`
  margin: 0;
  color: #FFFFFF;
  font-size: 1.1rem;
  font-family: "Inter", sans-serif;
  font-weight: 700;
`;

const EditPostInput = styled.textarea`
  width: 100%;
  min-height: 100px;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  resize: vertical;
  margin-bottom: 20px;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
`;

const EditPostActions = styled.div`
  display: flex;
  gap: 15px;
  align-items: center;
`;

const EditMediaInput = styled.input`
  display: none;
`;

const EditMediaButton = styled.label`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 10px 15px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 700;
  font-family: "Inter", sans-serif;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const SaveEditButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 10px 20px;
  border: none;
  font-size: 1rem;
  font-weight: 700;
  font-family: "Inter", sans-serif;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #666666;
    cursor: not-allowed;
    transform: none;
  }
`;

const CancelEditButton = styled.button`
  background: transparent;
  color: #FFFFFF;
  padding: 10px 20px;
  border: 2px solid #FFFFFF;
  font-size: 1rem;
  font-weight: 700;
  font-family: "Inter", sans-serif;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
  }
`;

const PostMenuButton = styled.button`
  background: none;
  border: none;
  color: #CCCCCC;
  cursor: pointer;
  padding: 10px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: rgba(255, 11, 85, 0.1);
    color: #FF0B55;
  }
`;

const PostMenuDropdown = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  background: #000000;
  border: 2px solid #FFFFFF;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  min-width: 120px;
  overflow: hidden;
`;

const PostMenuItem = styled.button`
  width: 100%;
  background: none;
  border: none;
  padding: 15px 20px;
  text-align: left;
  cursor: pointer;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  font-weight: 600;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(255, 11, 85, 0.1);
  }
  
  &.edit {
    color: #FF0B55;
  }
  
  &.delete {
    color: #F44336;
    
    &:hover {
      background: rgba(244, 67, 54, 0.1);
    }
  }
`;

const PostHeaderContainer = styled.div`
  position: relative;
`;

const GroupFeed = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAllComments, setShowAllComments] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [showReplies, setShowReplies] = useState({});
  const [imageSliders, setImageSliders] = useState({});
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [mediaPreviews, setMediaPreviews] = useState([]);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [isLiking, setIsLiking] = useState(new Set());
  const [editingPost, setEditingPost] = useState(null);
  const [editPostContent, setEditPostContent] = useState('');
  const [editSelectedMedia, setEditSelectedMedia] = useState([]);
  const [editMediaPreviews, setEditMediaPreviews] = useState([]);
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [openMenuPostId, setOpenMenuPostId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [enlargedImage, setEnlargedImage] = useState(null);
  const [enlargedImageIndex, setEnlargedImageIndex] = useState(0);
  const [showGroupEditModal, setShowGroupEditModal] = useState(false);
  const [showGroupDeleteModal, setShowGroupDeleteModal] = useState(false);
  const [groupEditData, setGroupEditData] = useState({
    name: '',
    category: 'general',
    image: null
  });
  const [isUpdatingGroup, setIsUpdatingGroup] = useState(false);
  const [isDeletingGroup, setIsDeletingGroup] = useState(false);
  const heroRef = useRef(null);
  const postEditorRef = useRef(null);
  const editPostEditorRef = useRef(null);

  const handlePostContentChange = () => {
    if (postEditorRef.current) {
      const htmlContent = postEditorRef.current.innerHTML;
      setNewPostContent(htmlContent);
    }
  };

  const formatPostText = (command, value = null) => {
    document.execCommand(command, false, value);
    if (postEditorRef.current) {
      postEditorRef.current.focus();
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      handlePostContentChange();
    }
  };

  const insertPostList = (ordered = false) => {
    formatPostText(ordered ? 'insertOrderedList' : 'insertUnorderedList');
  };

  const handleEditPostContentChange = () => {
    if (editPostEditorRef.current) {
      const htmlContent = editPostEditorRef.current.innerHTML;
      setEditPostContent(htmlContent);
    }
  };

  const formatEditPostText = (command, value = null) => {
    document.execCommand(command, false, value);
    if (editPostEditorRef.current) {
      editPostEditorRef.current.focus();
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      handleEditPostContentChange();
    }
  };

  const insertEditPostList = (ordered = false) => {
    formatEditPostText(ordered ? 'insertOrderedList' : 'insertUnorderedList');
  };

  const getCategoryLabel = (category) => CATEGORY_LABELS[category] || 'Inne';

  const openGroupEditModal = () => {
    if (!group) return;
    setGroupEditData({
      name: group.name || '',
      category: group.category || 'general',
      image: null
    });
    setShowGroupEditModal(true);
  };

  const closeGroupEditModal = () => {
    setShowGroupEditModal(false);
    setGroupEditData({
      name: '',
      category: 'general',
      image: null
    });
  };

  const handleGroupEditChange = (e) => {
    const { name, value } = e.target;
    setGroupEditData(prev => ({ ...prev, [name]: value }));
  };

  const handleGroupImageChange = (e) => {
    const file = e.target.files[0];
    setGroupEditData(prev => ({ ...prev, image: file || null }));
  };

  const handleGroupUpdate = async (event) => {
    event.preventDefault();
    if (!group) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setModalMessage('Brak tokenu autoryzacyjnego. Zaloguj się ponownie.');
      setShowModal(true);
      return;
    }

    setIsUpdatingGroup(true);

    try {
      const formData = new FormData();
      formData.append('name', groupEditData.name);
      formData.append('category', groupEditData.category);

      if (groupEditData.image) {
        formData.append('image', groupEditData.image);
      }

      const response = await fetch(`/api/user/groups/${group._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setGroup(prev => ({
          ...prev,
          ...data.group,
          creator: prev?.creator || data.group?.creator,
          memberCount: data.group?.members ? data.group.members.length : (prev?.memberCount ?? prev?.members?.length ?? 0)
        }));
        setModalMessage('Grupa została zaktualizowana!');
        setShowModal(true);
        closeGroupEditModal();
      } else {
        setModalMessage(data.message || 'Błąd podczas aktualizacji grupy');
        setShowModal(true);
      }
    } catch (error) {
      setModalMessage('Wystąpił błąd podczas aktualizacji grupy');
      setShowModal(true);
    } finally {
      setIsUpdatingGroup(false);
    }
  };

  const closeGroupDeleteModal = () => {
    if (isDeletingGroup) return;
    setShowGroupDeleteModal(false);
  };

  const handleGroupDelete = async () => {
    if (!group) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setModalMessage('Brak tokenu autoryzacyjnego. Zaloguj się ponownie.');
      setShowModal(true);
      return;
    }

    setIsDeletingGroup(true);

    try {
      const response = await fetch(`/api/user/groups/${group._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        navigate('/groups');
      } else {
        setModalMessage(data.message || 'Błąd podczas usuwania grupy');
        setShowModal(true);
      }
    } catch (error) {
      setModalMessage('Wystąpił błąd podczas usuwania grupy');
      setShowModal(true);
    } finally {
      setIsDeletingGroup(false);
      setShowGroupDeleteModal(false);
    }
  };

  useEffect(() => {
    fetchGroupAndPosts();
    // Przewiń do góry strony natychmiast po wejściu do grupy
    window.scrollTo(0, 0);
  }, [groupId]);

  useEffect(() => {
    // Przewiń do sekcji hero po załadowaniu grupy
    if (group && heroRef.current) {
      setTimeout(() => {
        heroRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [group]);

  const fetchGroupAndPosts = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');
      if (!token) {
        setError('Brak tokenu autoryzacyjnego. Zaloguj się ponownie.');
        return;
      }

      // Pobierz dane grupy
      const groupResponse = await fetch(`/api/user/groups/${groupId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!groupResponse.ok) {
        if (groupResponse.status === 401) {
          setError('Sesja wygasła. Zaloguj się ponownie.');
          return;
        }
        throw new Error(`Błąd pobierania grupy: ${groupResponse.status}`);
      }

      const groupData = await groupResponse.json();

      if (groupData.success) {
        setGroup(groupData.group);
      } else {
        setError(groupData.message || 'Błąd pobierania grupy');
        return;
      }

      // Pobierz posty
      const postsResponse = await fetch(`/api/posts/group/${groupId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!postsResponse.ok) {
        if (postsResponse.status === 401) {
          setError('Sesja wygasła. Zaloguj się ponownie.');
          return;
        }
        throw new Error(`Błąd pobierania postów: ${postsResponse.status}`);
      }

      const postsData = await postsResponse.json();

      if (postsData.success) {
        setPosts(postsData.posts);
        // Inicjalizuj likedPosts na podstawie danych z API
        const likedPostIds = new Set();
        postsData.posts.forEach(post => {
          if (post.likes && post.likes.some(like => like.user._id.toString() === user._id.toString())) {
            likedPostIds.add(post._id);
          }
        });
        setLikedPosts(likedPostIds);
      } else {
        console.error('Błąd pobierania postów:', postsData.message);
      }
    } catch (error) {
      console.error('Błąd pobierania danych:', error);
      setError('Wystąpił błąd podczas ładowania danych. Spróbuj odświeżyć stronę.');
    } finally {
      setLoading(false);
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

  const handleAuthorClick = (authorId) => {
    navigate(`/user/${authorId}`);
  };

  const handleComment = async (postId, content, parentCommentId = null) => {
    try {
      const response = await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ content, parentCommentId })
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 403) {
          setModalMessage(errorData.message || 'Musisz być członkiem grupy, aby komentować');
          setShowModal(true);
          return;
        }
        throw new Error(errorData.message || `Błąd ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setPosts(posts.map(post => {
          if (post._id === postId) {
            post.comments.push(data.comment);
          }
          return post;
        }));

        // Reset reply state
        setReplyingTo(null);

        // Automatyczne przewijanie do najnowszego komentarza
        setTimeout(() => {
          const commentsSection = document.querySelector(`[data-post-id="${postId}"] .comments-section`);
          if (commentsSection) {
            commentsSection.scrollTop = commentsSection.scrollHeight;
          }
        }, 100);
      } else {
        throw new Error(data.message || 'Błąd dodawania komentarza');
      }
    } catch (error) {
      console.error('Błąd dodawania komentarza:', error);
      setModalMessage('Wystąpił błąd podczas dodawania komentarza');
      setShowModal(true);
    }
  };

  const toggleShowAllComments = (postId) => {
    setShowAllComments(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const handleLikePost = async (postId) => {
    // Sprawdź czy już nie lajkujemy tego postu
    if (isLiking.has(postId)) {
      return;
    }

    try {
      // Dodaj postId do isLiking aby zablokować wielokrotne kliknięcia
      setIsLiking(prev => new Set([...prev, postId]));

      const response = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 403) {
          setModalMessage(errorData.message || 'Musisz być członkiem grupy, aby dawać like');
          setShowModal(true);
          return;
        }
        throw new Error(`Błąd ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        // Aktualizuj post w stanie z poprawnymi danymi z API
        setPosts(prevPosts =>
          prevPosts.map(post =>
            post._id === postId
              ? { ...post, likes: data.likes || [] }
              : post
          )
        );

        // Aktualizuj likedPosts na podstawie odpowiedzi z API
        setLikedPosts(prev => {
          const newSet = new Set(prev);
          if (data.liked) {
            newSet.add(postId);
          } else {
            newSet.delete(postId);
          }
          return newSet;
        });
      }
    } catch (error) {
      console.error('Błąd lajkowania postu:', error);
      setModalMessage('Wystąpił błąd podczas lajkowania postu');
      setShowModal(true);
    } finally {
      // Usuń postId z isLiking po zakończeniu
      setIsLiking(prev => {
        const newSet = new Set(prev);
        newSet.delete(postId);
        return newSet;
      });
    }
  };

  const getVisibleComments = (comments, postId) => {
    const showAll = showAllComments[postId];
    // Filtruj tylko komentarze główne (bez parentComment)
    const mainComments = comments.filter(comment => !comment.parentComment);
    return showAll ? mainComments : mainComments.slice(0, 3);
  };

  const handleReplyClick = (postId, commentId, userName) => {
    setReplyingTo({ postId, commentId, userName });

    // Automatyczne przewijanie do formularza odpowiedzi
    setTimeout(() => {
      const replyForm = document.querySelector(`[data-post-id="${postId}"] .reply-form`);
      if (replyForm) {
        replyForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const hasMoreComments = (comments, postId) => {
    const mainComments = comments.filter(comment => !comment.parentComment);
    return mainComments.length > 3 && !showAllComments[postId];
  };

  const getRepliesForComment = (commentId, comments) => {
    return comments.filter(comment => comment.parentComment === commentId);
  };

  const handleImageSliderNext = (postId) => {

    setImageSliders(prev => {
      const currentIndex = prev[postId] || 0;
      const post = posts.find(p => p._id === postId);
      const maxIndex = post ? post.images.length - 1 : 0;

      return {
        ...prev,
        [postId]: currentIndex < maxIndex ? currentIndex + 1 : currentIndex
      };
    });
  };

  const handleImageSliderPrev = (postId) => {

    setImageSliders(prev => {
      const currentIndex = prev[postId] || 0;

      return {
        ...prev,
        [postId]: currentIndex > 0 ? currentIndex - 1 : currentIndex
      };
    });
  };

  const handleEnlargeImage = (images, currentIndex) => {

    setEnlargedImageIndex(currentIndex);

  };

  const handleEnlargedImageNext = () => {
    if (enlargedImage && enlargedImageIndex < enlargedImage.length - 1) {
      setEnlargedImageIndex(enlargedImageIndex + 1);
    }
  };

  const handleEnlargedImagePrev = () => {
    if (enlargedImage && enlargedImageIndex > 0) {
      setEnlargedImageIndex(enlargedImageIndex - 1);
    }
  };

  const handleCloseEnlargedImage = () => {
    setEnlargedImage(null);
    setEnlargedImageIndex(0);
  };

  const toggleShowReplies = (commentId) => {
    setShowReplies(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const getVisibleReplies = (commentId, comments) => {
    const replies = getRepliesForComment(commentId, comments);
    const showAll = showReplies[commentId];
    // Jeśli nie ma odpowiedzi, zwróć pustą tablicę
    if (replies.length === 0) return [];
    // Jeśli pokazuj wszystkie lub jest mniej niż 3 odpowiedzi, pokazuj wszystkie
    return showAll ? replies : (replies.length > 2 ? replies.slice(0, 2) : replies);
  };

  const hasMoreReplies = (commentId, comments) => {
    const replies = getRepliesForComment(commentId, comments);
    return replies.length > 2 && !showReplies[commentId];
  };

  const shouldShowReplies = (commentId, comments) => {
    const replies = getRepliesForComment(commentId, comments);
    return replies.length > 0;
  };

  const handleMediaChange = (e) => {
    const files = Array.from(e.target.files);

    if (selectedMedia.length + files.length > 7) {
      alert('Możesz dodać maksymalnie 7 plików.');
      return;
    }

    setSelectedMedia(prev => [...prev, ...files]);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setMediaPreviews(prev => [...prev, {
          id: Date.now() + Math.random(),
          src: e.target.result,
          file: file
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeMedia = (id) => {
    setMediaPreviews(prev => {
      const updatedPreviews = prev.filter(item => item.id !== id);
      const mediaToRemove = prev.find(item => item.id === id);
      if (mediaToRemove) {
        setSelectedMedia(currentMedia => {
          const mediaIndex = currentMedia.findIndex(media => media === mediaToRemove.file);
          if (mediaIndex !== -1) {
            return currentMedia.filter((_, index) => index !== mediaIndex);
          }
          return currentMedia;
        });
      }
      return updatedPreviews;
    });
  };

  const handleCreatePost = async () => {
    // Pobierz aktualną zawartość z edytora
    const htmlContent = postEditorRef.current ? postEditorRef.current.innerHTML : newPostContent;
    const textContent = postEditorRef.current ? postEditorRef.current.innerText || postEditorRef.current.textContent : newPostContent;

    if (!textContent.trim() && selectedMedia.length === 0) {
      setModalMessage('Dodaj treść lub media do postu.');
      setShowModal(true);
      return;
    }

    setIsCreatingPost(true);

    try {
      const formData = new FormData();
      formData.append('content', htmlContent);

      selectedMedia.forEach(media => {
        formData.append('media', media);
      });

      const response = await fetch(`/api/posts/group/${groupId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 403) {
          setModalMessage(errorData.message || 'Musisz być członkiem grupy, aby dodawać posty');
          setShowModal(true);
          return;
        }
        throw new Error(errorData.message || `Błąd ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setPosts([data.post, ...posts]);
        setNewPostContent('');
        if (postEditorRef.current) {
          postEditorRef.current.innerHTML = '';
        }
        setSelectedMedia([]);
        setMediaPreviews([]);
        setModalMessage('Post został dodany pomyślnie!');
        setShowModal(true);
      } else {
        throw new Error(data.message || 'Błąd tworzenia postu');
      }
    } catch (error) {
      console.error('Błąd tworzenia postu:', error);
      setModalMessage('Wystąpił błąd podczas tworzenia postu');
      setShowModal(true);
    } finally {
      setIsCreatingPost(false);
    }
  };

  const handleEditPost = (post) => {
    setEditingPost(post);
    setEditPostContent(post.content || '');
    setEditSelectedMedia([]);
    setEditMediaPreviews([]);
    // Ustaw zawartość edytora po otwarciu edycji
    setTimeout(() => {
      if (editPostEditorRef.current && post.content) {
        editPostEditorRef.current.innerHTML = post.content;
      }
    }, 100);
  };

  const handleCancelEdit = () => {
    setEditingPost(null);
    setEditPostContent('');
    setEditSelectedMedia([]);
    setEditMediaPreviews([]);
  };

  const handleRemoveExistingImage = (postId, imageIndex) => {
    setPosts(posts.map(post => {
      if (post._id === postId) {
        const newImages = [...post.images];
        newImages.splice(imageIndex, 1);
        return { ...post, images: newImages };
      }
      return post;
    }));
  };

  const handleEditMediaChange = (e) => {
    const files = Array.from(e.target.files);

    if (editSelectedMedia.length + files.length > 7) {
      alert('Możesz dodać maksymalnie 7 plików.');
      return;
    }

    setEditSelectedMedia(prev => [...prev, ...files]);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setEditMediaPreviews(prev => [...prev, {
          id: Date.now() + Math.random(),
          src: e.target.result,
          file: file
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeEditMedia = (id) => {
    setEditMediaPreviews(prev => {
      const updatedPreviews = prev.filter(item => item.id !== id);
      const mediaToRemove = prev.find(item => item.id === id);
      if (mediaToRemove) {
        setEditSelectedMedia(currentMedia => {
          const mediaIndex = currentMedia.findIndex(media => media === mediaToRemove.file);
          if (mediaIndex !== -1) {
            return currentMedia.filter((_, index) => index !== mediaIndex);
          }
          return currentMedia;
        });
      }
      return updatedPreviews;
    });
  };

  const handleSaveEdit = async () => {
    // Pobierz aktualną zawartość z edytora edycji
    const htmlContent = editPostEditorRef.current ? editPostEditorRef.current.innerHTML : editPostContent;
    const textContent = editPostEditorRef.current ? editPostEditorRef.current.innerText || editPostEditorRef.current.textContent : editPostContent;

    if (!textContent.trim() && editSelectedMedia.length === 0 && editingPost.images.length === 0) {
      alert('Dodaj treść lub media do postu.');
      return;
    }

    setIsEditingPost(true);

    try {
      const formData = new FormData();
      formData.append('content', htmlContent);

      editSelectedMedia.forEach(media => {
        formData.append('media', media);
      });

      const response = await fetch(`/api/posts/${editingPost._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Błąd ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setPosts(posts.map(post =>
          post._id === editingPost._id ? data.post : post
        ));
        handleCancelEdit();
        alert('Post został zaktualizowany pomyślnie!');
      } else {
        throw new Error(data.message || 'Błąd aktualizacji postu');
      }
    } catch (error) {
      console.error('Błąd aktualizacji postu:', error);
      alert(`Błąd aktualizacji postu: ${error.message}`);
    } finally {
      setIsEditingPost(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Czy na pewno chcesz usunąć ten post?')) {
      return;
    }

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Błąd ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setPosts(posts.filter(post => post._id !== postId));
        alert('Post został usunięty pomyślnie!');
      } else {
        throw new Error(data.message || 'Błąd usuwania postu');
      }
    } catch (error) {
      console.error('Błąd usuwania postu:', error);
      alert(`Błąd usuwania postu: ${error.message}`);
    }
  };

  const togglePostMenu = (postId) => {
    setOpenMenuPostId(openMenuPostId === postId ? null : postId);
  };

  const handleMenuAction = (action, post) => {
    setOpenMenuPostId(null);
    if (action === 'edit') {
      handleEditPost(post);
    } else if (action === 'delete') {
      handleDeletePost(post._id);
    }
  };

  // Zamykanie menu po kliknięciu poza nim
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openMenuPostId && !event.target.closest('.post-menu-container')) {
        setOpenMenuPostId(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [openMenuPostId]);

  const memberCount = group?.memberCount ?? group?.members?.length ?? 0;
  const isGroupOwner = Boolean(user && group?.creator && group.creator._id === user._id);
  const creatorName = group?.creator ? `${group.creator.firstName} ${group.creator.lastName}` : 'Nieznany';

  if (loading) {
    return <LoadingSpinner>Ładowanie...</LoadingSpinner>;
  }

  if (error) {
    return (
      <FeedContainer>
        <ErrorContainer>
          <ErrorIcon src="http://localhost:3000/warning_icon.png" alt="Warning" />
          <ErrorTitle>Błąd</ErrorTitle>
          <ErrorMessage>{error}</ErrorMessage>
          <RetryButton onClick={() => fetchGroupAndPosts()}>
            Spróbuj ponownie
          </RetryButton>
        </ErrorContainer>
      </FeedContainer>
    );
  }

  if (!group) {
    return <LoadingSpinner>Grupa nie została znaleziona</LoadingSpinner>;
  }

  return (
    <>
      <FeedContainer>
        <GroupHero ref={heroRef}>
          <BackButton onClick={() => navigate('/groups')}>
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 1 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" />
            </svg>
            Powrót
          </BackButton>

          <HeroHeartButton>
            <HeartButton
              itemType="group"
              itemId={group._id}
              size="2em"
            />
          </HeroHeartButton>

          <GroupHeroImage>
            {group.image ? (
              <img
                src={group.image.startsWith('http') ? group.image : `http://localhost:5001/uploads/${group.image}`}
                alt={group.name}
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
          </GroupHeroImage>

          <GroupHeroContent>
            <GroupHeroInfo>
              <h1>{group.name}</h1>
              <CreatorInfo>
                <span className="material-icons">person</span>
                Założyciel: {creatorName}
              </CreatorInfo>
            </GroupHeroInfo>

            <HeroBadges>
              <HeroBadge variant="accent">{getCategoryLabel(group.category)}</HeroBadge>
              <HeroBadge>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="material-icons" style={{ fontSize: '1rem' }}>people</span>
                  {memberCount} {memberCount === 1 ? 'członek' : 'członków'}
                </span>
              </HeroBadge>
            </HeroBadges>

            {isGroupOwner && (
              <HeroButtons>
                <EditHeroButton onClick={openGroupEditModal}>
                  Edytuj grupę
                </EditHeroButton>
                <DeleteHeroButton onClick={() => setShowGroupDeleteModal(true)}>
                  Usuń grupę
                </DeleteHeroButton>
              </HeroButtons>
            )}
          </GroupHeroContent>
        </GroupHero>

        <ContentWrapper>
          <CreatePostSection>
            <CreatePostHeader>
              <CreatePostAvatar
                src={user.profileImage ? (user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5001/uploads/${user.profileImage}`) : '/no_image.png'}
                alt={user.firstName}
                onError={(e) => {
                  e.target.src = '/no_image.png';
                }}
              />
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--color-text)' }}>
                  {user.firstName} {user.lastName}
                </h3>
              </div>
            </CreatePostHeader>

            <EditorContainer>
              <Toolbar>
                <ToolbarButton
                  type="button"
                  onClick={() => formatPostText('bold')}
                  title="Pogrubienie"
                >
                  <strong>B</strong>
                </ToolbarButton>
                <ToolbarButton
                  type="button"
                  onClick={() => formatPostText('italic')}
                  title="Kursywa"
                >
                  <em>I</em>
                </ToolbarButton>
                <ToolbarButton
                  type="button"
                  onClick={() => formatPostText('underline')}
                  title="Podkreślenie"
                >
                  <u>U</u>
                </ToolbarButton>
                <div style={{ width: '1px', background: '#FFFFFF', margin: '0 5px' }} />
                <ToolbarButton
                  type="button"
                  onClick={() => insertPostList(false)}
                  title="Lista punktowana"
                >
                  •
                </ToolbarButton>
                <ToolbarButton
                  type="button"
                  onClick={() => insertPostList(true)}
                  title="Lista numerowana"
                >
                  1.
                </ToolbarButton>
                <div style={{ width: '1px', background: '#FFFFFF', margin: '0 5px' }} />
                <ToolbarButton
                  type="button"
                  onClick={() => formatPostText('justifyLeft')}
                  title="Wyrównaj do lewej"
                >
                  ⬅
                </ToolbarButton>
                <ToolbarButton
                  type="button"
                  onClick={() => formatPostText('justifyCenter')}
                  title="Wyśrodkuj"
                >
                  ⬌
                </ToolbarButton>
                <ToolbarButton
                  type="button"
                  onClick={() => formatPostText('justifyRight')}
                  title="Wyrównaj do prawej"
                >
                  ➡
                </ToolbarButton>
              </Toolbar>
              <EditorContent
                ref={postEditorRef}
                contentEditable
                onInput={handlePostContentChange}
                onBlur={handlePostContentChange}
                onFocus={(e) => {
                  const selection = window.getSelection();
                  if (selection.rangeCount === 0) {
                    const range = document.createRange();
                    range.selectNodeContents(e.target);
                    range.collapse(false);
                    selection.addRange(range);
                  }
                }}
                onClick={(e) => {
                  if (postEditorRef.current) {
                    postEditorRef.current.focus();
                  }
                }}
                placeholder="Co chcesz napisać do grupy?"
              />
            </EditorContainer>

            {mediaPreviews.length > 0 && (
              <MediaPreview>
                {mediaPreviews.map((item) => (
                  <MediaPreviewItem key={item.id}>
                    <MediaPreviewImage src={item.src} alt="Podgląd" />
                    <RemoveMediaButton onClick={() => removeMedia(item.id)}>×</RemoveMediaButton>
                  </MediaPreviewItem>
                ))}
              </MediaPreview>
            )}

            <CreatePostActions>
              <div style={{ display: 'flex', gap: '10px' }}>
                <MediaInput
                  type="file"
                  id="media-input"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleMediaChange}
                />
                <MediaButton htmlFor="media-input">
                  Dodaj media
                </MediaButton>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-light)', alignSelf: 'center' }}>
                  {selectedMedia.length}/7
                </span>
              </div>

              <PostButton
                onClick={handleCreatePost}
                disabled={isCreatingPost || ((!postEditorRef.current?.innerText?.trim() && !postEditorRef.current?.textContent?.trim()) && selectedMedia.length === 0)}
              >
                {isCreatingPost ? 'Dodawanie...' : 'Opublikuj'}
              </PostButton>
            </CreatePostActions>
          </CreatePostSection>

          {posts.map(post => (
            <PostCard key={post._id} data-post-id={post._id}>
              <PostHeaderContainer>
                <PostHeader>
                  <AuthorAvatar
                    src={post.author.profileImage ? (post.author.profileImage.startsWith('http') ? post.author.profileImage : `http://localhost:5001/uploads/${post.author.profileImage}`) : '/no_image.png'}
                    alt={post.author.firstName}
                    onError={(e) => {
                      e.target.src = '/no_image.png';
                    }}
                    onClick={() => handleAuthorClick(post.author._id)}
                  />
                  <AuthorInfo onClick={() => handleAuthorClick(post.author._id)}>
                    <h3>{post.author.firstName} {post.author.lastName}</h3>
                    <p>{formatDate(post.createdAt)}</p>
                  </AuthorInfo>

                  {/* Menu z trzema kropkami dla właściciela postu */}
                  {user._id === post.author._id && (
                    <div className="post-menu-container" style={{ position: 'relative' }}>
                      <PostMenuButton onClick={(e) => {
                        e.stopPropagation();
                        togglePostMenu(post._id);
                      }}>
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                          <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
                        </svg>
                      </PostMenuButton>

                      {openMenuPostId === post._id && (
                        <PostMenuDropdown>
                          <PostMenuItem
                            className="edit"
                            onClick={() => handleMenuAction('edit', post)}
                          >
                            Edytuj
                          </PostMenuItem>
                          <PostMenuItem
                            className="delete"
                            onClick={() => handleMenuAction('delete', post)}
                          >
                            Usuń
                          </PostMenuItem>
                        </PostMenuDropdown>
                      )}
                    </div>
                  )}
                </PostHeader>
              </PostHeaderContainer>

              <PostContent>
                <PostText dangerouslySetInnerHTML={{ __html: post.content }} />

                {post.images && post.images.length > 0 && (
                  <PostMedia>
                    <ImageSlider>
                      <ImageContainer
                        currentIndex={imageSliders[post._id] || 0}
                        imageCount={post.images.length}
                      >
                        {post.images.map((image, index) => (
                          <SliderImage
                            key={index}
                            src={image.startsWith('http') ? image : `http://localhost:5001/uploads/${image}`}
                            alt="Post media"
                            imageCount={post.images.length}
                            onClick={() => handleEnlargeImage(post.images, index)}
                            onError={(e) => {
                              e.target.src = '/no_image.png';
                            }}
                          />
                        ))}
                      </ImageContainer>

                      {post.images.length > 1 && (
                        <>
                          <SliderArrowLeft
                            onClick={() => handleImageSliderPrev(post._id)}
                            disabled={(imageSliders[post._id] || 0) === 0}
                          >
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                              <path fillRule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" />
                            </svg>
                          </SliderArrowLeft>

                          <SliderArrowRight
                            onClick={() => handleImageSliderNext(post._id)}
                            disabled={(imageSliders[post._id] || 0) === post.images.length - 1}
                          >
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                              <path fillRule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z" />
                            </svg>
                          </SliderArrowRight>

                          <ImageCounter>
                            {(imageSliders[post._id] || 0) + 1} / {post.images.length}
                          </ImageCounter>
                        </>
                      )}
                    </ImageSlider>
                  </PostMedia>
                )}
              </PostContent>

              {/* Przycisk Like */}
              <div style={{ padding: '0 15px 15px' }}>
                <LikeButton htmlFor={`like-${post._id}`}>
                  <LikeCheckbox
                    type="checkbox"
                    id={`like-${post._id}`}
                    checked={likedPosts.has(post._id)}
                    onChange={() => handleLikePost(post._id)}
                    disabled={isLiking.has(post._id)}
                  />
                  <LikeIcon viewBox="0 0 32 32" style={{ opacity: isLiking.has(post._id) ? 0.5 : 1 }}>
                    <path d="M29.845,17.099l-2.489,8.725C26.989,27.105,25.804,28,24.473,28H11c-0.553,0-1-0.448-1-1V13  c0-0.215,0.069-0.425,0.198-0.597l5.392-7.24C16.188,4.414,17.05,4,17.974,4C19.643,4,21,5.357,21,7.026V12h5.002  c1.265,0,2.427,0.579,3.188,1.589C29.954,14.601,30.192,15.88,29.845,17.099z" id="XMLID_254_"></path>
                    <path d="M7,12H3c-0.553,0-1,0.448-1,1v14c0,0.552,0.447,1,1,1h4c0.553,0,1-0.448,1-1V13C8,12.448,7.553,12,7,12z   M5,25.5c-0.828,0-1.5-0.672-1.5-1.5c0-0.828,0.672-1.5,1.5-1.5c0.828,0,1.5,0.672,1.5,1.5C6.5,24.828,5.828,25.5,5,25.5z" id="XMLID_256_"></path>
                  </LikeIcon>
                  <LikeCount style={{ opacity: isLiking.has(post._id) ? 0.5 : 1 }}>
                    {post.likes ? post.likes.length : 0}
                  </LikeCount>
                </LikeButton>
              </div>

              {/* Sekcja edycji postu */}
              {editingPost && editingPost._id === post._id && (
                <EditPostSection>
                  <EditPostHeader>
                    <EditPostTitle>Edytuj post</EditPostTitle>
                  </EditPostHeader>

                  <EditorContainer>
                    <Toolbar>
                      <ToolbarButton
                        type="button"
                        onClick={() => formatEditPostText('bold')}
                        title="Pogrubienie"
                      >
                        <strong>B</strong>
                      </ToolbarButton>
                      <ToolbarButton
                        type="button"
                        onClick={() => formatEditPostText('italic')}
                        title="Kursywa"
                      >
                        <em>I</em>
                      </ToolbarButton>
                      <ToolbarButton
                        type="button"
                        onClick={() => formatEditPostText('underline')}
                        title="Podkreślenie"
                      >
                        <u>U</u>
                      </ToolbarButton>
                      <div style={{ width: '1px', background: '#FFFFFF', margin: '0 5px' }} />
                      <ToolbarButton
                        type="button"
                        onClick={() => insertEditPostList(false)}
                        title="Lista punktowana"
                      >
                        •
                      </ToolbarButton>
                      <ToolbarButton
                        type="button"
                        onClick={() => insertEditPostList(true)}
                        title="Lista numerowana"
                      >
                        1.
                      </ToolbarButton>
                      <div style={{ width: '1px', background: '#FFFFFF', margin: '0 5px' }} />
                      <ToolbarButton
                        type="button"
                        onClick={() => formatEditPostText('justifyLeft')}
                        title="Wyrównaj do lewej"
                      >
                        ⬅
                      </ToolbarButton>
                      <ToolbarButton
                        type="button"
                        onClick={() => formatEditPostText('justifyCenter')}
                        title="Wyśrodkuj"
                      >
                        ⬌
                      </ToolbarButton>
                      <ToolbarButton
                        type="button"
                        onClick={() => formatEditPostText('justifyRight')}
                        title="Wyrównaj do prawej"
                      >
                        ➡
                      </ToolbarButton>
                    </Toolbar>
                    <EditorContent
                      ref={editPostEditorRef}
                      contentEditable
                      onInput={handleEditPostContentChange}
                      onBlur={handleEditPostContentChange}
                      onFocus={(e) => {
                        const selection = window.getSelection();
                        if (selection.rangeCount === 0) {
                          const range = document.createRange();
                          range.selectNodeContents(e.target);
                          range.collapse(false);
                          selection.addRange(range);
                        }
                      }}
                      onClick={(e) => {
                        if (editPostEditorRef.current) {
                          editPostEditorRef.current.focus();
                        }
                      }}
                      placeholder="Edytuj treść postu..."
                    />
                  </EditorContainer>

                  {/* Wyświetl istniejące zdjęcia z możliwością usunięcia */}
                  {post.images && post.images.length > 0 && (
                    <div style={{ marginBottom: '15px' }}>
                      <h5 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: 'var(--color-text)' }}>
                        Istniejące zdjęcia:
                      </h5>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {post.images.map((image, index) => (
                          <div key={index} style={{ position: 'relative', width: '80px', height: '80px' }}>
                            <img
                              src={image.startsWith('http') ? image : `http://localhost:5001/uploads/${image}`}
                              alt={`Zdjęcie ${index + 1}`}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                borderRadius: '8px'
                              }}
                            />
                            <button
                              onClick={() => handleRemoveExistingImage(post._id, index)}
                              style={{
                                position: 'absolute',
                                top: '5px',
                                right: '5px',
                                background: 'rgba(255, 0, 0, 0.8)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '50%',
                                width: '20px',
                                height: '20px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '12px'
                              }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dodaj nowe media */}
                  <div style={{ marginBottom: '15px' }}>
                    <EditMediaInput
                      type="file"
                      id={`edit-media-${post._id}`}
                      multiple
                      accept="image/*,video/*"
                      onChange={handleEditMediaChange}
                    />
                    <EditMediaButton htmlFor={`edit-media-${post._id}`}>
                      Dodaj nowe media
                    </EditMediaButton>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-light)', marginLeft: '10px' }}>
                      {editSelectedMedia.length}/7
                    </span>
                  </div>

                  {/* Podgląd nowych mediów */}
                  {editMediaPreviews.length > 0 && (
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
                      {editMediaPreviews.map((item) => (
                        <div key={item.id} style={{ position: 'relative', width: '80px', height: '80px' }}>
                          <img
                            src={item.src}
                            alt="Podgląd"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              borderRadius: '8px'
                            }}
                          />
                          <button
                            onClick={() => removeEditMedia(item.id)}
                            style={{
                              position: 'absolute',
                              top: '5px',
                              right: '5px',
                              background: 'rgba(255, 0, 0, 0.8)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '50%',
                              width: '20px',
                              height: '20px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px'
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <EditPostActions>
                    <SaveEditButton
                      onClick={handleSaveEdit}
                      disabled={isEditingPost}
                    >
                      {isEditingPost ? 'Zapisywanie...' : 'Zapisz'}
                    </SaveEditButton>
                    <CancelEditButton onClick={handleCancelEdit}>
                      Anuluj
                    </CancelEditButton>
                  </EditPostActions>
                </EditPostSection>
              )}

              <CommentsSection className="comments-section">
                {post.comments && post.comments.length > 0 && (
                  <div style={{
                    fontSize: '0.9rem',
                    color: 'var(--color-text-light)',
                    marginBottom: '15px',
                    padding: '5px 0',
                    borderBottom: '1px solid rgba(20, 30, 97, 0.1)'
                  }}>
                    {post.comments.filter(comment => !comment.parentComment).length} komentarzy
                  </div>
                )}

                {getVisibleComments(post.comments || [], post._id).map((comment, index) => (
                  <Comment key={comment._id || index}>
                    <CommentHeader>
                      <CommentAuthorAvatar
                        src={comment.user.profileImage ? (comment.user.profileImage.startsWith('http') ? comment.user.profileImage : `http://localhost:5001/uploads/${comment.user.profileImage}`) : '/no_image.png'}
                        alt={comment.user.firstName}
                        onError={(e) => {
                          e.target.src = '/no_image.png';
                        }}
                        onClick={() => handleAuthorClick(comment.user._id)}
                        style={{ cursor: 'pointer' }}
                      />
                      <CommentAuthorInfo>
                        <CommentAuthor
                          onClick={() => handleAuthorClick(comment.user._id)}
                          style={{ cursor: 'pointer' }}
                        >
                          {comment.user.firstName} {comment.user.lastName}
                        </CommentAuthor>
                        <CommentDate>{formatDate(comment.createdAt)}</CommentDate>
                      </CommentAuthorInfo>
                    </CommentHeader>
                    <CommentContent>{comment.content}</CommentContent>

                    <div style={{ marginTop: '8px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <ReplyButton
                        onClick={() => handleReplyClick(post._id, comment._id, comment.user.firstName)}
                      >
                        Odpowiedz
                      </ReplyButton>
                      {getRepliesForComment(comment._id, post.comments || []).length > 0 && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-light)' }}>
                          {getRepliesForComment(comment._id, post.comments || []).length} odpowiedzi
                        </span>
                      )}
                    </div>

                    {/* Wyświetl odpowiedzi tylko jeśli istnieją */}
                    {shouldShowReplies(comment._id, post.comments || []) && (
                      <div style={{ position: 'relative', marginTop: '10px' }}>
                        {/* Główna różowa linia łącząca */}
                        <div style={{
                          position: 'absolute',
                          left: '0',
                          top: '0',
                          bottom: '0',
                          width: '3px',
                          background: '#FF0B55'
                        }} />

                        {/* Wyświetl odpowiedzi */}
                        {getVisibleReplies(comment._id, post.comments || []).map((reply, replyIndex) => (
                          <div key={reply._id || replyIndex} style={{
                            marginTop: '10px',
                            marginLeft: '20px',
                            padding: '15px',
                            background: '#111111',
                            border: '2px solid #333333',
                            position: 'relative'
                          }}>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '5px' }}>
                              <CommentAuthorAvatar
                                src={reply.user.profileImage ? (reply.user.profileImage.startsWith('http') ? reply.user.profileImage : `http://localhost:5001/uploads/${reply.user.profileImage}`) : '/no_image.png'}
                                alt={reply.user.firstName}
                                onError={(e) => {
                                  e.target.src = '/no_image.png';
                                }}
                                onClick={() => handleAuthorClick(reply.user._id)}
                                style={{ cursor: 'pointer' }}
                              />
                              <CommentAuthorInfo>
                                <CommentAuthor
                                  onClick={() => handleAuthorClick(reply.user._id)}
                                  style={{ cursor: 'pointer' }}
                                >
                                  {reply.user.firstName} {reply.user.lastName}
                                </CommentAuthor>
                                <CommentDate>{formatDate(reply.createdAt)}</CommentDate>
                              </CommentAuthorInfo>
                            </div>
                            <CommentContent>{reply.content}</CommentContent>
                          </div>
                        ))}

                        {/* Przyciski pokaż/ukryj odpowiedzi */}
                        {hasMoreReplies(comment._id, post.comments || []) && (
                          <button
                            onClick={() => toggleShowReplies(comment._id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--color-primary)',
                              fontSize: '0.8rem',
                              cursor: 'pointer',
                              padding: '5px 0',
                              marginLeft: '20px',
                              textAlign: 'left'
                            }}
                          >
                            Zobacz wszystkie odpowiedzi ({getRepliesForComment(comment._id, post.comments || []).length})
                          </button>
                        )}

                        {showReplies[comment._id] && getRepliesForComment(comment._id, post.comments || []).length > 2 && (
                          <button
                            onClick={() => toggleShowReplies(comment._id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--color-primary)',
                              fontSize: '0.8rem',
                              cursor: 'pointer',
                              padding: '5px 0',
                              marginLeft: '20px',
                              textAlign: 'left'
                            }}
                          >
                            Ukryj odpowiedzi
                          </button>
                        )}

                        {/* Dodatkowe odpowiedzi gdy showReplies jest true */}
                        {showReplies[comment._id] && getRepliesForComment(comment._id, post.comments || []).slice(2).map((reply, replyIndex) => (
                          <div key={reply._id || replyIndex} style={{
                            marginTop: '10px',
                            marginLeft: '20px',
                            padding: '15px',
                            background: '#111111',
                            border: '2px solid #333333',
                            position: 'relative'
                          }}>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '5px' }}>
                              <CommentAuthorAvatar
                                src={reply.user.profileImage ? (reply.user.profileImage.startsWith('http') ? reply.user.profileImage : `http://localhost:5001/uploads/${reply.user.profileImage}`) : '/no_image.png'}
                                alt={reply.user.firstName}
                                onError={(e) => {
                                  e.target.src = '/no_image.png';
                                }}
                                onClick={() => handleAuthorClick(reply.user._id)}
                                style={{ cursor: 'pointer' }}
                              />
                              <CommentAuthorInfo>
                                <CommentAuthor
                                  onClick={() => handleAuthorClick(reply.user._id)}
                                  style={{ cursor: 'pointer' }}
                                >
                                  {reply.user.firstName} {reply.user.lastName}
                                </CommentAuthor>
                                <CommentDate>{formatDate(reply.createdAt)}</CommentDate>
                              </CommentAuthorInfo>
                            </div>
                            <CommentContent>{reply.content}</CommentContent>
                          </div>
                        ))}
                      </div>
                    )}
                  </Comment>
                ))}

                {hasMoreComments(post.comments || [], post._id) && (
                  <button
                    onClick={() => toggleShowAllComments(post._id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-primary)',
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                      padding: '10px 0',
                      width: '100%',
                      textAlign: 'left'
                    }}
                  >
                    Zobacz wszystkie komentarze ({post.comments.filter(comment => !comment.parentComment).length})
                  </button>
                )}

                {showAllComments[post._id] && post.comments && post.comments.filter(comment => !comment.parentComment).length > 3 && (
                  <button
                    onClick={() => toggleShowAllComments(post._id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-primary)',
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                      padding: '10px 0',
                      width: '100%',
                      textAlign: 'left'
                    }}
                  >
                    Ukryj komentarze
                  </button>
                )}

                {replyingTo && replyingTo.postId === post._id && (
                  <div className="reply-form" style={{
                    marginTop: '15px',
                    padding: '15px',
                    background: '#111111',
                    border: '2px solid #333333',
                    borderLeft: '3px solid #FF0B55'
                  }}>
                    <div style={{ fontSize: '0.9rem', color: '#CCCCCC', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>
                      Odpowiadasz do: {replyingTo.userName}
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input
                        type="text"
                        placeholder="Napisz odpowiedź..."
                        style={{
                          flex: 1,
                          padding: '12px 15px',
                          border: '2px solid #FFFFFF',
                          background: '#000000',
                          color: '#FFFFFF',
                          fontSize: '1rem',
                          fontFamily: 'Inter, sans-serif'
                        }}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && e.target.value.trim()) {
                            handleComment(post._id, e.target.value.trim(), replyingTo.commentId);
                            e.target.value = '';
                          }
                        }}
                      />
                      <button
                        onClick={(e) => {
                          const input = e.target.previousSibling;
                          if (input.value.trim()) {
                            handleComment(post._id, input.value.trim(), replyingTo.commentId);
                            input.value = '';
                          }
                        }}
                        style={{
                          background: '#FF0B55',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '12px 20px',
                          fontSize: '1rem',
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          letterSpacing: '1px',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        Wyślij
                      </button>
                      <button
                        onClick={() => setReplyingTo(null)}
                        style={{
                          background: 'transparent',
                          color: '#FFFFFF',
                          border: '2px solid #FFFFFF',
                          padding: '12px 20px',
                          fontSize: '1rem',
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          letterSpacing: '1px',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        Anuluj
                      </button>
                    </div>
                  </div>
                )}

                <AddComment>
                  <CommentInput
                    type="text"
                    placeholder="Dodaj komentarz..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && e.target.value.trim()) {
                        handleComment(post._id, e.target.value.trim());
                        e.target.value = '';
                      }
                    }}
                  />
                  <CommentButton onClick={(e) => {
                    const input = e.target.previousSibling;
                    if (input.value.trim()) {
                      handleComment(post._id, input.value.trim());
                      input.value = '';
                    }
                  }}>
                    Wyślij
                  </CommentButton>
                </AddComment>
              </CommentsSection>
            </PostCard>
          ))}
        </ContentWrapper>
      </FeedContainer>

      {showGroupEditModal && (
        <Modal onClick={closeGroupEditModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Edytuj grupę</ModalTitle>
            <ModalForm onSubmit={handleGroupUpdate}>
              <ModalField>
                <ModalLabel htmlFor="group-name">Nazwa grupy</ModalLabel>
                <ModalInput
                  id="group-name"
                  name="name"
                  type="text"
                  value={groupEditData.name}
                  onChange={handleGroupEditChange}
                  required
                />
              </ModalField>

              <ModalField>
                <ModalLabel htmlFor="group-category">Kategoria</ModalLabel>
                <Select
                  id="group-category"
                  name="category"
                  value={groupEditData.category}
                  onChange={handleGroupEditChange}
                >
                  <option value="general">Ogólne</option>
                  <option value="bmw">BMW</option>
                  <option value="mercedes">Mercedes</option>
                  <option value="audi">Audi</option>
                  <option value="volkswagen">Volkswagen</option>
                  <option value="porsche">Porsche</option>
                  <option value="other">Inne</option>
                </Select>
              </ModalField>

              <ModalField>
                <ModalLabel htmlFor="group-image">Zdjęcie grupy (opcjonalnie)</ModalLabel>
                <FileInput
                  id="group-image"
                  name="image"
                  type="file"
                  accept="image/*"
                  onChange={handleGroupImageChange}
                />
              </ModalField>

              <ModalActions>
                <ModalSecondaryButton type="button" onClick={closeGroupEditModal}>
                  Anuluj
                </ModalSecondaryButton>
                <ModalPrimaryButton type="submit" disabled={isUpdatingGroup}>
                  {isUpdatingGroup ? 'Zapisywanie...' : 'Zapisz zmiany'}
                </ModalPrimaryButton>
              </ModalActions>
            </ModalForm>
          </ModalContent>
        </Modal>
      )}

      {showGroupDeleteModal && (
        <Modal onClick={closeGroupDeleteModal}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Usuń grupę</ModalTitle>
            <p style={{ color: '#CCCCCC', lineHeight: 1.6, marginBottom: '25px' }}>
              Czy na pewno chcesz usunąć grupę "<strong>{group?.name}</strong>"?
              <br />
              Ta akcja jest nieodwracalna i spowoduje usunięcie wszystkich postów oraz materiałów powiązanych z grupą.
            </p>
            <ModalActions>
              <ModalSecondaryButton type="button" onClick={closeGroupDeleteModal}>
                Anuluj
              </ModalSecondaryButton>
              <DeleteConfirmButton type="button" onClick={handleGroupDelete} disabled={isDeletingGroup}>
                {isDeletingGroup ? 'Usuwanie...' : 'Usuń grupę'}
              </DeleteConfirmButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}

      {showModal && (
        <Modal onClick={() => setShowModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Uwaga</ModalTitle>
            <ModalMessage>{modalMessage}</ModalMessage>
            <ModalActions>
              <ModalSecondaryButton onClick={() => setShowModal(false)}>
                OK
              </ModalSecondaryButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}

      {enlargedImage && (
        <EnlargedImageModal onClick={handleCloseEnlargedImage}>
          <EnlargedImageContainer onClick={(e) => e.stopPropagation()}>

            <EnlargedImageClose onClick={handleCloseEnlargedImage}>
              ×
            </EnlargedImageClose>

            <EnlargedImage
              src={enlargedImage[enlargedImageIndex].startsWith('http') ? enlargedImage[enlargedImageIndex] : `http://localhost:5001/uploads/${enlargedImage[enlargedImageIndex]}`}
              alt={`Zdjęcie ${enlargedImageIndex + 1}`}
              onError={(e) => {
                e.target.src = '/no_image.png';
              }}
            />

            {enlargedImage && enlargedImage.length > 1 && (
              <>
                <EnlargedImageNavLeft
                  onClick={handleEnlargedImagePrev}
                  disabled={enlargedImageIndex === 0}
                >
                  ‹
                </EnlargedImageNavLeft>

                <EnlargedImageNavRight
                  onClick={handleEnlargedImageNext}
                  disabled={enlargedImageIndex === enlargedImage.length - 1}
                >
                  ›
                </EnlargedImageNavRight>

                <EnlargedImageCounter>
                  {enlargedImageIndex + 1} / {enlargedImage.length}
                </EnlargedImageCounter>
              </>
            )}
          </EnlargedImageContainer>
        </EnlargedImageModal>
      )}
    </>
  );
};

export default GroupFeed;
