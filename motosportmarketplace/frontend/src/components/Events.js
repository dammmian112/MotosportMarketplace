import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import HeartButton from './HeartButton';

const EventsContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 100px 0;
`;

const CategoryHeader = styled.div`
  text-align: center;
  margin-bottom: 80px;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: -20px;
    left: 50%;
    transform: translateX(-50%);
    width: 100px;
    height: 4px;
    background: #FF0B55;
  }
`;

const Title = styled.h1`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 800;
  font-style: normal;
  font-size: 4rem;
  color: #FFFFFF;
  margin-bottom: 30px;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  
  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const PrimaryButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 16px 32px;
  border: 3px solid #FF0B55;
  font-size: 1rem;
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
    padding: 12px 20px;
    border: none;
    cursor: pointer;
    transition: all 0.3s ease;
    font-family: "Inter", sans-serif;
    font-optical-sizing: auto;
    font-weight: 700;
    font-style: normal;
    font-size: 0.9rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-right: 15px;
    
    &:hover {
      background: #FFFFFF;
      color: #FF0B55;
    }
  }
  
  &:disabled::file-selector-button {
    background: #333333;
    color: #666666;
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const EventsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 30px;
  margin-top: 60px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
    margin-top: 40px;
  }
`;

const HeartContainer = styled.div`
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 20;
`;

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

const EventDescription = styled.p`
  color: #CCCCCC;
  margin-bottom: 20px;
  line-height: 1.6;
  font-size: 0.95rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const EventActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
`;

const JoinButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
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
  flex: 1;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
  }
  
  &:disabled {
    background: #333333;
    color: #666666;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;



const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: #000000;
  padding: 40px;
  border: 3px solid #FFFFFF;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const Label = styled.label`
  color: #FFFFFF;
  font-weight: 600;
  font-size: 0.9rem;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 600;
  font-style: normal;
`;

const Input = styled.input`
  padding: 12px 15px;
  border: 2px solid #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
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

const TextArea = styled.textarea`
  padding: 12px 15px;
  border: 2px solid #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  background: #000000;
  color: #FFFFFF;
  min-height: 100px;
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
  min-height: 200px;
  padding: 15px;
  font-family: "Inter", sans-serif;
  font-size: 1rem;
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

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  justify-content: space-between;
  align-items: stretch;
  margin-top: 20px;
`;

const ModalButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 20px 40px;
  border: none;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  flex: 1;
  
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
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: transparent;
  color: #FFFFFF;
  padding: 20px 40px;
  border: 3px solid #FFFFFF;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  flex: 1;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(255, 255, 255, 0.2);
  }
`;

const Message = styled.div`
  padding: 10px;
  font-size: 0.9rem;
  text-align: center;
  margin-bottom: 20px;
`;

const ErrorMessage = styled(Message)`
  color: #e74c3c;
  background: #fdf2f2;
  border: 1px solid #fecaca;
`;

const SuccessMessage = styled(Message)`
  color: #059669;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
`;

const SearchSection = styled.div`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  padding: 50px;
  margin-bottom: 60px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
`;

const SearchForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 30px;
`;

const SearchFields = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 25px;
  
  @media (max-width: 1200px) {
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  > div {
    min-width: 0;
    overflow: hidden;
  }
`;

const SearchButtons = styled.div`
  display: flex;
  gap: 25px;
  justify-content: center;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 20px;
  }
`;

const SearchInput = styled.input`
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
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
    background: rgba(0, 0, 0, 0.5);
    box-shadow: 0 0 20px rgba(255, 11, 85, 0.2);
  }
  
  &::placeholder {
    color: #888888;
  }
`;

const SearchButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 12px 24px;
  border: 3px solid #FF0B55;
  font-size: 1rem;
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
  
  &:disabled {
    background: #333333;
    color: #666666;
    border-color: #333333;
    cursor: not-allowed;
    transform: none;
  }
`;

const ClearButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: #000000;
  color: #FFFFFF;
  padding: 12px 24px;
  border: 3px solid #FFFFFF;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 255, 255, 0.3);
  }
`;

const SearchLabel = styled.label`
  display: block;
  margin-bottom: 5px;
  font-weight: 600;
  color: #FFFFFF;
  font-size: 0.9rem;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 600;
  font-style: normal;
`;

const ResultsInfo = styled.div`
  text-align: center;
  margin-bottom: 50px;
  padding: 25px;
  color: #B0B0B0;
  font-size: 1.1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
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
  background: white;
  border: 2px solid var(--color-light-blue);
  border-top: none;
  max-height: 200px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const SuggestionItem = styled.div`
  padding: 12px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  
  &:hover {
    background: var(--color-light-blue);
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const SuggestionName = styled.div`
  font-weight: 600;
  color: #00454A;
  margin-bottom: 4px;
`;

const SuggestionAddress = styled.div`
  font-size: 0.9rem;
  color: var(--color-text-light);
`;

const Events = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchParams, setSearchParams] = useState({
    search: '',
    category: '',
    date: '',
    location: ''
  });
  const [isSearching, setIsSearching] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    locationName: '',
    address: '',
    lat: '',
    lng: '',
    category: 'meet',
    maxParticipants: '',
    isPaid: false,
    price: '',
    image: null
  });

  const [locationSearch, setLocationSearch] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const editorRef = React.useRef(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  // Inicjalizuj edytor z wartością description
  useEffect(() => {
    if (editorRef.current && formData.description && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = formData.description;
    }
  }, []);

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

  const fetchEvents = async (searchFilters = {}) => {
    try {
      setIsSearching(true);

      // Buduj query string z parametrami wyszukiwania
      const queryParams = new URLSearchParams();
      Object.keys(searchFilters).forEach(key => {
        if (searchFilters[key] && searchFilters[key].trim()) {
          queryParams.append(key, searchFilters[key].trim());
        }
      });

      const queryString = queryParams.toString();
      const url = queryString ? `/api/user/events?${queryString}` : '/api/user/events';

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setEvents(data.events);
      }
      setIsSearching(false);
    } catch (error) {
      console.error('Błąd pobierania wydarzeń:', error);
      setIsSearching(false);
    }
  };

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
            'X-Goog-Api-Key': 'AIzaSyDNonBnsHtLVY3-0LGXCLDI-YBV-sUdK0o',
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

    setFormData({
      ...formData,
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
      setFormData({
        ...formData,
        [name]: files[0]
      });
    } else if (type === 'select-one' && name === 'isPaid') {
      setFormData({
        ...formData,
        [name]: value === 'true'
      });
    } else {
      setFormData({
        ...formData,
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

  const handleDescriptionChange = () => {
    if (editorRef.current) {
      const htmlContent = editorRef.current.innerHTML;
      setFormData(prev => ({
        ...prev,
        description: htmlContent
      }));
    }
  };

  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
      // Wymuszenie widoczności kursora
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      handleDescriptionChange();
    }
  };

  const insertList = (ordered = false) => {
    formatText(ordered ? 'insertOrderedList' : 'insertUnorderedList');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Pobierz aktualną zawartość z edytora
    const htmlDescription = editorRef.current ? editorRef.current.innerHTML : formData.description;

    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'image' && formData[key] instanceof File) {
        formDataToSend.append(key, formData[key]);
      } else if (key === 'description') {
        formDataToSend.append(key, htmlDescription);
      } else if (key !== 'image') {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      const response = await fetch('/api/user/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formDataToSend
      });

      const responseText = await response.text();
      let data;

      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Błąd parsowania odpowiedzi:', parseError);
        console.error('Odpowiedź serwera:', responseText);
        setError('Błąd serwera. Spróbuj ponownie.');
        setLoading(false);
        return;
      }

      if (response.ok && data.success) {
        setSuccess('Wydarzenie zostało utworzone!');
        setShowModal(false);
        setFormData({
          title: '',
          description: '',
          date: '',
          locationName: '',
          address: '',
          lat: '',
          lng: '',
          category: 'meet',
          maxParticipants: '',
          isPaid: false,
          price: '',
          image: null
        });
        setLocationSearch('');
        setLocationSuggestions([]);
        setShowSuggestions(false);
        if (editorRef.current) {
          editorRef.current.innerHTML = '';
        }
        fetchEvents();
      } else {
        setError(data.message || 'Błąd podczas tworzenia wydarzenia');
      }
    } catch (error) {
      console.error('Błąd podczas tworzenia wydarzenia:', error);
      setError(error.message || 'Błąd podczas tworzenia wydarzenia. Sprawdź połączenie z internetem.');
    }

    setLoading(false);
  };

  const handleJoinEvent = async (eventId) => {
    try {
      const response = await fetch(`/api/user/events/${eventId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Dołączono do wydarzenia!');
        fetchEvents();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Błąd podczas dołączania do wydarzenia');
    }
  };

  const handleSearchChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = () => {
    fetchEvents(searchParams);
  };

  const handleClearSearch = () => {
    setSearchParams({
      search: '',
      category: '',
      date: '',
      location: ''
    });
    fetchEvents();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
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

  const getCategoryName = (category) => {
    const categories = {
      meet: 'Spotkanie',
      race: 'Wyścig',
      show: 'Pokaz',
      workshop: 'Warsztat',
      other: 'Inne',
      wyścig: 'Wyścig',
      wystawa: 'Wystawa',
      warsztat: 'Warsztat',
      inne: 'Inne'
    };
    return categories[category] || category;
  };

  return (
    <EventsContainer>
      <div className="container">
        <CategoryHeader>
          <Title>Wydarzenia motoryzacyjne</Title>
          {isAuthenticated && (
            <PrimaryButton onClick={() => setShowModal(true)}>
              Utwórz nowe wydarzenie
            </PrimaryButton>
          )}
        </CategoryHeader>

        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}

        <SearchSection>
          <SearchForm>
            <SearchFields>
              <div>
                <SearchLabel>Szukaj w tytule i opisie</SearchLabel>
                <SearchInput
                  type="text"
                  placeholder="np. BMW X5, silnik..."
                  value={searchParams.search}
                  onChange={(e) => handleSearchChange('search', e.target.value)}
                  onKeyPress={handleKeyPress}
                />
              </div>

              <div>
                <SearchLabel>Kategoria</SearchLabel>
                <Select
                  value={searchParams.category}
                  onChange={(e) => handleSearchChange('category', e.target.value)}
                >
                  <option value="">Wszystkie kategorie</option>
                  <option value="meet">Spotkanie</option>
                  <option value="race">Wyścig</option>
                  <option value="show">Pokaz</option>
                  <option value="workshop">Warsztat</option>
                  <option value="exhibition">Wystawa</option>
                  <option value="other">Inne</option>
                </Select>
              </div>

              <div>
                <SearchLabel>Lokalizacja</SearchLabel>
                <SearchInput
                  type="text"
                  placeholder="np. Warszawa, Kraków..."
                  value={searchParams.location}
                  onChange={(e) => handleSearchChange('location', e.target.value)}
                  onKeyPress={handleKeyPress}
                />
              </div>
            </SearchFields>

            <SearchButtons>
              <SearchButton onClick={handleSearch} disabled={isSearching}>
                {isSearching ? 'Szukam...' : 'Szukaj'}
              </SearchButton>
              <ClearButton onClick={handleClearSearch}>
                Wyczyść
              </ClearButton>
            </SearchButtons>
          </SearchForm>
        </SearchSection>

        {events.length > 0 && (
          <ResultsInfo>
            Znaleziono {events.length} wydarzeń
            {searchParams.search && ` dla "${searchParams.search}"`}
          </ResultsInfo>
        )}

        <EventsGrid>
          {events.map(event => (
            <EventCard key={event._id} onClick={() => navigate(`/events/${event._id}`)}>
              <HeartContainer onClick={(e) => e.stopPropagation()}>
                <HeartButton
                  itemType="event"
                  itemId={event._id}
                  size="1.5em"
                />
              </HeartContainer>
              <EventImage>
                {event.image ? (
                  <img
                    src={event.image.startsWith('http') ? event.image : `http://localhost:5001/uploads/${event.image}`}
                    alt={event.title}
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
                <EventTitle>{event.title}</EventTitle>

                {event.isPaid && event.price > 0 ? (
                  <EventPrice>{event.price} PLN</EventPrice>
                ) : (
                  <EventPrice>Darmowe</EventPrice>
                )}

                <EventLocation>
                  {(() => {
                    const name = event.location?.name || event.locationName || '';
                    const address = event.location?.address || '';
                    if (name && address && address.toLowerCase() !== name.toLowerCase()) {
                      return `${name} • ${address}`;
                    }
                    if (name) return name;
                    if (address) return address;
                    return 'Brak lokalizacji';
                  })()}
                </EventLocation>

                <EventInfo>
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                  {formatDate(event.date)}
                </EventInfo>

                <EventInfo>
                  <span className="material-icons" style={{ marginRight: '8px' }}>people</span>
                  {event.participants.length} uczestników
                  {event.maxParticipants > 0 && ` / ${event.maxParticipants}`}
                </EventInfo>

                <EventCategory>
                  {getCategoryName(event.category)}
                </EventCategory>

                {isAuthenticated && (
                  <EventActions>
                    <JoinButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleJoinEvent(event._id);
                      }}
                      disabled={event.participants.some(p => p.user._id === user._id)}
                    >
                      {event.participants.some(p => p.user._id === user._id)
                        ? 'Już uczestniczysz'
                        : 'Dołącz'
                      }
                    </JoinButton>
                  </EventActions>
                )}
              </EventContent>
            </EventCard>
          ))}
        </EventsGrid>
      </div>

      {showModal && (
        <Modal onClick={() => setShowModal(false)}>
          <ModalContent onClick={e => e.stopPropagation()}>
            <h2 style={{
              fontFamily: '"Montserrat", sans-serif',
              fontOpticalSizing: 'auto',
              fontWeight: 900,
              fontStyle: 'normal',
              color: '#FFFFFF',
              fontSize: '2rem',
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              marginBottom: '30px',
              textAlign: 'center'
            }}>Utwórz nowe wydarzenie</h2>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label htmlFor="title">Tytuł wydarzenia</Label>
                <Input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="description">Opis</Label>
                <EditorContainer>
                  <Toolbar>
                    <ToolbarButton
                      type="button"
                      onClick={() => formatText('bold')}
                      title="Pogrubienie"
                    >
                      <strong>B</strong>
                    </ToolbarButton>
                    <ToolbarButton
                      type="button"
                      onClick={() => formatText('italic')}
                      title="Kursywa"
                    >
                      <em>I</em>
                    </ToolbarButton>
                    <ToolbarButton
                      type="button"
                      onClick={() => formatText('underline')}
                      title="Podkreślenie"
                    >
                      <u>U</u>
                    </ToolbarButton>
                    <div style={{ width: '1px', background: '#FFFFFF', margin: '0 5px' }} />
                    <ToolbarButton
                      type="button"
                      onClick={() => insertList(false)}
                      title="Lista punktowana"
                    >
                      •
                    </ToolbarButton>
                    <ToolbarButton
                      type="button"
                      onClick={() => insertList(true)}
                      title="Lista numerowana"
                    >
                      1.
                    </ToolbarButton>
                    <div style={{ width: '1px', background: '#FFFFFF', margin: '0 5px' }} />
                    <ToolbarButton
                      type="button"
                      onClick={() => formatText('justifyLeft')}
                      title="Wyrównaj do lewej"
                    >
                      ⬅
                    </ToolbarButton>
                    <ToolbarButton
                      type="button"
                      onClick={() => formatText('justifyCenter')}
                      title="Wyśrodkuj"
                    >
                      ⬌
                    </ToolbarButton>
                    <ToolbarButton
                      type="button"
                      onClick={() => formatText('justifyRight')}
                      title="Wyrównaj do prawej"
                    >
                      ➡
                    </ToolbarButton>
                  </Toolbar>
                  <EditorContent
                    ref={editorRef}
                    contentEditable
                    onInput={handleDescriptionChange}
                    onBlur={handleDescriptionChange}
                    onFocus={(e) => {
                      // Wymuszenie widoczności kursora przy focusie
                      const selection = window.getSelection();
                      if (selection.rangeCount === 0) {
                        const range = document.createRange();
                        range.selectNodeContents(e.target);
                        range.collapse(false);
                        selection.addRange(range);
                      }
                    }}
                    onClick={(e) => {
                      // Wymuszenie widoczności kursora przy kliknięciu
                      if (editorRef.current) {
                        editorRef.current.focus();
                      }
                    }}
                    placeholder="Szczegółowy opis wydarzenia..."
                  />
                </EditorContainer>
                <small style={{ color: '#CCCCCC', marginTop: '5px', display: 'block' }}>
                  Możesz formatować tekst używając przycisków powyżej (pogrubienie, kursywa, listy itp.)
                </small>
              </FormGroup>

              <FormGroup>
                <Label htmlFor="date">Data i godzina</Label>
                <Input
                  type="datetime-local"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="locationName">Adres</Label>
                <LocationSearchContainer className="location-search-container">
                  <Input
                    type="text"
                    id="locationName"
                    name="locationName"
                    value={locationSearch}
                    onChange={handleInputChange}
                    placeholder="Wpisz nazwę miejsca (np. Tor Poznań, Stadion Narodowy)"
                    required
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
                <Label htmlFor="address">Adres (wypełniany automatycznie)</Label>
                <Input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Adres zostanie wypełniony automatycznie"
                  required
                  readOnly
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="category">Kategoria</Label>
                <Select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  <option value="meet">Spotkanie</option>
                  <option value="wyścig">Wyścig</option>
                  <option value="wystawa">Wystawa</option>
                  <option value="warsztat">Warsztat</option>
                  <option value="inne">Inne</option>
                </Select>
              </FormGroup>

              <FormGroup>
                <Label htmlFor="isPaid">Czy wydarzenie jest płatne?</Label>
                <Select
                  id="isPaid"
                  name="isPaid"
                  value={formData.isPaid}
                  onChange={handleInputChange}
                >
                  <option value={false}>Darmowe</option>
                  <option value={true}>Płatne</option>
                </Select>
              </FormGroup>

              {formData.isPaid && (
                <FormGroup>
                  <Label htmlFor="price">Cena (zł)</Label>
                  <Input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </FormGroup>
              )}

              <FormGroup>
                <Label htmlFor="maxParticipants">Limit uczestników (0 = bez limitu)</Label>
                <Input
                  type="number"
                  id="maxParticipants"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleInputChange}
                  min="0"
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="image">Zdjęcie wydarzenia (opcjonalne)</Label>
                <FileInput
                  type="file"
                  id="image"
                  name="image"
                  accept="image/*"
                  onChange={handleInputChange}
                />
              </FormGroup>

              <ButtonGroup>
                <SecondaryButton
                  type="button"
                  onClick={() => setShowModal(false)}
                >
                  Anuluj
                </SecondaryButton>
                <ModalButton type="submit" disabled={loading}>
                  {loading ? 'Tworzenie...' : 'Utwórz wydarzenie'}
                </ModalButton>
              </ButtonGroup>
            </Form>
          </ModalContent>
        </Modal>
      )}
    </EventsContainer>
  );
};

export default Events;
