import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import Notifications from './Notifications';

const HeaderContainer = styled.header`
  background: #000000;
  box-shadow: 0 2px 20px rgba(255, 255, 255, 0.1);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

const HeaderContent = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  height: 70px;
  
  @media (max-width: 768px) {
    padding: 0 15px;
    height: 60px;
  }
`;

const Logo = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  margin-right: 40px;
  
  @media (max-width: 768px) {
    margin-right: 20px;
  }
`;

const LogoImage = styled.img`
  height: 35px;
  width: auto;
  transition: transform 0.3s ease;
  
  ${Logo}:hover & {
    transform: scale(1.05);
  }
  
  @media (max-width: 768px) {
    height: 30px;
  }
`;

const LogoText = styled.span`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  font-size: 20px;
  color: #FFFFFF;
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  
  @media (max-width: 1300px) {
    display: none;
  }
`;

const NavLink = styled(Link)`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 500;
  font-style: normal;
  color: #FFFFFF;
  text-decoration: none;
  font-size: 0.95rem;
  padding: 10px 16px;
  border-radius: 0;
  transition: all 0.3s ease;
  position: relative;
  white-space: nowrap;
  
  &:hover {
    color: #FF0B55;
  }
  
  &.active {
    color: #FF0B55;
    font-weight: 600;
  }
  
  @media (max-width: 1200px) {
    padding: 8px 12px;
    font-size: 0.9rem;
  }
`;

const UnreadMessagesBadge = styled.div`
  position: absolute;
  top: 2px;
  right: 2px;
  background: #FF0B55 !important;
  color: #FFFFFF;
  width: 14px;
  height: 14px;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-family: "Inter", sans-serif;
  min-width: 14px;
  min-height: 14px;
  box-sizing: border-box;
  z-index: 1000;
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
  margin-right: 20px;
  
  @media (max-width: 1000px) {
    gap: 8px;
    margin-right: 15px;
  }
  
  @media (max-width: 768px) {
    gap: 6px;
    margin-right: 10px;
  }
`;

const AddButton = styled(Link)`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 600;
  font-style: normal;
  background: #FFFFFF;
  color: #000000;
  padding: 10px 20px;
  border-radius: 8px;
  text-decoration: none;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(255, 255, 255, 0.2);
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 2px solid #FFFFFF;
  
  &:hover {
    background: #000000;
    color: #FFFFFF;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(255, 255, 255, 0.3);
  }
  
  @media (max-width: 1000px) {
    display: none;
  }
`;

const AuthButton = styled(Link)`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 500;
  font-style: normal;
  text-decoration: none;
  font-size: 0.95rem;
  padding: 6px 12px;
  transition: all 0.3s ease;
  white-space: nowrap;
  cursor: pointer;
  box-sizing: border-box;
  
  ${props => props.$primary ? `
    background: #FF0B55;
    color: #FFFFFF;
    border: none;
  ` : `
    background: transparent;
    color: #FFFFFF;
    border: 2px solid #FFFFFF;
  `}
  
  &:hover {
    ${props => props.$primary ? `
      background: #FFFFFF;
      color: #FF0B55;
    ` : `
      background: #FFFFFF;
      color: #000000;
    `}
  }
  
  @media (max-width: 1300px) {
    display: none;
  }
`;

const UserMenu = styled.div`
  position: relative;
  
  @media (max-width: 1000px) {
    display: none;
  }
`;

const UserButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 500;
  font-style: normal;
  background: #000000;
  color: #FFFFFF;
  padding: 10px 16px;
  border: none;
  border-radius: 0;
  font-size: 0.95rem;
  transition: all 0.3s ease;
  white-space: nowrap;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  
  &:hover {
    color: #FF0B55;
  }
  
  &.active {
    color: #FF0B55;
    font-weight: 600;
  }
`;

const UserAvatar = styled.img`
  width: 24px;
  height: 24px;
  border-radius: 0;
  object-fit: cover;
  border: 2px solid #FF0B55;
`;

const UserDropdown = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  background: #000000;
  border-radius: 0;
  box-shadow: 0 8px 30px rgba(255, 255, 255, 0.15);
  min-width: 220px;
  z-index: 1000;
  margin-top: 8px;
  border: 2px solid #FFFFFF;
  overflow: hidden;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s ease;
  
  ${props => props.$isOpen && `
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  `}
`;

const DropdownLink = styled(Link)`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 500;
  font-style: normal;
  display: block;
  padding: 14px 20px;
  color: #FFFFFF;
  text-decoration: none;
  font-size: 1rem;
  transition: all 0.3s ease;
  border-radius: 0;
  margin: 0;
  
  &:hover {
    color: #FF0B55;
  }
  
  &:first-child {
    margin-top: 0;
  }
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const DropdownButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 500;
  font-style: normal;
  display: block;
  width: 100%;
  padding: 14px 20px;
  background: none;
  border: none;
  color: #FFFFFF;
  text-align: left;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  border-radius: 0;
  margin: 0;
  
  &:hover {
    color: #FF0B55;
  }
  
  &.logout {
    color: #FF0B55;
    border-top: 1px solid #FFFFFF;
    margin-top: 0;
    border-radius: 0;
    
    &:hover {
      color: #FF0B55;
    }
  }
`;

const HamburgerButton = styled.label`
  display: none;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  
  @media (max-width: 1300px) {
    display: block;
  }
  
  input {
    display: none;
  }
  
  svg {
    height: 24px;
    width: 24px;
    transition: transform 600ms cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .line {
    fill: none;
    stroke: #FFFFFF;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 3;
    transition: stroke-dasharray 600ms cubic-bezier(0.4, 0, 0.2, 1),
                stroke-dashoffset 600ms cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .line-top-bottom {
    stroke-dasharray: 12 63;
  }
  
  input:checked + svg {
    transform: rotate(-45deg);
  }
  
  input:checked + svg .line-top-bottom {
    stroke-dasharray: 20 300;
    stroke-dashoffset: -32.42;
  }
`;


const MobileNav = styled.nav`
  display: none;
  position: fixed;
  top: 70px;
  left: 0;
  right: 0;
  background: linear-gradient(180deg, #000000 0%, #0a0a0a 100%);
  box-shadow: 0 8px 40px rgba(255, 11, 85, 0.2);
  z-index: 999;
  transform: translateY(-100%);
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  max-height: calc(100vh - 70px);
  overflow-y: auto;
  border-top: 3px solid #FF0B55;
  
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #000000;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #FF0B55;
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #FFFFFF;
  }
  
  @media (max-width: 1300px) {
    display: block;
  }
  
  @media (max-width: 768px) {
    top: 60px;
    max-height: calc(100vh - 60px);
  }
  
  ${props => props.$isOpen && `
    transform: translateY(0);
  `}
`;

const MobileNavContent = styled.div`
  padding: 40px 28px;
  
  @media (max-width: 768px) {
    padding: 32px 20px;
  }
`;

const MobileNavSection = styled.div`
  margin-bottom: 48px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const MobileNavTitle = styled.h3`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  font-size: 0.85rem;
  color: #FF0B55;
  text-transform: uppercase;
  letter-spacing: 2px;
  margin: 0 0 24px 0;
  padding-bottom: 16px;
  border-bottom: 3px solid #FF0B55;
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -3px;
    left: 0;
    width: 60px;
    height: 3px;
    background: #FFFFFF;
  }
`;

const MobileNavLink = styled(Link)`
  font-family: "Inter", sans-serif;
  font-weight: 500;
  display: block;
  color: #FFFFFF;
  text-decoration: none;
  font-size: 1.05rem;
  padding: 18px 24px;
  margin-bottom: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  border-left: 4px solid transparent;
  background: rgba(255, 255, 255, 0.02);
  
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 0;
    background: rgba(255, 11, 85, 0.1);
    transition: width 0.3s ease;
  }
  
  &:hover {
    color: #FF0B55;
    background: rgba(255, 11, 85, 0.1);
    border-left-color: #FF0B55;
    padding-left: 28px;
    
    &::before {
      width: 100%;
    }
  }
  
  &.active {
    color: #FF0B55;
    font-weight: 700;
    background: rgba(255, 11, 85, 0.15);
    border-left-color: #FF0B55;
    padding-left: 28px;
    
    &::before {
      width: 100%;
    }
  }
`;

const MobileAuthSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const MobileAuthButton = styled(Link)`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  color: #FFFFFF;
  text-decoration: none;
  font-size: 1rem;
  padding: 18px 24px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  text-align: center;
  border: 3px solid #FFFFFF;
  text-transform: uppercase;
  letter-spacing: 1px;
  background: rgba(255, 255, 255, 0.05);
  
  ${props => props.$primary && `
    background: #FF0B55;
    color: #FFFFFF;
    border-color: #FF0B55;
  `}
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(255, 11, 85, 0.3);
    ${props => props.$primary ? `
      background: #FFFFFF;
      color: #FF0B55;
      border-color: #FFFFFF;
    ` : `
      background: #FF0B55;
      color: #FFFFFF;
      border-color: #FF0B55;
    `}
  }
`;

const MobileAddButton = styled(Link)`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 18px 24px;
  text-decoration: none;
  text-align: center;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 3px solid #FF0B55;
  display: block;
  box-shadow: 0 4px 15px rgba(255, 11, 85, 0.3);
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    border-color: #FFFFFF;
    transform: translateY(-2px);
    box-shadow: 0 6px 25px rgba(255, 11, 85, 0.4);
  }
`;

const MobileLogoutButton = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 18px 24px;
  text-align: center;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 3px solid #FF0B55;
  cursor: pointer;
  width: 100%;
  box-shadow: 0 4px 15px rgba(255, 11, 85, 0.3);
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    border-color: #FFFFFF;
    transform: translateY(-2px);
    box-shadow: 0 6px 25px rgba(255, 11, 85, 0.4);
  }
`;

const MobileUserButton = styled(Link)`
  font-family: "Inter", sans-serif;
  font-weight: 700;
  background: rgba(255, 11, 85, 0.1);
  color: #FFFFFF;
  padding: 18px 24px;
  border: 3px solid #FF0B55;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 14px;
  text-decoration: none;
  margin-bottom: 16px;
  border-left: 4px solid #FF0B55;
  
  &:hover {
    background: rgba(255, 11, 85, 0.2);
    color: #FF0B55;
    border-color: #FF0B55;
    transform: translateX(4px);
    box-shadow: 0 4px 15px rgba(255, 11, 85, 0.2);
  }
`;

const MobileNotificationsButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 500;
  font-style: normal;
  background: #FFFFFF;
  color: #000000;
  padding: 12px 16px;
  border: 2px solid #FFFFFF;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  position: relative;
  
  &:hover {
    background: #000000;
    color: #FFFFFF;
    border: 2px solid #FFFFFF;
    transform: translateY(-1px);
  }
`;

const MobileOverlay = styled.div`
  display: none;
  position: fixed;
  top: 70px;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  z-index: 998;
  transition: opacity 0.3s ease;
  
  @media (max-width: 768px) {
    top: 60px;
  }
  
  ${props => props.$isOpen && `
    display: block;
    opacity: 1;
  `}
`;

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const toggleUserDropdown = () => {
    setIsUserDropdownOpen(!isUserDropdownOpen);
  };

  const closeUserDropdown = () => {
    setIsUserDropdownOpen(false);
  };

  // Zamykanie dropdown po kliknięciu poza nim
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isUserDropdownOpen && !event.target.closest('.user-menu')) {
        setIsUserDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserDropdownOpen]);

  // Funkcja do pobierania nieprzeczytanych wiadomości
  const fetchUnreadMessagesCount = async () => {
    if (!isAuthenticated) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/messages/unread-count', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUnreadMessagesCount(data.count || 0);
      }
    } catch (error) {
      console.error('Błąd pobierania liczby nieprzeczytanych wiadomości:', error);
    }
  };

  // Pobieranie liczby nieprzeczytanych wiadomości
  useEffect(() => {
    fetchUnreadMessagesCount();

    // Sprawdzanie co 30 sekund
    const interval = setInterval(fetchUnreadMessagesCount, 30000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Nasłuchiwanie na zdarzenie odświeżenia licznika wiadomości
  useEffect(() => {
    const handleMessageRead = () => {
      fetchUnreadMessagesCount();
    };

    window.addEventListener('messageRead', handleMessageRead);
    return () => window.removeEventListener('messageRead', handleMessageRead);
  }, [isAuthenticated]);

  return (
    <>
      <HeaderContainer>
        <HeaderContent>
          <Logo to="/" onClick={closeMobileMenu}>
            <LogoImage src="/MOTOSPORTBLACK.png" alt="Motorsport Logo" />
          </Logo>

          <Nav>
            <NavLink to="/" className={isActive('/') ? 'active' : ''}>
              Strona główna
            </NavLink>
            <NavLink to="/kategoria/samochody" className={isActive('/kategoria/samochody') ? 'active' : ''}>
              Samochody
            </NavLink>
            <NavLink to="/kategoria/czesci" className={isActive('/kategoria/czesci') ? 'active' : ''}>
              Części
            </NavLink>
            <NavLink to="/kategoria/akcesoria" className={isActive('/kategoria/akcesoria') ? 'active' : ''}>
              Akcesoria
            </NavLink>
            <NavLink to="/kategoria/uslugi" className={isActive('/kategoria/uslugi') ? 'active' : ''}>
              Usługi
            </NavLink>
            <NavLink to="/events" className={isActive('/events') ? 'active' : ''}>
              Wydarzenia
            </NavLink>
            <NavLink to="/groups" className={isActive('/groups') ? 'active' : ''}>
              Grupy
            </NavLink>
            <NavLink to="/messages" className={isActive('/messages') ? 'active' : ''}>
              Wiadomości
              {unreadMessagesCount > 0 && (
                <UnreadMessagesBadge>
                  {unreadMessagesCount > 99 ? '99+' : unreadMessagesCount}
                </UnreadMessagesBadge>
              )}
            </NavLink>
          </Nav>

          <RightSection>
            {isAuthenticated ? (
              <>
                <Notifications />
                <UserMenu className="user-menu">
                  <UserButton onClick={toggleUserDropdown} className={isUserDropdownOpen ? 'active' : ''}>
                    <UserAvatar
                      src={user?.profileImage ? (user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5001/uploads/${user.profileImage}`) : '/default-avatar.png'}
                      alt={user?.firstName}
                    />
                    {user?.firstName} {user?.lastName}
                  </UserButton>
                  <UserDropdown $isOpen={isUserDropdownOpen}>
                    <DropdownLink to="/dodaj" onClick={closeUserDropdown}>
                      Dodaj ogłoszenie
                    </DropdownLink>
                    <DropdownLink to="/profile" onClick={closeUserDropdown}>
                      Ustawienia
                    </DropdownLink>
                    <DropdownLink to="/my-listings" onClick={closeUserDropdown}>
                      Moje ogłoszenia
                    </DropdownLink>
                    <DropdownLink to="/reviews" onClick={closeUserDropdown}>
                      Recenzje
                    </DropdownLink>
                    <DropdownLink to="/watched" onClick={closeUserDropdown}>
                      Obserwowane
                    </DropdownLink>
                    <DropdownLink to={`/user/${user?._id}`} onClick={closeUserDropdown}>
                      Profil
                    </DropdownLink>
                    <DropdownButton
                      className="logout"
                      onClick={() => { logout(); closeUserDropdown(); }}
                    >
                      Wyloguj się
                    </DropdownButton>
                  </UserDropdown>
                </UserMenu>
              </>
            ) : (
              <>
                <AuthButton to="/login">Zaloguj się</AuthButton>
                <AuthButton to="/register" $primary>Zarejestruj się</AuthButton>
              </>
            )}

            <HamburgerButton>
              <input
                type="checkbox"
                checked={isMobileMenuOpen}
                onChange={toggleMobileMenu}
              />
              <svg viewBox="0 0 32 32">
                <path className="line line-top-bottom" d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"></path>
                <path className="line" d="M7 16 27 16"></path>
              </svg>
            </HamburgerButton>
          </RightSection>
        </HeaderContent>
      </HeaderContainer>

      <MobileOverlay $isOpen={isMobileMenuOpen} onClick={closeMobileMenu} />
      <MobileNav $isOpen={isMobileMenuOpen}>
        <MobileNavContent>
          <MobileNavSection>
            <MobileNavTitle>Nawigacja</MobileNavTitle>
            <MobileNavLink to="/" className={isActive('/') ? 'active' : ''} onClick={closeMobileMenu}>
              Strona główna
            </MobileNavLink>
            <MobileNavLink to="/kategoria/samochody" className={isActive('/kategoria/samochody') ? 'active' : ''} onClick={closeMobileMenu}>
              Samochody
            </MobileNavLink>
            <MobileNavLink to="/kategoria/czesci" className={isActive('/kategoria/czesci') ? 'active' : ''} onClick={closeMobileMenu}>
              Części
            </MobileNavLink>
            <MobileNavLink to="/kategoria/akcesoria" className={isActive('/kategoria/akcesoria') ? 'active' : ''} onClick={closeMobileMenu}>
              Akcesoria
            </MobileNavLink>
            <MobileNavLink to="/kategoria/uslugi" className={isActive('/kategoria/uslugi') ? 'active' : ''} onClick={closeMobileMenu}>
              Usługi
            </MobileNavLink>
            <MobileNavLink to="/events" className={isActive('/events') ? 'active' : ''} onClick={closeMobileMenu}>
              Wydarzenia
            </MobileNavLink>
            <MobileNavLink to="/groups" className={isActive('/groups') ? 'active' : ''} onClick={closeMobileMenu}>
              Grupy
            </MobileNavLink>
            <MobileNavLink to="/messages" className={isActive('/messages') ? 'active' : ''} onClick={closeMobileMenu}>
              Wiadomości
              {unreadMessagesCount > 0 && (
                <UnreadMessagesBadge>
                  {unreadMessagesCount > 99 ? '99+' : unreadMessagesCount}
                </UnreadMessagesBadge>
              )}
            </MobileNavLink>
          </MobileNavSection>

          {isAuthenticated ? (
            <>
              <MobileNavSection>
                <MobileNavTitle>Konto</MobileNavTitle>
                <MobileUserButton to={`/user/${user?._id}`} onClick={closeMobileMenu}>
                  <UserAvatar
                    src={user?.profileImage ? (user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5001/uploads/${user.profileImage}`) : '/default-avatar.png'}
                    alt={user?.firstName}
                  />
                  {user?.firstName} {user?.lastName}
                </MobileUserButton>
                <MobileNavLink to="/my-listings" onClick={closeMobileMenu}>
                  Moje ogłoszenia
                </MobileNavLink>
                <MobileNavLink to="/profile" onClick={closeMobileMenu}>
                  Ustawienia
                </MobileNavLink>
                <MobileNavLink to="/reviews" onClick={closeMobileMenu}>
                  Recenzje
                </MobileNavLink>
                <MobileNavLink to="/watched" onClick={closeMobileMenu}>
                  Obserwowane
                </MobileNavLink>
                <MobileNavLink to={`/user/${user?._id}`} onClick={closeMobileMenu}>
                  Profil
                </MobileNavLink>
              </MobileNavSection>

              <MobileNavSection>
                <MobileNavTitle>Akcje</MobileNavTitle>
                <MobileAddButton to="/dodaj" onClick={closeMobileMenu}>
                  Dodaj ogłoszenie
                </MobileAddButton>
                <MobileLogoutButton onClick={() => { logout(); closeMobileMenu(); }}>
                  Wyloguj się
                </MobileLogoutButton>
              </MobileNavSection>
            </>
          ) : (
            <MobileNavSection>
              <MobileNavTitle>Autoryzacja</MobileNavTitle>
              <MobileAuthSection>
                <MobileAuthButton to="/login" onClick={closeMobileMenu}>
                  Zaloguj się
                </MobileAuthButton>
                <MobileAuthButton to="/register" $primary onClick={closeMobileMenu}>
                  Zarejestruj się
                </MobileAuthButton>
              </MobileAuthSection>
            </MobileNavSection>
          )}
        </MobileNavContent>
      </MobileNav>
    </>
  );
};

export default Header;
