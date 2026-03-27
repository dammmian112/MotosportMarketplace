import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

const FooterContainer = styled.footer`
  background: #000000;
  color: #FFFFFF;
  padding: 40px 0 20px;
  margin-top: 60px;
  border-top: 3px solid #FF0B55;
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const FooterTop = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
  margin-bottom: 30px;
`;

const FooterSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const FooterSectionTitle = styled.h3`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  font-size: 1.1rem;
  color: #FF0B55;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const FooterLink = styled(Link)`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  color: #CCCCCC;
  text-decoration: none;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  
  &:hover {
    color: #FF0B55;
    transform: translateX(5px);
  }
`;

const FooterText = styled.p`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  color: #CCCCCC;
  line-height: 1.5;
  font-size: 0.9rem;
`;

const FooterLogo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
`;

const LogoImage = styled.img`
  height: 40px;
  width: auto;
  filter: brightness(1.1);
`;

const FooterBottom = styled.div`
  border-top: 2px solid #FF0B55;
  padding-top: 20px;
  text-align: center;
  color: #CCCCCC;
  font-size: 0.85rem;
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 15px;
  margin-top: 10px;
`;

const SocialLink = styled.a`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  color: #CCCCCC;
  font-size: 0.9rem;
  text-decoration: none;
  transition: all 0.3s ease;
  
  &:hover {
    color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const Footer = () => {
  return (
    <FooterContainer>
      <FooterContent>
        <FooterTop>
                     <FooterLogo>
             <LogoImage src="/MOTOSPORTBLACK.png" alt="MOTOSPORT Logo" />
             <FooterText>
               Najlepsze ogłoszenia motoryzacyjne w jednym miejscu. 
               Znajdź swój wymarzony samochód, części lub usługi.
             </FooterText>
           </FooterLogo>
          
          <FooterSection>
            <FooterSectionTitle>Kategorie</FooterSectionTitle>
            <FooterLink to="/kategoria/samochody">Samochody</FooterLink>
            <FooterLink to="/kategoria/czesci">Części</FooterLink>
            <FooterLink to="/kategoria/akcesoria">Akcesoria</FooterLink>
            <FooterLink to="/kategoria/uslugi">Usługi</FooterLink>
          </FooterSection>
          
          <FooterSection>
            <FooterSectionTitle>Strona</FooterSectionTitle>
            <FooterLink to="/">Strona główna</FooterLink>
            <FooterLink to="/dodaj">Dodaj ogłoszenie</FooterLink>
            <FooterLink to="/events">Wydarzenia</FooterLink>
            <FooterLink to="/groups">Grupy</FooterLink>
            <FooterLink to="/watched">Obserwowane</FooterLink>
          </FooterSection>
          
          <FooterSection>
            <FooterSectionTitle>Konto</FooterSectionTitle>
            <FooterLink to="/login">Zaloguj się</FooterLink>
            <FooterLink to="/register">Zarejestruj się</FooterLink>
            <FooterLink to="/profile">Profil</FooterLink>
            <FooterLink to="/messages">Wiadomości</FooterLink>
            <FooterLink to="/my-listings">Moje ogłoszenia</FooterLink>
          </FooterSection>
          
          <FooterSection>
            <FooterSectionTitle>Kontakt</FooterSectionTitle>
            <FooterText>Email: kontakt@motosport.pl</FooterText>
            <FooterText>Telefon: +48 123 456 789</FooterText>
            <FooterText>Adres: Warszawa, Polska</FooterText>
          </FooterSection>
          
          <FooterSection>
            <FooterSectionTitle>Informacje</FooterSectionTitle>
            <FooterLink to="/reviews">Recenzje</FooterLink>
          </FooterSection>
        </FooterTop>
        
                <FooterBottom>
          <p>&copy; 2025 motosport marketplace. Wszystkie prawa zastrzeżone.</p>
        </FooterBottom>
      </FooterContent>
    </FooterContainer>
  );
};

export default Footer;
