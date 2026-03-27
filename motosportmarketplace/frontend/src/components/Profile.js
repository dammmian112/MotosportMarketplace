import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';

const ProfileContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 120px 0 80px;
`;

const MainContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 40px;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 30px;
  }
`;

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Title = styled.h1`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 3rem;
  color: #FFFFFF;
  text-align: center;
  margin-bottom: 40px;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const Card = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 30px;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
  }
`;

const ProfileCard = styled(Card)`
  text-align: center;
`;

const ProfileImage = styled.img`
  width: 120px;
  height: 120px;
  object-fit: cover;
  border: 3px solid #FFFFFF;
  margin-bottom: 20px;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
  }
`;

const ProfileName = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  font-size: 1.5rem;
  color: #FFFFFF;
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: -0.01em;
`;

const ProfileUsername = styled.p`
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  color: #CCCCCC;
  margin-bottom: 20px;
`;

const FileInput = styled.input`
  display: none;
`;

const FileInputLabel = styled.label`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 12px 24px;
  border: none;
  cursor: pointer;
  font-family: "Inter", sans-serif;
  font-weight: 700;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  display: inline-block;
  height: 48px;
  min-height: 48px;
  box-sizing: border-box;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const UploadButton = styled.button`
  background: #FFFFFF;
  color: #000000;
  padding: 12px 24px;
  border: none;
  cursor: pointer;
  font-family: "Inter", sans-serif;
  font-weight: 700;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  margin-left: 10px;
  height: 48px;
  min-height: 48px;
  
  &:hover {
    background: #FF0B55;
    color: #FFFFFF;
    transform: translateY(-2px);
  }
  
  &:disabled {
    background: #666666;
    cursor: not-allowed;
    transform: none;
    opacity: 0.6;
  }
`;

const StatsCard = styled(Card)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 20px;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 15px;
  border: 2px solid #333333;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
  }
`;

const StatValue = styled.div`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 1.8rem;
  color: #FF0B55;
  margin-bottom: 5px;
`;

const StatLabel = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 0.9rem;
  color: #CCCCCC;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const TabNavigation = styled.div`
  display: flex;
  gap: 0;
  margin-bottom: 20px;
  border-bottom: 3px solid #333333;
`;

const TabButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.$active ? '#FF0B55' : '#CCCCCC'};
  font-family: "Inter", sans-serif;
  font-weight: ${props => props.$active ? '700' : '600'};
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 15px 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -3px;
    left: 0;
    right: 0;
    height: 3px;
    background: #FF0B55;
    transform: ${props => props.$active ? 'scaleX(1)' : 'scaleX(0)'};
    transition: transform 0.3s ease;
  }
  
  &:hover {
    color: #FF0B55;
  }
`;

const TabContent = styled.div`
  display: ${props => props.$active ? 'block' : 'none'};
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 25px;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 25px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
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
  font-family: "Inter", sans-serif;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const TextArea = styled.textarea`
  font-family: "Inter", sans-serif;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  min-height: 120px;
  resize: vertical;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const Button = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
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
  }
  
  &:disabled {
    background: #666666;
    cursor: not-allowed;
    transform: none;
    opacity: 0.6;
  }
`;

const SecondaryButton = styled(Button)`
  background: transparent;
  color: #FFFFFF;
  border: 2px solid #FFFFFF;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
  }
`;

const NotificationGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
`;

const NotificationItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border: 2px solid #333333;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
    background: rgba(255, 11, 85, 0.05);
  }
`;

const NotificationLabel = styled.label`
  font-family: "Inter", sans-serif;
  font-weight: 600;
  font-size: 1rem;
  color: #FFFFFF;
  cursor: pointer;
  flex: 1;
`;

const Checkbox = styled.input`
  appearance: none;
  width: 24px;
  height: 24px;
  border: 3px solid #FFFFFF;
  background: #000000;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  
  &:checked {
    background: #FF0B55;
    border-color: #FF0B55;
  }
  
  &:checked::after {
    content: '✓';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: #FFFFFF;
    font-size: 14px;
    font-weight: 900;
    font-family: "Inter", sans-serif;
  }
  
  &:hover {
    border-color: #FF0B55;
    transform: scale(1.05);
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(255, 11, 85, 0.3);
  }
`;

const StarRating = styled.div`
  display: flex;
  gap: 5px;
  margin-bottom: 10px;
`;

const Star = styled.span`
  color: ${props => props.$filled ? '#FF0B55' : '#333333'};
  font-size: 1.5rem;
  transition: color 0.2s ease;
`;

const RatingText = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 0.9rem;
  color: #CCCCCC;
`;

const Message = styled.div`
  padding: 15px;
  font-family: "Inter", sans-serif;
  font-size: 0.9rem;
  text-align: center;
  margin-bottom: 20px;
  border: 2px solid;
`;

const ErrorMessage = styled(Message)`
  color: #FF0B55;
  background: rgba(255, 11, 85, 0.1);
  border-color: #FF0B55;
`;

const SuccessMessage = styled(Message)`
  color: #4CAF50;
  background: rgba(76, 175, 80, 0.1);
  border-color: #4CAF50;
`;

const Profile = () => {
  const { user, isAuthenticated, loading: authLoading, updateProfile, changePassword, logout, refreshUserProfile } = useAuth();

  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [notificationSettings, setNotificationSettings] = useState({
    messages: true,
    messageRequests: true,
    comments: true,
    events: true,
    confirmations: true,
    newListings: true,
    newEvents: true
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewImage, setPreviewImage] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  // Aktualizuj dane formularza gdy user się zmieni
  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || ''
      });

      if (user.notifications) {
        // Użyj bezpośrednio pól z backendu
        setNotificationSettings({
          messages: user.notifications.messages !== undefined ? user.notifications.messages : true,
          messageRequests: user.notifications.messageRequests !== undefined ? user.notifications.messageRequests : true,
          comments: user.notifications.comments !== undefined ? user.notifications.comments : true,
          events: user.notifications.events !== undefined ? user.notifications.events : true,
          confirmations: user.notifications.confirmations !== undefined ? user.notifications.confirmations : true,
          newListings: user.notifications.newListings !== undefined ? user.notifications.newListings : true,
          newEvents: user.notifications.newEvents !== undefined ? user.notifications.newEvents : true
        });
      }

      if (user.profileImage) {
        setPreviewImage(user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5001/uploads/${user.profileImage}`);
      }
    }
  }, [user]);

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleNotificationChange = (e) => {
    setNotificationSettings({
      ...notificationSettings,
      [e.target.name]: e.target.checked
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const result = await updateProfile(profileData);

    if (result.success) {
      setSuccess('Profil został zaktualizowany pomyślnie!');
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('Nowe hasła nie są identyczne');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError('Nowe hasło musi mieć minimum 6 znaków');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    const result = await changePassword(passwordData.currentPassword, passwordData.newPassword);

    if (result.success) {
      setSuccess('Hasło zostało zmienione pomyślnie!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  const handleImageUpload = async () => {
    if (!selectedFile) {
      setError('Wybierz zdjęcie');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('profileImage', selectedFile);

    try {
      const response = await fetch('http://localhost:5001/api/user/upload-profile-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Zdjęcie profilowe zostało zaktualizowane!');
        setSelectedFile(null);
        if (data.profileImage) {
          setPreviewImage(data.profileImage.startsWith('http') ? data.profileImage : `http://localhost:5001/uploads/${data.profileImage}`);
        }
        await refreshUserProfile();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Błąd podczas uploadu zdjęcia');
    }

    setLoading(false);
  };

  const handleNotificationSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Mapuj frontend fields na backend fields
      const backendSettings = {
        messages: notificationSettings.messages,
        messageRequests: notificationSettings.messageRequests,
        comments: notificationSettings.comments,
        events: notificationSettings.events,
        confirmations: notificationSettings.confirmations,
        newListings: notificationSettings.newListings,
        newEvents: notificationSettings.newEvents
      };

      const response = await fetch('/api/user/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(backendSettings)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Ustawienia powiadomień zostały zaktualizowane!');
        // Odśwież profil użytkownika żeby załadować nowe ustawienia
        await refreshUserProfile();

        // Zaktualizuj lokalny stan na podstawie odpowiedzi z serwera
        if (data.notifications) {
          const newSettings = {
            messages: data.notifications.messages !== undefined ? data.notifications.messages : true,
            messageRequests: data.notifications.messageRequests !== undefined ? data.notifications.messageRequests : true,
            comments: data.notifications.comments !== undefined ? data.notifications.comments : true,
            events: data.notifications.events !== undefined ? data.notifications.events : true,
            confirmations: data.notifications.confirmations !== undefined ? data.notifications.confirmations : true,
            newListings: data.notifications.newListings !== undefined ? data.notifications.newListings : true,
            newEvents: data.notifications.newEvents !== undefined ? data.notifications.newEvents : true
          };
          setNotificationSettings(newSettings);
        }
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Błąd podczas aktualizacji ustawień');
    }

    setLoading(false);
  };

  const handleLogout = () => {
    logout();
  };

  // Pokaż loading podczas sprawdzania autoryzacji
  if (authLoading) {
    return (
      <ProfileContainer>
        <Title>Ładowanie...</Title>
      </ProfileContainer>
    );
  }

  // Pokaż komunikat jeśli użytkownik nie jest zalogowany
  if (!isAuthenticated) {
    return (
      <ProfileContainer>
        <Title>Profil użytkownika</Title>
        <p>Musisz być zalogowany, aby zobaczyć swój profil.</p>
      </ProfileContainer>
    );
  }

  return (
    <ProfileContainer>
      <Title>Ustawienia</Title>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {success && <SuccessMessage>{success}</SuccessMessage>}

      <MainContainer>
        <Sidebar>
          <ProfileCard>
            <ProfileImage
              src={previewImage || '/default-avatar.png'}
              alt="Zdjęcie profilowe"
              onError={(e) => {
                e.target.src = '/default-avatar.png';
              }}
            />
            <ProfileName>{user.firstName} {user.lastName}</ProfileName>
            <ProfileUsername>@{user.username}</ProfileUsername>

            <div>
              <FileInput
                type="file"
                id="profileImage"
                accept="image/*"
                onChange={handleFileChange}
              />
              <FileInputLabel htmlFor="profileImage">
                Wybierz zdjęcie
              </FileInputLabel>
              {selectedFile && (
                <UploadButton onClick={handleImageUpload} disabled={loading}>
                  {loading ? 'Uploadowanie...' : 'Zapisz'}
                </UploadButton>
              )}
            </div>
          </ProfileCard>

          <StatsCard>
            <StatItem>
              <StatValue>{user.rating > 0 ? user.rating.toFixed(1) : '0.0'}</StatValue>
              <StatLabel>Ocena</StatLabel>
            </StatItem>
            <StatItem>
              <StatValue>{user.totalRatings || 0}</StatValue>
              <StatLabel>Ocen</StatLabel>
            </StatItem>
            <StatItem>
              <StatValue>{new Date(user.createdAt).getFullYear()}</StatValue>
              <StatLabel>Od roku</StatLabel>
            </StatItem>
          </StatsCard>

          <Card>
            <StarRating>
              {[1, 2, 3, 4, 5].map(star => (
                <Star key={star} $filled={star <= (user.rating || 0)}>
                  ★
                </Star>
              ))}
            </StarRating>
            <RatingText>
              {user.rating > 0 ? `${user.rating.toFixed(1)}/5` : 'Brak ocen'}
              {user.totalRatings > 0 && ` (${user.totalRatings} ${user.totalRatings === 1 ? 'ocena' : user.totalRatings < 5 ? 'oceny' : 'ocen'})`}
            </RatingText>
          </Card>
        </Sidebar>

        <MainContent>
          <Card>
            <TabNavigation>
              <TabButton
                $active={activeTab === 'profile'}
                onClick={() => setActiveTab('profile')}
              >
                Profil
              </TabButton>
              <TabButton
                $active={activeTab === 'password'}
                onClick={() => setActiveTab('password')}
              >
                Hasło
              </TabButton>
              <TabButton
                $active={activeTab === 'notifications'}
                onClick={() => setActiveTab('notifications')}
              >
                Powiadomienia
              </TabButton>
            </TabNavigation>

            <TabContent $active={activeTab === 'profile'}>
              <Form onSubmit={handleProfileSubmit}>
                <FormRow>
                  <FormGroup>
                    <Label htmlFor="firstName">Imię</Label>
                    <Input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={profileData.firstName}
                      onChange={handleProfileChange}
                      required
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="lastName">Nazwisko</Label>
                    <Input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={profileData.lastName}
                      onChange={handleProfileChange}
                      required
                    />
                  </FormGroup>
                </FormRow>

                <FormGroup>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    type="email"
                    id="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    required
                    placeholder="twoj@email.com"
                  />
                </FormGroup>

                <FormGroup>
                  <Label htmlFor="phone">Telefon</Label>
                  <Input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleProfileChange}
                    placeholder="+48 123 456 789"
                  />
                </FormGroup>

                <Button type="submit" disabled={loading}>
                  {loading ? 'Zapisywanie...' : 'Zapisz zmiany'}
                </Button>
              </Form>
            </TabContent>

            <TabContent $active={activeTab === 'password'}>
              <Form onSubmit={handlePasswordSubmit}>
                <FormGroup>
                  <Label htmlFor="currentPassword">Aktualne hasło</Label>
                  <Input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </FormGroup>

                <FormRow>
                  <FormGroup>
                    <Label htmlFor="newPassword">Nowe hasło</Label>
                    <Input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      required
                      placeholder="Minimum 6 znaków"
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="confirmPassword">Potwierdź nowe hasło</Label>
                    <Input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      required
                      placeholder="Powtórz hasło"
                    />
                  </FormGroup>
                </FormRow>

                <Button type="submit" disabled={loading}>
                  {loading ? 'Zmienianie hasła...' : 'Zmień hasło'}
                </Button>
              </Form>
            </TabContent>

            <TabContent $active={activeTab === 'notifications'}>
              <Form onSubmit={handleNotificationSubmit}>
                <NotificationGrid>
                  <NotificationItem>
                    <NotificationLabel htmlFor="messages">Powiadomienia o wiadomościach</NotificationLabel>
                    <Checkbox
                      type="checkbox"
                      id="messages"
                      name="messages"
                      checked={notificationSettings.messages}
                      onChange={handleNotificationChange}
                    />
                  </NotificationItem>

                  <NotificationItem>
                    <NotificationLabel htmlFor="messageRequests">Prośby o wiadomość</NotificationLabel>
                    <Checkbox
                      type="checkbox"
                      id="messageRequests"
                      name="messageRequests"
                      checked={notificationSettings.messageRequests}
                      onChange={handleNotificationChange}
                    />
                  </NotificationItem>

                  <NotificationItem>
                    <NotificationLabel htmlFor="comments">Powiadomienia o komentarzach (tylko w grupach)</NotificationLabel>
                    <Checkbox
                      type="checkbox"
                      id="comments"
                      name="comments"
                      checked={notificationSettings.comments}
                      onChange={handleNotificationChange}
                    />
                  </NotificationItem>

                  <NotificationItem>
                    <NotificationLabel htmlFor="events">Powiadomienia o wydarzeniach (dołączenia, komentarze, odpowiedzi na komentarze, zmiany)</NotificationLabel>
                    <Checkbox
                      type="checkbox"
                      id="events"
                      name="events"
                      checked={notificationSettings.events}
                      onChange={handleNotificationChange}
                    />
                  </NotificationItem>

                  <NotificationItem>
                    <NotificationLabel htmlFor="confirmations">Potwierdzenia działań</NotificationLabel>
                    <Checkbox
                      type="checkbox"
                      id="confirmations"
                      name="confirmations"
                      checked={notificationSettings.confirmations}
                      onChange={handleNotificationChange}
                    />
                  </NotificationItem>

                  <NotificationItem>
                    <NotificationLabel htmlFor="newListings">Nowe ogłoszenia</NotificationLabel>
                    <Checkbox
                      type="checkbox"
                      id="newListings"
                      name="newListings"
                      checked={notificationSettings.newListings}
                      onChange={handleNotificationChange}
                    />
                  </NotificationItem>

                  <NotificationItem>
                    <NotificationLabel htmlFor="newEvents">Nowe wydarzenia motoryzacyjne</NotificationLabel>
                    <Checkbox
                      type="checkbox"
                      id="newEvents"
                      name="newEvents"
                      checked={notificationSettings.newEvents}
                      onChange={handleNotificationChange}
                    />
                  </NotificationItem>
                </NotificationGrid>

                <Button type="submit" disabled={loading}>
                  {loading ? 'Zapisywanie...' : 'Zapisz ustawienia'}
                </Button>
              </Form>
            </TabContent>
          </Card>

          <Card>
            <SecondaryButton onClick={handleLogout}>
              Wyloguj się
            </SecondaryButton>
          </Card>
        </MainContent>
      </MainContainer>
    </ProfileContainer>
  );
};

export default Profile;