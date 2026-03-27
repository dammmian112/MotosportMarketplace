import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';

const LoginContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 120px 0 80px;
`;

const FormContainer = styled.div`
  max-width: 500px;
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

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      setSuccess('Logowanie pomyślne! Przekierowywanie...');
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  return (
    <LoginContainer>
      <FormContainer>
        <Title>Zaloguj się</Title>
        
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}
        
        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label htmlFor="email">Email</Label>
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
            <Label htmlFor="password">Hasło</Label>
            <Input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Twoje hasło"
            />
          </FormGroup>
          
          <SubmitButton type="submit" disabled={loading}>
            {loading ? 'Logowanie...' : 'Zaloguj się'}
          </SubmitButton>
        </Form>
        
        <LinkText>
          Nie masz konta? <Link to="/register">Zarejestruj się</Link>
        </LinkText>
      </FormContainer>
    </LoginContainer>
  );
};

export default Login;
