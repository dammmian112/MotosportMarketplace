import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';

const RegisterContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 120px 0 80px;
`;

const FormContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  background: #000000;
  padding: 60px;
  border: 3px solid #FFFFFF;
  
  @media (max-width: 768px) {
    padding: 40px 20px;
    margin: 0 15px;
  }
`;

const Title = styled.h1`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 900;
  font-style: normal;
  font-size: 3rem;
  color: #FFFFFF;
  margin-bottom: 60px;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const Form = styled.form`
  display: grid;
  gap: 30px;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  @media (max-width: 480px) {
    gap: 12px;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Label = styled.label`
  font-family: "Inter", sans-serif;
  font-weight: 600;
  font-size: 1rem;
  color: #FFFFFF;
`;

const Input = styled.input`
  padding: 12px;
  border: 2px solid #FFFFFF;
  font-size: 16px;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  background: #000000;
  color: #FFFFFF;
  transition: border-color 0.3s ease;
  width: 100%;
  box-sizing: border-box;
  
  &:focus {
    outline: none;
    border-color: #FFFFFF;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
  
  @media (max-width: 480px) {
    padding: 10px 14px;
    font-size: 0.9rem;
  }
`;

const SubmitButton = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  padding: 20px 40px;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 40px;
  background: #FF0B55;
  color: #FFFFFF;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #666666;
    cursor: not-allowed;
    transform: none;
    opacity: 0.6;
  }
`;

const ErrorMessage = styled.div`
  color: #e74c3c;
  background: #fdf2f2;
  padding: 12px;
  border: 1px solid #fecaca;
  font-size: 0.9rem;
  text-align: center;
`;

const SuccessMessage = styled.div`
  color: #059669;
  background: #f0fdf4;
  padding: 12px;
  border: 1px solid #bbf7d0;
  font-size: 0.9rem;
  text-align: center;
`;

const LinkText = styled.div`
  text-align: center;
  margin-top: 20px;
  color: #CCCCCC;
  
  a {
    color: #FF0B55;
    text-decoration: none;
    font-weight: 500;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const ImageUploadContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
  align-items: center;
`;

const ImagePreview = styled.div`
  position: relative;
  width: 120px;
  height: 120px;
  overflow: hidden;
  border: 3px solid #FF0B55;
  background: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const PreviewImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const RemoveImageButton = styled.button`
  position: absolute;
  top: -5px;
  right: -5px;
  background: #e74c3c;
  color: white;
  border: none;
  width: 24px;
  height: 24px;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #c0392b;
  }
`;

const FileInput = styled.input`
  display: none;
`;

const FileInputLabel = styled.label`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 10px 20px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  text-align: center;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-1px);
  }
`;

const ImageUploadText = styled.p`
  color: #CCCCCC;
  font-size: 0.9rem;
  text-align: center;
  margin: 0;
`;

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: ''
  });
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Sprawdź rozmiar pliku (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Zdjęcie profilowe nie może być większe niż 5MB');
        return;
      }
      
      // Sprawdź typ pliku
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setError('Tylko pliki obrazów (JPG, PNG, GIF, WebP) są dozwolone');
        return;
      }
      
      setProfileImage(file);
      
      // Utwórz podgląd
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const removeImage = () => {
    setProfileImage(null);
    setProfileImagePreview(null);
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setError('Hasła nie są identyczne');
      return false;
    }
    
    if (formData.password.length < 6) {
      setError('Hasło musi mieć minimum 6 znaków');
      return false;
    }
    
    if (formData.username.length < 3) {
      setError('Nazwa użytkownika musi mieć minimum 3 znaki');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');
    setSuccess('');

    const { confirmPassword, ...registerData } = formData;
    
    // Utwórz FormData dla uploadu pliku
    const formDataToSend = new FormData();
    Object.keys(registerData).forEach(key => {
      formDataToSend.append(key, registerData[key]);
    });
    
    if (profileImage) {
      formDataToSend.append('profileImage', profileImage);
    }
    
    const result = await register(formDataToSend);
    
    if (result.success) {
      setSuccess('Rejestracja pomyślna! Przekierowywanie...');
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } else {
      // Sprawdź czy to błędy walidacji
      if (result.errors && Array.isArray(result.errors)) {
        const errorMessages = result.errors.map(err => err.msg).join(', ');
        setError(errorMessages);
      } else {
        setError(result.message);
      }
    }
    
    setLoading(false);
  };

  return (
    <RegisterContainer>
      <FormContainer>
        <Title>Zarejestruj się</Title>
        
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}
        
        <Form onSubmit={handleSubmit}>
          <FormRow>
            <FormGroup>
              <Label htmlFor="firstName">Imię *</Label>
              <Input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                placeholder="Twoje imię"
              />
            </FormGroup>
            
            <FormGroup>
              <Label htmlFor="lastName">Nazwisko *</Label>
              <Input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                placeholder="Twoje nazwisko"
              />
            </FormGroup>
          </FormRow>
          
          <FormGroup>
            <Label htmlFor="username">Nazwa użytkownika *</Label>
            <Input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="nazwa_uzytkownika"
            />
          </FormGroup>
          
          <FormGroup>
            <Label htmlFor="email">Email *</Label>
            <Input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="twoj@email.pl"
            />
          </FormGroup>
          
          <FormGroup>
            <Label htmlFor="phone">Telefon</Label>
            <Input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+48 123 456 789"
            />
          </FormGroup>
          
          <FormGroup>
            <Label>Zdjęcie profilowe (opcjonalne)</Label>
            <ImageUploadContainer>
              {profileImagePreview ? (
                <ImagePreview>
                  <PreviewImage src={profileImagePreview} alt="Podgląd zdjęcia profilowego" />
                  <RemoveImageButton onClick={removeImage} title="Usuń zdjęcie">
                    ×
                  </RemoveImageButton>
                </ImagePreview>
              ) : (
                <ImagePreview>
                  <PreviewImage src="/default-avatar.png" alt="Domyślne zdjęcie profilowe" />
                </ImagePreview>
              )}
              <FileInputLabel htmlFor="profileImage">
                {profileImagePreview ? 'Zmień zdjęcie' : 'Wybierz zdjęcie'}
              </FileInputLabel>
              <FileInput
                type="file"
                id="profileImage"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleImageChange}
              />
            </ImageUploadContainer>
          </FormGroup>
          
          <FormRow>
            <FormGroup>
              <Label htmlFor="password">Hasło *</Label>
              <Input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Minimum 6 znaków"
              />
            </FormGroup>
            
            <FormGroup>
              <Label htmlFor="confirmPassword">Potwierdź hasło *</Label>
              <Input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Powtórz hasło"
              />
            </FormGroup>
          </FormRow>
          
          <SubmitButton type="submit" disabled={loading}>
            {loading ? 'Rejestracja...' : 'Zarejestruj się'}
          </SubmitButton>
        </Form>
        
        <LinkText>
          Masz już konto? <Link to="/login">Zaloguj się</Link>
        </LinkText>
      </FormContainer>
    </RegisterContainer>
  );
};

export default Register;
