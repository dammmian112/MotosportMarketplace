import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import HeartButton from './HeartButton';

const GroupsContainer = styled.div`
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
  font-family: "Source Code Pro", monospace;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  padding: 15px;
  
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
  
  &:disabled::file-selector-button {
    background: #666666;
    color: #CCCCCC;
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const GroupsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 30px;
  margin-top: 60px;
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
  padding: 0 20px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: 0 15px;
  }
`;

const HeartContainer = styled.div`
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 20;
`;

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

const GroupMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #333333;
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

const GroupDescription = styled.p`
  color: #CCCCCC;
  margin-bottom: 25px;
  line-height: 1.6;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
`;

const GroupActions = styled.div`
  display: flex;
  gap: 12px;
  height: 70px;
  align-items: stretch;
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

const OwnerActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
`;

const EditGroupButton = styled.button`
  background: #FFFFFF;
  color: #FF0B55;
  padding: 6px 20px;
  border: 2px solid #FFFFFF;
  border-radius: 0;
  font-weight: 700;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  flex: 1;
  
  &:hover {
    background: #FF0B55;
    color: #FFFFFF;
    box-shadow: 0 8px 25px rgba(255, 255, 255, 0.3);
  }
`;

const DeleteGroupButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 6px 20px;
  border: 2px solid #FF0B55;
  border-radius: 0;
  font-weight: 700;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  flex: 1;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    border-color: #FF0B55;
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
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
  margin-bottom: 30px;
  font-size: 2rem;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  text-align: center;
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
  color: #FFFFFF;
  font-weight: 600;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
`;

const Input = styled.input`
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

const TextArea = styled.textarea`
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  min-height: 120px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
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
  gap: 20px;
  justify-content: space-between;
  margin-top: 30px;
`;

const ModalButton = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  padding: 20px 40px;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
`;

const ModalPrimaryButton = styled(ModalButton)`
  background: #FF0B55;
  color: #FFFFFF;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    border-color: #FF0B55;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #666666;
    cursor: not-allowed;
    opacity: 0.6;
    transform: none;
  }
`;

const DeleteConfirmButton = styled(ModalButton)`
  background: #FF0B55;
  color: #FFFFFF;
  border: 3px solid #FF0B55;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    border-color: #FF0B55;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #666666;
    cursor: not-allowed;
    opacity: 0.6;
    transform: none;
  }
`;

const ModalSecondaryButton = styled(ModalButton)`
  background: transparent;
  color: #FFFFFF;
  border: 3px solid #FFFFFF;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
  }
`;

const Message = styled.div`
  padding: 20px;
  font-size: 1rem;
  text-align: center;
  margin-bottom: 30px;
  font-family: "Inter", sans-serif;
`;

const ErrorMessage = styled(Message)`
  color: #FF0B55;
  background: #111111;
  border: 2px solid #FF0B55;
`;

const SuccessMessage = styled(Message)`
  color: #4CAF50;
  background: #111111;
  border: 2px solid #4CAF50;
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
  grid-template-columns: 2fr 1fr;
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
  margin-bottom: 10px;
  font-weight: 600;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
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

const Groups = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchParams, setSearchParams] = useState({
    search: '',
    category: '',
    location: ''
  });
  const [isSearching, setIsSearching] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    category: 'general',
    isPublic: true,
    image: null
  });

  // Edit and delete modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    category: 'general',
    isPublic: true,
    image: null
  });


  useEffect(() => {
    fetchGroups();
  }, []);


  const fetchGroups = async (searchFilters = {}) => {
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
      const url = queryString ? `/api/user/groups?${queryString}` : '/api/user/groups';

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setGroups(data.groups);
      }
      setIsSearching(false);
    } catch (error) {
      console.error('Błąd pobierania grup:', error);
      setIsSearching(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === 'file') {
      setFormData({
        ...formData,
        [name]: files[0]
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'image' && formData[key] instanceof File) {
        formDataToSend.append(key, formData[key]);
      } else if (key === 'isPublic') {
        formDataToSend.append(key, formData[key].toString());
      } else if (key !== 'image') {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      const response = await fetch('/api/user/groups', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formDataToSend
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Grupa została utworzona!');
        setShowModal(false);
        setFormData({
          name: '',
          category: 'general',
          isPublic: true,
          image: null
        });
        fetchGroups();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Błąd podczas tworzenia grupy');
    }

    setLoading(false);
  };

  const handleJoinGroup = async (groupId) => {
    try {
      const response = await fetch(`/api/user/groups/${groupId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Dołączono do grupy!');
        fetchGroups();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Błąd podczas dołączania do grupy');
    }
  };

  // Edit group functions
  const openEditModal = (group) => {
    setEditingGroup(group);
    setEditFormData({
      name: group.name,
      category: group.category,
      isPublic: group.isPublic,
      image: null
    });
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingGroup(null);
    setEditFormData({
      name: '',
      category: 'general',
      isPublic: true,
      image: null
    });
  };

  const handleEditFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleEditImageChange = (e) => {
    setEditFormData(prev => ({
      ...prev,
      image: e.target.files[0]
    }));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('name', editFormData.name);
      formData.append('category', editFormData.category);
      formData.append('isPublic', editFormData.isPublic);

      if (editFormData.image) {
        formData.append('image', editFormData.image);
      }

      const response = await fetch(`/api/user/groups/${editingGroup._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Grupa została zaktualizowana!');
        fetchGroups();
        closeEditModal();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Błąd podczas aktualizacji grupy');
    }

    setLoading(false);
  };

  // Delete group functions
  const openDeleteModal = (group) => {
    setEditingGroup(group);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setEditingGroup(null);
  };

  const handleDeleteGroup = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/user/groups/${editingGroup._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Grupa została usunięta!');
        fetchGroups();
        closeDeleteModal();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Błąd podczas usuwania grupy');
    }

    setLoading(false);
  };

  const handleSearchChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = () => {
    fetchGroups(searchParams);
  };

  const handleClearSearch = () => {
    setSearchParams({
      search: '',
      category: '',
      location: ''
    });
    fetchGroups();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getCategoryName = (category) => {
    const categories = {
      bmw: 'BMW',
      mercedes: 'Mercedes',
      audi: 'Audi',
      volkswagen: 'Volkswagen',
      porsche: 'Porsche',
      general: 'Ogólne',
      other: 'Inne'
    };
    return categories[category] || category;
  };

  return (
    <GroupsContainer>
      <div className="container">
        <CategoryHeader>
          <Title>Grupy tematyczne</Title>
          {isAuthenticated && (
            <PrimaryButton onClick={() => setShowModal(true)}>
              Utwórz nową grupę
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
                  <option value="bmw">BMW</option>
                  <option value="mercedes">Mercedes</option>
                  <option value="audi">Audi</option>
                  <option value="volkswagen">Volkswagen</option>
                  <option value="porsche">Porsche</option>
                  <option value="general">Ogólne</option>
                  <option value="other">Inne</option>
                </Select>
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

        {groups.length > 0 && (
          <ResultsInfo>
            Znaleziono {groups.length} grup
            {searchParams.search && ` dla "${searchParams.search}"`}
          </ResultsInfo>
        )}

        <GroupsGrid>
          {groups.map(group => (
            <GroupCard key={group._id} onClick={() => navigate(`/groups/${group._id}`)}>
              <HeartContainer onClick={(e) => e.stopPropagation()}>
                <HeartButton
                  itemType="group"
                  itemId={group._id}
                  size="1.5em"
                />
              </HeartContainer>
              {group.image ? (
                <GroupImage
                  src={group.image.startsWith('http') ? group.image : `http://localhost:5001/uploads/${group.image}`}
                  alt={group.name}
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
                <GroupTitle>{group.name}</GroupTitle>
                <GroupMeta>
                  <GroupCategory>
                    {getCategoryName(group.category)}
                  </GroupCategory>
                  <GroupStats>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="material-icons">people</span>
                      {group.memberCount} członków
                    </span>
                  </GroupStats>
                </GroupMeta>

                <GroupCreator>
                  <span className="material-icons" style={{ marginRight: '8px' }}>person</span>
                  Założyciel: {group.creator.firstName} {group.creator.lastName}
                </GroupCreator>

                <GroupActions>
                  {isAuthenticated && (
                    <>
                      <JoinButton
                        onClick={(e) => {
                          e.stopPropagation();
                          handleJoinGroup(group._id);
                        }}
                        disabled={group.members.some(m => m.user._id === user._id)}
                      >
                        {group.members.some(m => m.user._id === user._id)
                          ? 'Już jesteś członkiem'
                          : 'Dołącz'
                        }
                      </JoinButton>


                    </>
                  )}
                </GroupActions>
              </GroupContent>
            </GroupCard>
          ))}
        </GroupsGrid>

        {showModal && (
          <Modal onClick={() => setShowModal(false)}>
            <ModalContent onClick={e => e.stopPropagation()}>
              <ModalTitle>Utwórz nową grupę</ModalTitle>
              <Form onSubmit={handleSubmit}>
                <FormGroup>
                  <Label htmlFor="name">Nazwa grupy</Label>
                  <Input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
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
                    <option value="general">Ogólne</option>
                    <option value="bmw">BMW</option>
                    <option value="mercedes">Mercedes</option>
                    <option value="audi">Audi</option>
                    <option value="volkswagen">Volkswagen</option>
                    <option value="porsche">Porsche</option>
                    <option value="other">Inne</option>
                  </Select>
                </FormGroup>

                <FormGroup>
                  <Label htmlFor="image">Zdjęcie grupy (opcjonalne)</Label>
                  <FileInput
                    type="file"
                    id="image"
                    name="image"
                    accept="image/*"
                    onChange={handleInputChange}
                  />
                </FormGroup>

                <ButtonGroup>
                  <ModalSecondaryButton
                    type="button"
                    onClick={() => setShowModal(false)}
                  >
                    Anuluj
                  </ModalSecondaryButton>
                  <ModalPrimaryButton type="submit" disabled={loading}>
                    {loading ? 'Tworzenie...' : 'Utwórz grupę'}
                  </ModalPrimaryButton>
                </ButtonGroup>
              </Form>
            </ModalContent>
          </Modal>
        )}

        {/* Edit Group Modal */}
        {showEditModal && (
          <Modal onClick={closeEditModal}>
            <ModalContent onClick={e => e.stopPropagation()}>
              <ModalTitle>Edytuj grupę</ModalTitle>
              <Form onSubmit={handleSaveEdit}>
                <FormGroup>
                  <Label htmlFor="edit-name">Nazwa grupy</Label>
                  <Input
                    type="text"
                    id="edit-name"
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditFormChange}
                    required
                  />
                </FormGroup>

                <FormGroup>
                  <Label htmlFor="edit-category">Kategoria</Label>
                  <Select
                    id="edit-category"
                    name="category"
                    value={editFormData.category}
                    onChange={handleEditFormChange}
                  >
                    <option value="general">Ogólne</option>
                    <option value="bmw">BMW</option>
                    <option value="mercedes">Mercedes</option>
                    <option value="audi">Audi</option>
                    <option value="volkswagen">Volkswagen</option>
                    <option value="porsche">Porsche</option>
                    <option value="other">Inne</option>
                  </Select>
                </FormGroup>

                <FormGroup>
                  <Label htmlFor="edit-image">Nowe zdjęcie grupy (opcjonalne)</Label>
                  <FileInput
                    type="file"
                    id="edit-image"
                    name="image"
                    accept="image/*"
                    onChange={handleEditImageChange}
                  />
                </FormGroup>

                <ButtonGroup>
                  <ModalSecondaryButton
                    type="button"
                    onClick={closeEditModal}
                  >
                    Anuluj
                  </ModalSecondaryButton>
                  <ModalPrimaryButton type="submit" disabled={loading}>
                    {loading ? 'Zapisywanie...' : 'Zapisz zmiany'}
                  </ModalPrimaryButton>
                </ButtonGroup>
              </Form>
            </ModalContent>
          </Modal>
        )}

        {/* Delete Group Modal */}
        {showDeleteModal && (
          <Modal onClick={closeDeleteModal}>
            <ModalContent onClick={e => e.stopPropagation()}>
              <ModalTitle>Usuń grupę</ModalTitle>
              <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <img src="/warning_icon.png" alt="Warning" style={{ width: '64px', height: '64px', marginBottom: '20px' }} />
                <p style={{ color: '#CCCCCC', fontSize: '16px', lineHeight: '1.5' }}>
                  Czy na pewno chcesz usunąć grupę "{editingGroup?.name}"? Ta akcja jest nieodwracalna i usunie wszystkie posty w grupie.
                </p>
              </div>
              <ButtonGroup>
                <ModalSecondaryButton
                  type="button"
                  onClick={closeDeleteModal}
                >
                  Anuluj
                </ModalSecondaryButton>
                <DeleteConfirmButton
                  type="button"
                  onClick={handleDeleteGroup}
                  disabled={loading}
                >
                  {loading ? 'Usuwanie...' : 'Usuń grupę'}
                </DeleteConfirmButton>
              </ButtonGroup>
            </ModalContent>
          </Modal>
        )}
      </div>
    </GroupsContainer>
  );
};

export default Groups;
