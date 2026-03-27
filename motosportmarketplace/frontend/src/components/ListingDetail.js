import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';
import HeartButton from './HeartButton';
import { useAuth } from '../context/AuthContext';

const DetailContainer = styled.div`
  padding: 40px 0;
  background: #000000;
  min-height: 100vh;
`;

const DetailCard = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  background: #000000;
  border: 3px solid #FFFFFF;
  border-radius: 0;
  overflow: hidden;
`;

const ImageSection = styled.div`
  position: relative;
  height: 400px;
  background: #111111;
  overflow: hidden;
  border-bottom: 3px solid #FF0B55;
`;

const MainImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const NoImage = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #CCCCCC;
  font-size: 4rem;
`;

const ThumbnailGrid = styled.div`
  display: flex;
  gap: 10px;
  padding: 20px;
  background: #111111;
  overflow-x: auto;
  border-bottom: 3px solid #FF0B55;
`;

const Thumbnail = styled.img`
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 0;
  cursor: pointer;
  border: 3px solid transparent;
  transition: all 0.3s ease;
  
  &.active {
    border-color: #FF0B55;
  }
  
  &:hover {
    transform: scale(1.05);
    border-color: #FF0B55;
  }
`;

const ContentSection = styled.div`
  padding: 40px;
  background: #000000;
`;

const Header = styled.div`
  margin-bottom: 30px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`;

const TitleSection = styled.div`
  flex: 1;
`;

const HeartContainer = styled.div`
  margin-left: 20px;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 900;
  color: #FFFFFF;
  margin-bottom: 15px;
  text-transform: uppercase;
  letter-spacing: -0.02em;
`;

const Price = styled.div`
  font-size: 2rem;
  font-weight: 900;
  color: #FF0B55;
  margin-bottom: 20px;
`;

const MetaInfo = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
  padding: 20px;
  background: #111111;
  border: 2px solid #FFFFFF;
`;

const MetaItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const MetaLabel = styled.span`
  font-size: 0.9rem;
  color: #CCCCCC;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const MetaValue = styled.span`
  font-size: 1.1rem;
  color: #FFFFFF;
  font-weight: 600;
`;

const CarDetailsSection = styled.div`
  margin-bottom: 30px;
  padding: 25px;
  background: #0A0A0A;
  border: 2px solid #FFFFFF;
`;

const CarDetailsTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 20px;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const CarDetailsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 20px;
`;

const CarDetailItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 15px;
  background: #050505;
  border: 1px solid #1F1F1F;
`;

const CarDetailLabel = styled.span`
  font-size: 0.85rem;
  color: #888888;
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

const CarDetailValue = styled.span`
  font-size: 1.1rem;
  font-weight: 600;
  color: #FFFFFF;
`;

const Description = styled.div`
  margin-bottom: 30px;
`;

const DescriptionTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 15px;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const DescriptionText = styled.div`
  color: #CCCCCC;
  line-height: 1.8;
  font-size: 1.1rem;
  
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

const UserSection = styled.div`
  background: #111111;
  padding: 25px;
  border-radius: 0;
  margin-bottom: 30px;
  border: 3px solid #FFFFFF;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 20px;
  
  &:hover {
    transform: translateY(-2px);
    border-color: #FF0B55;
    box-shadow: 0 10px 30px rgba(255, 11, 85, 0.2);
  }
`;

const UserAvatar = styled.img`
  width: 70px;
  height: 70px;
  border-radius: 0;
  object-fit: cover;
  border: 3px solid #FF0B55;
`;

const UserInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const UserName = styled.h3`
  font-size: 1.4rem;
  font-weight: 700;
  color: #FFFFFF;
  margin: 0;
`;

const UserUsername = styled.div`
  color: #CCCCCC;
  font-size: 1rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 5px;
  
  &::before {
    content: '@';
    color: #FF0B55;
    font-weight: 600;
  }
`;

const UserActions = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;

const MessageButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 12px 24px;
  border: none;
  border-radius: 0;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
  }
`;

const ViewProfileButton = styled.button`
  background: transparent;
  color: #FFFFFF;
  padding: 12px 24px;
  border: 3px solid #FFFFFF;
  border-radius: 0;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 255, 255, 0.2);
  }
`;

const ContactSection = styled.div`
  background: #111111;
  padding: 20px;
  border-radius: 0;
  margin-top: 20px;
  border: 3px solid #FFFFFF;
`;

const ContactTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 12px;
  text-align: left;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const ContactLabel = styled.div`
  font-size: 0.9rem;
  color: #CCCCCC;
  margin-bottom: 6px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const ContactInfo = styled.div`
  font-size: 1.1rem;
  color: #FF0B55;
  font-weight: 700;
  padding: 12px 16px;
  background: #000000;
  border-radius: 0;
  border: 2px solid #FF0B55;
  display: block;
  text-align: left;
  margin-bottom: 20px;
`;

const BackButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 10px 20px;
  border: none;
  border-radius: 0;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(255, 11, 85, 0.3);
  }
`;

const MessageBox = styled.div`
  background: #111111;
  border: 3px solid #FF0B55;
  border-radius: 0;
  padding: 20px;
  margin-top: 20px;
`;

const MessageTextarea = styled.textarea`
  width: 100%;
  min-height: 100px;
  padding: 12px;
  border: 2px solid #FFFFFF;
  border-radius: 0;
  font-family: inherit;
  font-size: 1rem;
  resize: vertical;
  margin-bottom: 15px;
  background: #000000;
  color: #FFFFFF;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const MessageActions = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
`;

const SendMessageBtn = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 10px 20px;
  border: none;
  border-radius: 0;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
  }
  
  &:disabled {
    background: #333333;
    color: #666666;
    cursor: not-allowed;
  }
`;

const CancelMessageBtn = styled.button`
  background: transparent;
  color: #CCCCCC;
  padding: 10px 20px;
  border: 2px solid #CCCCCC;
  border-radius: 0;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    background: #CCCCCC;
    color: #000000;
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

const ErrorMessage = styled.div`
  text-align: center;
  padding: 60px;
  color: #FF0B55;
  font-size: 1.2rem;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

// Image Modal Components
const ImageModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  cursor: pointer;
`;

const ModalImage = styled.img`
  max-width: 90%;
  max-height: 90%;
  object-fit: contain;
  border: 3px solid #FFFFFF;
`;

const ModalCloseButton = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: #FF0B55;
  color: #FFFFFF;
  border: none;
  width: 50px;
  height: 50px;
  font-size: 1.5rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: scale(1.1);
  }
`;

const ModalNavButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 11, 85, 0.8);
  color: #FFFFFF;
  border: none;
  width: 60px;
  height: 60px;
  font-size: 1.5rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FF0B55;
    transform: translateY(-50%) scale(1.1);
  }
  
  &.prev {
    left: 20px;
  }
  
  &.next {
    right: 20px;
  }
`;

const ImageCounter = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: #FFFFFF;
  padding: 10px 20px;
  border-radius: 0;
  font-weight: 700;
  font-size: 1rem;
`;

// Edit/Delete Components
const OwnerActions = styled.div`
  display: flex;
  gap: 12px;
  margin-left: 20px;
`;

const EditButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 12px 24px;
  border: none;
  cursor: pointer;
  font-size: 0.95rem;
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

const DeleteButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: transparent;
  color: #FFFFFF;
  padding: 12px 24px;
  border: 2px solid #FFFFFF;
  cursor: pointer;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FF0B55;
    color: #FFFFFF;
    border-color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
  }
`;

const ConfirmModal = styled.div`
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

const ConfirmContent = styled.div`
  background: #000000;
  border: 3px solid #FF0B55;
  border-radius: 0;
  padding: 40px;
  max-width: 450px;
  width: 90%;
  text-align: center;
  box-shadow: 0 20px 25px -5px rgba(255, 11, 85, 0.3);
`;

const ConfirmIcon = styled.div`
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
`;

const ConfirmTitle = styled.h3`
  margin: 0 0 16px;
  font-size: 24px;
  font-weight: 700;
  color: #FFFFFF;
  text-transform: uppercase;
`;

const ConfirmMessage = styled.p`
  margin: 0 0 32px;
  font-size: 16px;
  color: #CCCCCC;
  line-height: 1.5;
`;

const ConfirmButtons = styled.div`
  display: flex;
  gap: 16px;
  justify-content: center;
`;

const ConfirmButton = styled.button`
  padding: 14px 28px;
  border-radius: 0;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 3px solid;
  text-transform: uppercase;
  min-width: 120px;

  &.cancel {
    background: #000000;
    color: #FFFFFF;
    border-color: #FFFFFF;
    
    &:hover {
      background: #FFFFFF;
      color: #000000;
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(255, 255, 255, 0.3);
    }
  }

  &.confirm {
    background: #FF0B55;
    color: #FFFFFF;
    border-color: #FF0B55;
    
    &:hover {
      background: #FFFFFF;
      color: #FF0B55;
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
    }
  }
`;

// Edit Modal Components
const EditModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
`;

const EditModalContent = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 40px;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
`;

const EditForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FormLabel = styled.label`
  color: #FFFFFF;
  font-weight: 600;
  font-size: 1rem;
`;

const FormInput = styled.input`
  padding: 12px 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
`;

const FormTextarea = styled.textarea`
  padding: 12px 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
`;

const FormSelect = styled.select`
  padding: 12px 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
`;

const EditSection = styled.div`
  border: 2px solid #1F1F1F;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const EditSectionTitle = styled.h3`
  margin: 0;
  color: #FFFFFF;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 1.1rem;
`;

const EditFieldGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
`;

const FormActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;

const SaveButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 12px 24px;
  border: none;
  border-radius: 0;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
  }
  
  &:disabled {
    background: #333333;
    color: #666666;
    cursor: not-allowed;
  }
`;

const CancelEditButton = styled.button`
  background: transparent;
  color: #CCCCCC;
  padding: 12px 24px;
  border: 2px solid #CCCCCC;
  border-radius: 0;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    background: #CCCCCC;
    color: #000000;
  }
`;

// Image Upload Components
const ImageUploadSection = styled.div`
  margin-top: 20px;
`;

const ImageUploadGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 15px;
  margin-top: 15px;
`;

const ImagePreview = styled.div`
  position: relative;
  width: 120px;
  height: 120px;
  border: 2px solid #FFFFFF;
  overflow: hidden;
`;

const ImagePreviewImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const RemoveImageButton = styled.button`
  position: absolute;
  top: 5px;
  right: 5px;
  background: #FF0B55;
  color: #FFFFFF;
  border: none;
  width: 25px;
  height: 25px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: scale(1.1);
  }
`;

const carDetailsDefaults = {
  brand: '',
  model: '',
  year: '',
  mileage: '',
  engineCapacity: '',
  enginePower: '',
  fuelType: '',
  transmission: '',
  bodyType: '',
  steeringWheel: '',
  color: '',
  condition: ''
};

const carFieldKeys = Object.keys(carDetailsDefaults);

const carFieldLabels = {
  brand: 'Marka',
  model: 'Model',
  year: 'Rocznik',
  mileage: 'Przebieg',
  engineCapacity: 'Pojemność silnika',
  enginePower: 'Moc silnika',
  fuelType: 'Rodzaj paliwa',
  transmission: 'Skrzynia biegów',
  bodyType: 'Typ nadwozia',
  steeringWheel: 'Strona kierownicy',
  color: 'Kolor',
  condition: 'Stan pojazdu'
};

const fuelOptions = [
  { value: 'benzyna', label: 'Benzyna' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'hybryda', label: 'Hybryda' },
  { value: 'elektryczny', label: 'Elektryczny' },
  { value: 'lpg', label: 'LPG' },
  { value: 'inne', label: 'Inne' }
];

const transmissionOptions = [
  { value: 'manualna', label: 'Manualna' },
  { value: 'automatyczna', label: 'Automatyczna' },
  { value: 'inne', label: 'Inna' }
];

const bodyTypeOptions = [
  { value: 'sedan', label: 'Sedan' },
  { value: 'kombi', label: 'Kombi' },
  { value: 'hatchback', label: 'Hatchback' },
  { value: 'suv', label: 'SUV' },
  { value: 'coupe', label: 'Coupe' },
  { value: 'kabriolet', label: 'Kabriolet' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'inne', label: 'Inne' }
];

const steeringWheelOptions = [
  { value: 'lewa', label: 'Lewa' },
  { value: 'prawa', label: 'Prawa' }
];

const conditionOptions = [
  { value: 'nieuszkodzony', label: 'Nieuszkodzony' },
  { value: 'uszkodzony', label: 'Uszkodzony' }
];

const numberFormatter = new Intl.NumberFormat('pl-PL');

const carDetailDisplayOrder = [
  { key: 'brand', label: 'Marka' },
  { key: 'model', label: 'Model' },
  { key: 'year', label: 'Rocznik' },
  { key: 'mileage', label: 'Przebieg' },
  { key: 'engineCapacity', label: 'Pojemność silnika' },
  { key: 'enginePower', label: 'Moc silnika' },
  { key: 'fuelType', label: 'Rodzaj paliwa' },
  { key: 'transmission', label: 'Skrzynia biegów' },
  { key: 'bodyType', label: 'Typ nadwozia' },
  { key: 'steeringWheel', label: 'Strona kierownicy' },
  { key: 'color', label: 'Kolor' },
  { key: 'condition', label: 'Stan pojazdu' }
];

// Proste szczegóły dla innych kategorii
const partsDetailsDefaults = {
  partType: '',
  partCondition: ''
};

const accessoriesDetailsDefaults = {
  accessoryType: '',
  accessoryCondition: ''
};

const servicesDetailsDefaults = {
  serviceType: '',
  serviceScope: ''
};

const partsDetailDisplayOrder = [
  { key: 'partType', label: 'Rodzaj części' },
  { key: 'partCondition', label: 'Stan części' }
];

const accessoriesDetailDisplayOrder = [
  { key: 'accessoryType', label: 'Rodzaj akcesorium' },
  { key: 'accessoryCondition', label: 'Stan akcesorium' }
];

const servicesDetailDisplayOrder = [
  { key: 'serviceType', label: 'Rodzaj usługi' },
  { key: 'serviceScope', label: 'Forma realizacji' }
];

const getCarValidationError = (data) => {
  for (const field of carFieldKeys) {
    const value = data[field];
    if (value === undefined || value === null || value.toString().trim() === '') {
      return `Proszę uzupełnić pole: ${carFieldLabels[field]}.`;
    }
  }

  const currentYearLimit = new Date().getFullYear() + 1;
  const year = Number(data.year);
  if (Number.isNaN(year) || year < 1900 || year > currentYearLimit) {
    return 'Podaj prawidłowy rok produkcji (1900 - bieżący rok + 1).';
  }

  const mileage = Number(data.mileage);
  if (Number.isNaN(mileage) || mileage < 0) {
    return 'Przebieg musi być liczbą dodatnią.';
  }

  const engineCapacity = Number(data.engineCapacity);
  if (Number.isNaN(engineCapacity) || engineCapacity <= 0) {
    return 'Pojemność silnika musi być większa od zera.';
  }

  const enginePower = Number(data.enginePower);
  if (Number.isNaN(enginePower) || enginePower <= 0) {
    return 'Moc silnika musi być większa od zera.';
  }

  return null;
};

const formatTextValue = (value) => {
  if (!value || typeof value !== 'string') {
    return '—';
  }
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const formatCarDetailValue = (key, value) => {
  if (value === undefined || value === null || value === '') {
    return '—';
  }

  if (key === 'mileage') {
    return `${numberFormatter.format(Number(value))} km`;
  }

  if (key === 'engineCapacity') {
    return `${numberFormatter.format(Number(value))} cm³`;
  }

  if (key === 'enginePower') {
    return `${numberFormatter.format(Number(value))} KM`;
  }

  if (['fuelType', 'transmission', 'bodyType', 'steeringWheel', 'condition', 'color'].includes(key)) {
    return formatTextValue(value);
  }

  return value;
};
const AddImageButton = styled.label`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 120px;
  height: 120px;
  border: 2px dashed #FFFFFF;
  background: #111111;
  color: #FFFFFF;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  text-align: center;
  
  &:hover {
    border-color: #FF0B55;
    color: #FF0B55;
  }
  
  input {
    display: none;
  }
`;

const ListingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showMessageBox, setShowMessageBox] = useState(false);
  const [messageContent, setMessageContent] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  // Image modal states
  const [showImageModal, setShowImageModal] = useState(false);
  const [modalImageIndex, setModalImageIndex] = useState(0);

  // Edit modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const createEmptyEditForm = () => ({
    title: '',
    description: '',
    price: '',
    category: '',
    location: '',
    contact: '',
    ...carDetailsDefaults,
    ...partsDetailsDefaults,
    ...accessoriesDetailsDefaults,
    ...servicesDetailsDefaults
  });
  const [editFormData, setEditFormData] = useState(() => createEmptyEditForm());
  const [editImages, setEditImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const isEditCarListing = editFormData.category === 'samochody';
  const isListingCar = listing?.category === 'samochody';
  const isListingParts = listing?.category === 'czesci';
  const isListingAccessories = listing?.category === 'akcesoria';
  const isListingServices = listing?.category === 'uslugi';
  const editCarDetailsValid = React.useMemo(() => {
    if (!isEditCarListing) {
      return true;
    }
    return !getCarValidationError(editFormData);
  }, [editFormData, isEditCarListing]);

  useEffect(() => {
    fetchListing();
  }, [id]);

  // Przewijanie do góry po załadowaniu ogłoszenia
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const fetchListing = async () => {
    try {
      const response = await axios.get(`/api/listing/${id}`);
      setListing(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Błąd podczas pobierania ogłoszenia:', error);
      setError('Nie udało się załadować ogłoszenia');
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

  const formatPhoneNumber = (phone) => {
    // Usuń wszystkie niecyfrowe znaki
    const digits = phone.replace(/\D/g, '');

    // Jeśli numer ma 9 cyfr (polski numer bez kodu kraju)
    if (digits.length === 9) {
      return `+48 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
    }

    // Jeśli numer ma 11 cyfr (z kodem kraju)
    if (digits.length === 11 && digits.startsWith('48')) {
      return `+48 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
    }

    // Jeśli numer ma 12 cyfr (z kodem kraju i +)
    if (digits.length === 12 && digits.startsWith('48')) {
      return `+48 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
    }

    // Dla innych przypadków zwróć oryginalny numer
    return phone;
  };

  const handleImageClick = (index) => {
    setSelectedImage(index);
  };

  const handleMessageClick = () => {
    setShowMessageBox(true);
  };

  const handleSendMessage = async () => {
    if (!messageContent.trim()) return;

    setSendingMessage(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Musisz być zalogowany, aby wysłać wiadomość');
        return;
      }

      const response = await fetch('/api/messages/request', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          receiverId: listing.userId._id,
          content: messageContent.trim()
        })
      });

      if (response.ok) {
        setShowMessageBox(false);
        setMessageContent('');
      } else {
        alert('Błąd podczas wysyłania wiadomości');
      }
    } catch (error) {
      console.error('Błąd podczas wysyłania wiadomości:', error);
      alert('Błąd podczas wysyłania wiadomości');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleCancelMessage = () => {
    setShowMessageBox(false);
    setMessageContent('');
  };

  const handleViewProfileClick = () => {
    if (listing.userId) {
      navigate(`/user/${listing.userId._id}`);
    }
  };

  // Image modal functions
  const openImageModal = (index) => {
    setModalImageIndex(index);
    setShowImageModal(true);
  };

  const closeImageModal = () => {
    setShowImageModal(false);
  };

  const navigateImage = (direction) => {
    if (direction === 'prev') {
      setModalImageIndex(prev => prev > 0 ? prev - 1 : listing.images.length - 1);
    } else {
      setModalImageIndex(prev => prev < listing.images.length - 1 ? prev + 1 : 0);
    }
  };

  // Edit functions
  const openEditModal = () => {
    setEditFormData({
      title: listing.title,
      description: listing.description,
      price: listing.price.toString(),
      category: listing.category,
      location: listing.location,
      contact: listing.contact,
      brand: listing.brand || '',
      model: listing.model || '',
      year: listing.year ? listing.year.toString() : '',
      mileage: listing.mileage ? listing.mileage.toString() : '',
      engineCapacity: listing.engineCapacity ? listing.engineCapacity.toString() : '',
      enginePower: listing.enginePower ? listing.enginePower.toString() : '',
      fuelType: listing.fuelType || '',
      transmission: listing.transmission || '',
      bodyType: listing.bodyType || '',
      steeringWheel: listing.steeringWheel || '',
      color: listing.color || '',
      condition: listing.condition || '',
      partType: listing.partType || '',
      partCondition: listing.partCondition || '',
      accessoryType: listing.accessoryType || '',
      accessoryCondition: listing.accessoryCondition || '',
      serviceType: listing.serviceType || '',
      serviceScope: listing.serviceScope || ''
    });
    setEditImages([...listing.images]);
    setNewImages([]);
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditFormData(createEmptyEditForm());
    setEditImages([]);
    setNewImages([]);
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    // Sprawdź czy nie przekroczymy limitu 5 zdjęć
    const totalImages = editImages.length + newImages.length;
    const availableSlots = 5 - totalImages;

    if (availableSlots <= 0) {
      alert('Możesz mieć maksymalnie 5 zdjęć w ogłoszeniu');
      return;
    }

    const imagesToAdd = imageFiles.slice(0, availableSlots);

    imagesToAdd.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setNewImages(prev => [...prev, {
          file,
          preview: e.target.result
        }]);
      };
      reader.readAsDataURL(file);
    });

    if (imageFiles.length > availableSlots) {
      alert(`Możesz dodać tylko ${availableSlots} zdjęć. Masz już ${totalImages} zdjęć.`);
    }
  };

  const removeImage = (index) => {
    setEditImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (isEditCarListing) {
        const validationError = getCarValidationError(editFormData);
        if (validationError) {
          alert(validationError);
          setSaving(false);
          return;
        }
      }

      const token = localStorage.getItem('token');
      const formData = new FormData();

      // Add form data
      formData.append('title', editFormData.title);
      formData.append('description', editFormData.description);
      formData.append('price', editFormData.price);
      formData.append('category', editFormData.category);
      formData.append('location', editFormData.location);
      formData.append('contact', editFormData.contact);

      if (isEditCarListing) {
        carFieldKeys.forEach(field => {
          formData.append(field, editFormData[field]);
        });
      }

      // Proste pola filtrów dla innych kategorii
      if (editFormData.category === 'czesci') {
        formData.append('partType', editFormData.partType || '');
        formData.append('partCondition', editFormData.partCondition || '');
      }
      if (editFormData.category === 'akcesoria') {
        formData.append('accessoryType', editFormData.accessoryType || '');
        formData.append('accessoryCondition', editFormData.accessoryCondition || '');
      }
      if (editFormData.category === 'uslugi') {
        formData.append('serviceType', editFormData.serviceType || '');
        formData.append('serviceScope', editFormData.serviceScope || '');
      }

      // Add existing images
      editImages.forEach(image => {
        formData.append('existingImages', image);
      });

      // Add new images
      newImages.forEach(imageData => {
        formData.append('images', imageData.file);
      });

      const response = await fetch(`/api/listing/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        const updatedListing = await response.json();
        setListing(updatedListing);
        closeEditModal();
        alert('Ogłoszenie zostało zaktualizowane!');
      } else {
        alert('Błąd podczas aktualizacji ogłoszenia');
      }
    } catch (error) {
      console.error('Błąd podczas aktualizacji ogłoszenia:', error);
      alert('Błąd podczas aktualizacji ogłoszenia');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteListing = () => {
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/listing/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Ogłoszenie zostało usunięte');
        navigate('/');
      } else {
        alert('Błąd podczas usuwania ogłoszenia');
      }
    } catch (error) {
      console.error('Błąd podczas usuwania ogłoszenia:', error);
      alert('Błąd podczas usuwania ogłoszenia');
    }
    setShowConfirmModal(false);
  };

  const cancelDelete = () => {
    setShowConfirmModal(false);
  };

  // Check if current user is the owner
  const isOwner = isAuthenticated && user && listing && user._id === listing.userId._id;

  if (loading) {
    return (
      <DetailContainer>
        <div className="container">
          <LoadingSpinner>Ładowanie...</LoadingSpinner>
        </div>
      </DetailContainer>
    );
  }

  if (error) {
    return (
      <DetailContainer>
        <div className="container">
          <ErrorMessage>{error}</ErrorMessage>
          <BackButton onClick={() => navigate('/')}>Wróć do strony głównej</BackButton>
        </div>
      </DetailContainer>
    );
  }

  if (!listing) {
    return (
      <DetailContainer>
        <div className="container">
          <ErrorMessage>Ogłoszenie nie zostało znalezione</ErrorMessage>
          <BackButton onClick={() => navigate('/')}>Wróć do strony głównej</BackButton>
        </div>
      </DetailContainer>
    );
  }

  return (
    <DetailContainer>
      <div className="container">
        <DetailCard>
          <ImageSection onClick={() => listing.images && listing.images.length > 0 && openImageModal(selectedImage)}>
            {listing.images && listing.images.length > 0 ? (
              <MainImage
                src={listing.images[selectedImage].startsWith('http') ? listing.images[selectedImage] : `http://localhost:5001/uploads/${listing.images[selectedImage]}`}
                alt={listing.title}
                onError={(e) => {
                  e.target.src = '/no_image.png';
                }}
                style={{ cursor: 'pointer' }}
              />
            ) : (
              <MainImage
                src="/no_image.png"
                alt="Brak zdjęcia"
              />
            )}
          </ImageSection>

          {listing.images && listing.images.length > 1 && (
            <ThumbnailGrid>
              {listing.images.map((image, index) => (
                <Thumbnail
                  key={index}
                  src={image.startsWith('http') ? image : `http://localhost:5001/uploads/${image}`}
                  alt={`${listing.title} - zdjęcie ${index + 1}`}
                  className={selectedImage === index ? 'active' : ''}
                  onClick={() => handleImageClick(index)}
                  onError={(e) => {
                    e.target.src = '/no_image.png';
                  }}
                />
              ))}
            </ThumbnailGrid>
          )}

          <ContentSection>
            <Header>
              <TitleSection>
                <Title>{listing.title}</Title>
                <Price>{formatPrice(listing.price)}</Price>
              </TitleSection>
              <HeartContainer>
                <HeartButton
                  itemType="listing"
                  itemId={listing._id}
                  size="2em"
                />
              </HeartContainer>
              {isOwner && (
                <OwnerActions>
                  <EditButton onClick={openEditModal}>
                    Edytuj
                  </EditButton>
                  <DeleteButton onClick={handleDeleteListing}>
                    Usuń
                  </DeleteButton>
                </OwnerActions>
              )}
            </Header>

            <MetaInfo>
              <MetaItem>
                <MetaLabel>Kategoria</MetaLabel>
                <MetaValue style={{ textTransform: 'capitalize' }}>
                  {listing.category}
                </MetaValue>
              </MetaItem>
              <MetaItem>
                <MetaLabel>Lokalizacja</MetaLabel>
                <MetaValue>
                  {listing.location}
                </MetaValue>
              </MetaItem>
              <MetaItem>
                <MetaLabel>Data dodania</MetaLabel>
                <MetaValue>{formatDate(listing.createdAt)}</MetaValue>
              </MetaItem>
            </MetaInfo>

            {isListingCar && (
              <CarDetailsSection>
                <CarDetailsTitle>Szczegóły pojazdu</CarDetailsTitle>
                <CarDetailsGrid>
                  {carDetailDisplayOrder.map(({ key, label }) => (
                    <CarDetailItem key={key}>
                      <CarDetailLabel>{label}</CarDetailLabel>
                      <CarDetailValue>{formatCarDetailValue(key, listing[key])}</CarDetailValue>
                    </CarDetailItem>
                  ))}
                </CarDetailsGrid>
              </CarDetailsSection>
            )}

            {isListingParts && (listing.partType || listing.partCondition) && (
              <CarDetailsSection>
                <CarDetailsTitle>Szczegóły części</CarDetailsTitle>
                <CarDetailsGrid>
                  {partsDetailDisplayOrder.map(({ key, label }) => (
                    <CarDetailItem key={key}>
                      <CarDetailLabel>{label}</CarDetailLabel>
                      <CarDetailValue>{formatCarDetailValue(key, listing[key])}</CarDetailValue>
                    </CarDetailItem>
                  ))}
                </CarDetailsGrid>
              </CarDetailsSection>
            )}

            {isListingAccessories && (listing.accessoryType || listing.accessoryCondition) && (
              <CarDetailsSection>
                <CarDetailsTitle>Szczegóły akcesoriów</CarDetailsTitle>
                <CarDetailsGrid>
                  {accessoriesDetailDisplayOrder.map(({ key, label }) => (
                    <CarDetailItem key={key}>
                      <CarDetailLabel>{label}</CarDetailLabel>
                      <CarDetailValue>{formatCarDetailValue(key, listing[key])}</CarDetailValue>
                    </CarDetailItem>
                  ))}
                </CarDetailsGrid>
              </CarDetailsSection>
            )}

            {isListingServices && (listing.serviceType || listing.serviceScope) && (
              <CarDetailsSection>
                <CarDetailsTitle>Szczegóły usługi</CarDetailsTitle>
                <CarDetailsGrid>
                  {servicesDetailDisplayOrder.map(({ key, label }) => (
                    <CarDetailItem key={key}>
                      <CarDetailLabel>{label}</CarDetailLabel>
                      <CarDetailValue>{formatCarDetailValue(key, listing[key])}</CarDetailValue>
                    </CarDetailItem>
                  ))}
                </CarDetailsGrid>
              </CarDetailsSection>
            )}

            <Description>
              <DescriptionTitle>Opis</DescriptionTitle>
              <DescriptionText dangerouslySetInnerHTML={{ __html: listing.description }} />
            </Description>

            {listing.userId && (
              <UserSection>
                <UserAvatar
                  src={listing.userId.profileImage ? (listing.userId.profileImage.startsWith('http') ? listing.userId.profileImage : `http://localhost:5001/uploads/${listing.userId.profileImage}`) : '/default-avatar.png'}
                  alt={`${listing.userId.firstName} ${listing.userId.lastName}`}
                  onError={(e) => {
                    e.target.src = '/default-avatar.png';
                  }}
                />
                <UserInfo>
                  <UserName>{listing.userId.firstName} {listing.userId.lastName}</UserName>
                  <UserUsername>{listing.userId.username}</UserUsername>
                </UserInfo>
                <UserActions>
                  <MessageButton onClick={handleMessageClick}>
                    Napisz wiadomość
                  </MessageButton>
                  <ViewProfileButton onClick={handleViewProfileClick}>
                    Zobacz profil
                  </ViewProfileButton>
                </UserActions>
              </UserSection>
            )}

            {showMessageBox && (
              <MessageBox>
                <h4 style={{ marginBottom: '15px', color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Napisz wiadomość do {listing.userId.firstName} {listing.userId.lastName}:
                </h4>
                <MessageTextarea
                  placeholder="Napisz swoją wiadomość..."
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  disabled={sendingMessage}
                />
                <MessageActions>
                  <CancelMessageBtn onClick={handleCancelMessage} disabled={sendingMessage}>
                    Anuluj
                  </CancelMessageBtn>
                  <SendMessageBtn onClick={handleSendMessage} disabled={!messageContent.trim() || sendingMessage}>
                    {sendingMessage ? 'Wysyłanie...' : 'Wyślij'}
                  </SendMessageBtn>
                </MessageActions>
              </MessageBox>
            )}

            <ContactSection>
              <ContactTitle>Kontakt</ContactTitle>
              <ContactLabel>Numer telefonu:</ContactLabel>
              <ContactInfo>{formatPhoneNumber(listing.contact)}</ContactInfo>
              <BackButton onClick={() => navigate('/')}>
                Wróć do strony głównej
              </BackButton>
            </ContactSection>
          </ContentSection>
        </DetailCard>
      </div>

      {/* Image Modal */}
      {showImageModal && listing.images && listing.images.length > 0 && (
        <ImageModal onClick={closeImageModal}>
          <ModalCloseButton onClick={closeImageModal}>×</ModalCloseButton>
          {listing.images.length > 1 && (
            <>
              <ModalNavButton
                className="prev"
                onClick={(e) => {
                  e.stopPropagation();
                  navigateImage('prev');
                }}
              >
                ‹
              </ModalNavButton>
              <ModalNavButton
                className="next"
                onClick={(e) => {
                  e.stopPropagation();
                  navigateImage('next');
                }}
              >
                ›
              </ModalNavButton>
            </>
          )}
          <ModalImage
            src={listing.images[modalImageIndex].startsWith('http') ? listing.images[modalImageIndex] : `http://localhost:5001/uploads/${listing.images[modalImageIndex]}`}
            alt={`${listing.title} - zdjęcie ${modalImageIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
          />
          <ImageCounter>
            {modalImageIndex + 1} / {listing.images.length}
          </ImageCounter>
        </ImageModal>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <EditModal>
          <EditModalContent onClick={(e) => e.stopPropagation()}>
            <h2 style={{
              color: '#FFFFFF',
              marginBottom: '30px',
              textAlign: 'center',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              Edytuj ogłoszenie
            </h2>
            <EditForm onSubmit={handleSaveEdit}>
              <FormGroup>
                <FormLabel>Tytuł</FormLabel>
                <FormInput
                  type="text"
                  name="title"
                  value={editFormData.title}
                  onChange={handleEditFormChange}
                  required
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>Opis</FormLabel>
                <FormTextarea
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditFormChange}
                  required
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>Cena (PLN)</FormLabel>
                <FormInput
                  type="number"
                  name="price"
                  value={editFormData.price}
                  onChange={handleEditFormChange}
                  required
                  min="0"
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>Kategoria</FormLabel>
                <FormSelect
                  name="category"
                  value={editFormData.category}
                  onChange={handleEditFormChange}
                  required
                >
                  <option value="samochody">Samochody</option>
                  <option value="czesci">Części</option>
                  <option value="akcesoria">Akcesoria</option>
                  <option value="uslugi">Usługi</option>
                </FormSelect>
              </FormGroup>

              <FormGroup>
                <FormLabel>Lokalizacja</FormLabel>
                <FormInput
                  type="text"
                  name="location"
                  value={editFormData.location}
                  onChange={handleEditFormChange}
                  required
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>Kontakt (telefon)</FormLabel>
                <FormInput
                  type="tel"
                  name="contact"
                  value={editFormData.contact}
                  onChange={handleEditFormChange}
                  required
                />
              </FormGroup>

              {isEditCarListing && (
                <EditSection>
                  <EditSectionTitle>Szczegóły pojazdu</EditSectionTitle>
                  <EditFieldGrid>
                    <FormGroup>
                      <FormLabel>Marka</FormLabel>
                      <FormInput
                        type="text"
                        name="brand"
                        value={editFormData.brand}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                      />
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Model</FormLabel>
                      <FormInput
                        type="text"
                        name="model"
                        value={editFormData.model}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                      />
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Rocznik</FormLabel>
                      <FormInput
                        type="number"
                        name="year"
                        value={editFormData.year}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                        min="1900"
                        max={new Date().getFullYear() + 1}
                      />
                    </FormGroup>
                  </EditFieldGrid>

                  <EditFieldGrid>
                    <FormGroup>
                      <FormLabel>Przebieg (km)</FormLabel>
                      <FormInput
                        type="number"
                        name="mileage"
                        value={editFormData.mileage}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                        min="0"
                        step="100"
                      />
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Pojemność silnika (cm³)</FormLabel>
                      <FormInput
                        type="number"
                        name="engineCapacity"
                        value={editFormData.engineCapacity}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                        min="0"
                        step="10"
                      />
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Moc silnika (KM)</FormLabel>
                      <FormInput
                        type="number"
                        name="enginePower"
                        value={editFormData.enginePower}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                        min="0"
                      />
                    </FormGroup>
                  </EditFieldGrid>

                  <EditFieldGrid>
                    <FormGroup>
                      <FormLabel>Rodzaj paliwa</FormLabel>
                      <FormSelect
                        name="fuelType"
                        value={editFormData.fuelType}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                      >
                        <option value="">Wybierz</option>
                        {fuelOptions.map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </FormSelect>
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Skrzynia biegów</FormLabel>
                      <FormSelect
                        name="transmission"
                        value={editFormData.transmission}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                      >
                        <option value="">Wybierz</option>
                        {transmissionOptions.map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </FormSelect>
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Typ nadwozia</FormLabel>
                      <FormSelect
                        name="bodyType"
                        value={editFormData.bodyType}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                      >
                        <option value="">Wybierz</option>
                        {bodyTypeOptions.map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </FormSelect>
                    </FormGroup>
                  </EditFieldGrid>

                  <EditFieldGrid>
                    <FormGroup>
                      <FormLabel>Strona kierownicy</FormLabel>
                      <FormSelect
                        name="steeringWheel"
                        value={editFormData.steeringWheel}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                      >
                        <option value="">Wybierz</option>
                        {steeringWheelOptions.map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </FormSelect>
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Kolor</FormLabel>
                      <FormInput
                        type="text"
                        name="color"
                        value={editFormData.color}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                      />
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Stan pojazdu</FormLabel>
                      <FormSelect
                        name="condition"
                        value={editFormData.condition}
                        onChange={handleEditFormChange}
                        required={isEditCarListing}
                      >
                        <option value="">Wybierz</option>
                        {conditionOptions.map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </FormSelect>
                    </FormGroup>
                  </EditFieldGrid>
                </EditSection>
              )}

              {editFormData.category === 'czesci' && (
                <EditSection>
                  <EditSectionTitle>Szczegóły części</EditSectionTitle>
                  <EditFieldGrid>
                    <FormGroup>
                      <FormLabel>Rodzaj części</FormLabel>
                      <FormSelect
                        name="partType"
                        value={editFormData.partType}
                        onChange={handleEditFormChange}
                      >
                        <option value="">Wybierz</option>
                        <option value="silnik">Silnik / osprzęt</option>
                        <option value="zawieszenie">Zawieszenie</option>
                        <option value="hamulce">Hamulce</option>
                        <option value="nadwozie">Nadwozie</option>
                        <option value="elektryka">Elektryka</option>
                        <option value="inne">Inne</option>
                      </FormSelect>
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Stan części</FormLabel>
                      <FormSelect
                        name="partCondition"
                        value={editFormData.partCondition}
                        onChange={handleEditFormChange}
                      >
                        <option value="">Wybierz</option>
                        <option value="nowa">Nowa</option>
                        <option value="używana">Używana</option>
                        <option value="uszkodzona">Uszkodzona</option>
                      </FormSelect>
                    </FormGroup>
                  </EditFieldGrid>
                </EditSection>
              )}

              {editFormData.category === 'akcesoria' && (
                <EditSection>
                  <EditSectionTitle>Szczegóły akcesoriów</EditSectionTitle>
                  <EditFieldGrid>
                    <FormGroup>
                      <FormLabel>Rodzaj akcesorium</FormLabel>
                      <FormSelect
                        name="accessoryType"
                        value={editFormData.accessoryType}
                        onChange={handleEditFormChange}
                      >
                        <option value="">Wybierz</option>
                        <option value="wnetrze">Wnętrze</option>
                        <option value="zewnetrzne">Zewnętrzne</option>
                        <option value="multimedia">Multimedia</option>
                        <option value="bezpieczenstwo">Bezpieczeństwo</option>
                        <option value="inne">Inne</option>
                      </FormSelect>
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Stan akcesorium</FormLabel>
                      <FormSelect
                        name="accessoryCondition"
                        value={editFormData.accessoryCondition}
                        onChange={handleEditFormChange}
                      >
                        <option value="">Wybierz</option>
                        <option value="nowy">Nowy</option>
                        <option value="używany">Używany</option>
                      </FormSelect>
                    </FormGroup>
                  </EditFieldGrid>
                </EditSection>
              )}

              {editFormData.category === 'uslugi' && (
                <EditSection>
                  <EditSectionTitle>Szczegóły usługi</EditSectionTitle>
                  <EditFieldGrid>
                    <FormGroup>
                      <FormLabel>Rodzaj usługi</FormLabel>
                      <FormSelect
                        name="serviceType"
                        value={editFormData.serviceType}
                        onChange={handleEditFormChange}
                      >
                        <option value="">Wybierz</option>
                        <option value="mechanika">Mechanika / serwis</option>
                        <option value="detailing">Detailing / myjnia</option>
                        <option value="tuning">Tuning / modyfikacje</option>
                        <option value="diagnostyka">Diagnostyka / elektronika</option>
                        <option value="inne">Inne</option>
                      </FormSelect>
                    </FormGroup>
                    <FormGroup>
                      <FormLabel>Forma realizacji</FormLabel>
                      <FormSelect
                        name="serviceScope"
                        value={editFormData.serviceScope}
                        onChange={handleEditFormChange}
                      >
                        <option value="">Wybierz</option>
                        <option value="stacjonarna">Stacjonarna</option>
                        <option value="mobilna">Mobilna</option>
                        <option value="online">Online</option>
                      </FormSelect>
                    </FormGroup>
                  </EditFieldGrid>
                </EditSection>
              )}

              <ImageUploadSection>
                <FormLabel>Zdjęcia</FormLabel>
                <ImageUploadGrid>
                  {editImages.map((image, index) => (
                    <ImagePreview key={`existing-${index}`}>
                      <ImagePreviewImg
                        src={image.startsWith('http') ? image : `http://localhost:5001/uploads/${image}`}
                        alt={`Zdjęcie ${index + 1}`}
                      />
                      <RemoveImageButton onClick={() => removeImage(index)}>
                        ×
                      </RemoveImageButton>
                    </ImagePreview>
                  ))}
                  {newImages.map((imageData, index) => (
                    <ImagePreview key={`new-${index}`}>
                      <ImagePreviewImg
                        src={imageData.preview}
                        alt={`Nowe zdjęcie ${index + 1}`}
                      />
                      <RemoveImageButton onClick={() => removeNewImage(index)}>
                        ×
                      </RemoveImageButton>
                    </ImagePreview>
                  ))}
                  {(editImages.length + newImages.length) < 5 && (
                    <AddImageButton>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                      + Dodaj zdjęcia
                    </AddImageButton>
                  )}
                </ImageUploadGrid>
              </ImageUploadSection>

              <FormActions>
                <CancelEditButton type="button" onClick={closeEditModal}>
                  Anuluj
                </CancelEditButton>
                <SaveButton type="submit" disabled={saving || !editCarDetailsValid}>
                  {saving ? 'Zapisywanie...' : 'Zapisz'}
                </SaveButton>
              </FormActions>
            </EditForm>
          </EditModalContent>
        </EditModal>
      )}

      {/* Confirm Delete Modal */}
      {showConfirmModal && (
        <ConfirmModal onClick={cancelDelete}>
          <ConfirmContent onClick={(e) => e.stopPropagation()}>
            <ConfirmIcon>
              <img src="/warning_icon.png" alt="Warning" style={{ width: '64px', height: '64px' }} />
            </ConfirmIcon>
            <ConfirmTitle>Usuń ogłoszenie</ConfirmTitle>
            <ConfirmMessage>
              Czy na pewno chcesz usunąć to ogłoszenie? Ta akcja jest nieodwracalna.
            </ConfirmMessage>
            <ConfirmButtons>
              <ConfirmButton className="cancel" onClick={cancelDelete}>
                Anuluj
              </ConfirmButton>
              <ConfirmButton className="confirm" onClick={confirmDelete}>
                Usuń
              </ConfirmButton>
            </ConfirmButtons>
          </ConfirmContent>
        </ConfirmModal>
      )}
    </DetailContainer>
  );
};

export default ListingDetail;
