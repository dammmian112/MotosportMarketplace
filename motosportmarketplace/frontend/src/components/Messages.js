import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';

const MessagesContainer = styled.div`
  height: calc(100vh - 200px);
  background: #000000;
  color: #FFFFFF;
  display: flex;
  max-width: 1400px;
  margin: 0 auto;
  margin-top: 120px;
  
  @media (max-width: 768px) {
    flex-direction: column;
    height: calc(100vh - 160px);
    margin-top: 100px;
    padding: 0 15px;
  }
`;

const Sidebar = styled.div`
  width: 450px;
  border-right: 3px solid #FFFFFF;
  display: flex;
  flex-direction: column;
  background: #000000;
  
  @media (max-width: 768px) {
    width: 100%;
    border-right: none;
    border-bottom: 3px solid #FFFFFF;
  }
`;

const SidebarHeader = styled.div`
  padding: 30px;
  border-bottom: 3px solid #FF0B55;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const HeaderTitle = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 900;
  font-style: normal;
  color: #FFFFFF;
  font-size: 2rem;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: -0.02em;
`;

const HeaderTabs = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const TabButtonsContainer = styled.div`
  display: flex;
  gap: 15px;
  align-items: center;
  flex: 1;
`;

const TabButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.$active ? '#FF0B55' : '#CCCCCC'};
  font-weight: ${props => props.$active ? '700' : '600'};
  font-family: "Inter", sans-serif;
  cursor: pointer;
  padding: 8px 0 15px 0;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  position: relative;
  line-height: 1.2;
  display: flex;
  align-items: center;
  
  &:hover {
    color: #FF0B55;
  }
  
  ${props => props.$active && `
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: #FF0B55;
    }
  `}
`;

const GlobalSearchButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.$active ? '#FF0B55' : '#CCCCCC'};
  font-weight: ${props => props.$active ? '700' : '600'};
  font-family: "Inter", sans-serif;
  cursor: pointer;
  padding: 8px 0 15px 0;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  position: relative;
  line-height: 1.2;
  
  &:hover {
    color: #FF0B55;
  }
`;

const SearchSection = styled.div`
  padding: 30px;
  border-bottom: 2px solid #333333;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const SearchResults = styled.div`
  margin-top: 20px;
  max-height: 250px;
  overflow-y: auto;
`;

const SearchResultItem = styled.div`
  display: flex;
  align-items: center;
  padding: 15px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  border: 2px solid transparent;
  
  &:hover {
    background: rgba(255, 11, 85, 0.1);
    border-color: #FF0B55;
  }
`;

const SearchResultAvatar = styled.img`
  width: 45px;
  height: 45px;
  object-fit: cover;
  margin-right: 15px;
  border: 2px solid #FFFFFF;
`;

const SearchResultInfo = styled.div`
  flex: 1;
`;

const SearchResultName = styled.div`
  color: #FFFFFF;
  font-weight: 700;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  margin-bottom: 4px;
`;

const SearchResultUsername = styled.div`
  color: #CCCCCC;
  font-size: 0.9rem;
  font-family: "Inter", sans-serif;
`;

const SendMessageButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 6px 12px;
  border: none;
  font-size: 0.8rem;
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
`;

const ConversationsList = styled.div`
  flex: 1;
  overflow-y: auto;
  max-height: calc(100vh - 300px);
  
  /* Custom scrollbar styling */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #333333;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #FF0B55;
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #FF0B55;
  }
`;

const UnreadIndicator = styled.div`
  width: 10px;
  height: 10px;
  background: #FF0B55;
  margin-left: 10px;
  flex-shrink: 0;
`;

const ConversationItem = styled.div`
  display: flex;
  align-items: center;
  padding: 20px 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${props => props.$active ? 'rgba(255, 11, 85, 0.15)' : props.$hasUnread ? 'rgba(255, 11, 85, 0.05)' : 'transparent'};
  border-left: ${props => props.$active ? '6px solid #FF0B55' : props.$hasUnread ? '4px solid #FF0B55' : '4px solid transparent'};
  min-height: 95px;
  max-height: 95px;
  overflow: hidden;
  
  &:hover {
    background: rgba(255, 11, 85, 0.1);
  }
`;

const Avatar = styled.img`
  width: 55px;
  height: 55px;
  object-fit: cover;
  margin-right: 20px;
  border: 2px solid ${props => props.$online ? '#4CAF50' : '#FFFFFF'};
`;

const ConversationInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const Username = styled.div`
  color: ${props => props.$hasUnread ? '#FF0B55' : '#FFFFFF'};
  font-weight: ${props => props.$hasUnread ? '700' : '600'};
  font-size: 1.1rem;
  font-family: "Inter", sans-serif;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
`;

const LastMessage = styled.div`
  font-size: 1rem;
  font-weight: ${props => props.$hasUnread ? '600' : '400'};
  font-family: "Inter", sans-serif;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #CCCCCC;
  max-width: 100%;
  white-space: nowrap;
  max-height: 1.2em;
  line-height: 1.2;
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #000000;
  
  @media (max-width: 768px) {
    min-height: 400px;
  }
`;

const ContentHeader = styled.div`
  padding: 30px;
  background: #000000;
  border-bottom: 3px solid #FF0B55;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const HeaderUserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;

const HeaderAvatar = styled.img`
  width: 40px;
  height: 40px;
  object-fit: cover;
  border: 2px solid #FF0B55;
`;

const ContentTitle = styled.h3`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  color: #FFFFFF;
  font-size: 1.5rem;
  margin: 0;
  cursor: pointer;
  transition: color 0.3s ease;
  text-transform: uppercase;
  letter-spacing: -0.01em;
  
  &:hover {
    color: #FF0B55;
  }
`;

const Timestamp = styled.span`
  color: #CCCCCC;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
`;

const ChatArea = styled.div`
  flex: 1;
  padding: 30px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-height: calc(100vh - 300px);
  
  /* Custom scrollbar styling */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
  }
  
  &::-webkit-scrollbar-thumb {
    background: #FF0B55;
    border-radius: 0;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #FFFFFF;
  }
`;

const MessageContainer = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
  
  ${props => props.$isOwn ? `
    align-items: flex-end;
  ` : `
    align-items: flex-start;
  `}
`;

const MessageBubble = styled.div`
  max-width: 70%;
  padding: 15px 20px;
  font-size: 1rem;
  line-height: 1.4;
  font-family: "Inter", sans-serif;
  margin-bottom: 6px;
  overflow-wrap: break-word;
  word-break: normal;
  
  ${props => props.$isOwn ? `
    background: #FF0B55;
    color: #FFFFFF;
  ` : `
    background: #111111;
    color: #FFFFFF;
    border: 2px solid #333333;
  `}
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const MessageBubbleAligned = styled.div`
  max-width: 70%;
  padding: 15px 20px;
  font-size: 1rem;
  line-height: 1.4;
  font-family: "Inter", sans-serif;
  margin-bottom: 6px;
  overflow-wrap: break-word;
  word-break: normal;
  
  ${props => props.$isOwn ? `
    background: #FF0B55;
    color: #FFFFFF;
    margin-right: 32px; /* 24px avatar + 8px gap - wyrównanie z wiadomościami z avatarem po prawej */
  ` : `
    background: #111111;
    color: #FFFFFF;
    border: 2px solid #333333;
    margin-left: 32px; /* 24px avatar + 8px gap - wyrównanie z wiadomościami z avatarem po lewej */
  `}
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const MessageBubbleWithAvatar = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 8px;
  max-width: 70%;
  margin-bottom: 6px;
  
  ${props => props.$isOwn ? `
    flex-direction: row-reverse;
  ` : `
    flex-direction: row;
  `}
  
  & ${MessageBubble} {
    margin-left: 0 !important;
    margin-right: 0 !important;
  }
`;

const SmallAvatar = styled.img`
  width: 24px;
  height: 24px;
  object-fit: cover;
  border: 1px solid #FF0B55;
  flex-shrink: 0;
`;

const MessageTime = styled.div`
  font-size: 0.8rem;
  color: #CCCCCC;
  margin-top: 6px;
  text-align: ${props => props.$isOwn ? 'right' : 'left'};
  padding: 0 10px;
  font-family: "Inter", sans-serif;
`;

const MessageGroup = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
  
  ${props => props.$isOwn ? `
    align-items: flex-end;
  ` : `
    align-items: flex-start;
  `}
`;

const GroupTime = styled.div`
  font-size: 0.8rem;
  color: #CCCCCC;
  margin-bottom: 10px;
  text-align: ${props => props.$isOwn ? 'right' : 'left'};
  padding: 0 10px;
  font-family: "Inter", sans-serif;
`;

const MessageInput = styled.div`
  padding: 30px;
  background: #000000;
  border-top: 3px solid #FF0B55;
  display: flex;
  gap: 15px;
  align-items: flex-end;
  flex-shrink: 0;
`;

const Input = styled.textarea`
  flex: 1;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  resize: none;
  min-height: 50px;
  max-height: 120px;
  overflow-y: auto;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &::placeholder {
    color: #CCCCCC;
  }
`;

const SendButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 15px;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 50px;
  min-width: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  align-self: flex-end;
  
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

const NoConversation = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #CCCCCC;
  text-align: center;
`;

const NoConversationIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 30px;
  color: #FFFFFF;
`;

const NoConversationText = styled.p`
  font-size: 1.3rem;
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  margin-bottom: 15px;
  color: #FFFFFF;
  text-transform: uppercase;
  letter-spacing: -0.01em;
`;

const NoConversationSubtext = styled.p`
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  color: #CCCCCC;
`;

const RequestItem = styled.div`
  display: flex;
  flex-direction: column;
  padding: 20px 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: transparent;
  border-left: 4px solid transparent;
  min-height: 120px;
  max-height: 120px;
  overflow: hidden;
  
  &:hover {
    background: rgba(255, 11, 85, 0.1);
  }
`;

const RequestContent = styled.div`
  font-size: 1rem;
  font-weight: 400;
  font-family: "Inter", sans-serif;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #CCCCCC;
  max-width: 100%;
  max-height: 2.4em;
  line-height: 1.2;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;

const RequestTopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
`;

const RequestUserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;

const RequestActions = styled.div`
  display: flex;
  gap: 15px;
  flex-shrink: 0;
  align-items: center;
`;

const RequestBottomRow = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const MessageCountBadge = styled.div`
  background: #FF0B55;
  color: #FFFFFF;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  font-family: "Inter", sans-serif;
  min-width: 18px;
  min-height: 18px;
  box-sizing: border-box;
  margin-left: 8px;
`;

const AcceptButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 8px 16px;
  border: none;
  font-size: 0.8rem;
  font-weight: 700;
  font-family: "Inter", sans-serif;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-sizing: border-box;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const RejectButton = styled.button`
  background: transparent;
  color: #FFFFFF;
  padding: 5px 13px;
  border: 3px solid #FFFFFF;
  font-size: 0.8rem;
  font-weight: 700;
  font-family: "Inter", sans-serif;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-sizing: border-box;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
  }
`;

const Messages = () => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const chatAreaRef = useRef(null);
  const [activeTab, setActiveTab] = useState('messages');
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [conversations, setConversations] = useState([]);
  const [messageRequests, setMessageRequests] = useState({ received: [], sent: [] });
  const [requestTab, setRequestTab] = useState('received');
  const [selectedRequest, setSelectedRequest] = useState(null);


  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [globalSearchResults, setGlobalSearchResults] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [unreadConversations, setUnreadConversations] = useState(new Set());

  // Funkcja do automatycznego przewijania na dół
  const scrollToBottom = () => {
    if (chatAreaRef.current) {
      chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight;
    }
  };

  // Automatyczne przewijanie po zmianie konwersacji lub wiadomości
  useEffect(() => {
    if (selectedConversation && selectedConversation.messages) {
      // Małe opóźnienie żeby DOM się zaktualizował
      setTimeout(scrollToBottom, 100);
    }
  }, [selectedConversation, selectedConversation?.messages]);

  // Sprawdź czy przekierowano z targetUserId
  useEffect(() => {
    if (location.state?.targetUserId) {
      const targetUserId = location.state.targetUserId;

      // Pobierz dane użytkownika z API
      const fetchUserData = async () => {
        try {
          const response = await fetch(`/api/user/${targetUserId}`);
          if (response.ok) {
            const userData = await response.json();

            // Sprawdź czy konwersacja już istnieje
            const existingConversation = conversations.find(conv => conv.user._id === targetUserId);

            if (!existingConversation) {
              // Utwórz nową konwersację z rzeczywistymi danymi użytkownika
              const newConversation = {
                id: Date.now(),
                user: userData,
                lastMessage: 'Rozpocznij konwersację',
                timestamp: 'Teraz',
                messages: []
              };

              setConversations(prev => [newConversation, ...prev]);
              setSelectedConversation(newConversation);
              setActiveTab('messages');
            } else {
              // Wybierz istniejącą konwersację
              setSelectedConversation(existingConversation);
              setActiveTab('messages');
            }
          }
        } catch (error) {
          console.error('Błąd podczas pobierania danych użytkownika:', error);
        }
      };

      fetchUserData();

      // Wyczyść state po użyciu
      navigate('/messages', { replace: true });
    }
  }, [location.state, navigate, conversations]);

  // Pobierz konwersacje z API
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch('/api/messages/conversations', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setConversations(data);

          // Aktualizuj stan nieprzeczytanych konwersacji na podstawie danych z API
          const unreadSet = new Set();
          data.forEach(conversation => {
            if (conversation.hasUnreadMessages) {
              unreadSet.add(conversation.id);
            }
          });
          setUnreadConversations(unreadSet);
        }
      } catch (error) {
        console.error('Błąd podczas pobierania konwersacji:', error);
      }
    };

    if (isAuthenticated) {
      fetchConversations();

      // Odświeżaj konwersacje co 3 sekundy, żeby nowe wiadomości były widoczne
      const interval = setInterval(fetchConversations, 3000);

      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // Pobierz prośby o wiadomości
  useEffect(() => {
    const fetchMessageRequests = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch('/api/messages/requests', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setMessageRequests(data);
        }
      } catch (error) {
        console.error('Błąd podczas pobierania próśb:', error);
      }
    };

    if (isAuthenticated) {
      fetchMessageRequests();

      // Odświeżaj prośby co 3 sekundy
      const interval = setInterval(fetchMessageRequests, 3000);

      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // Nasłuchiwanie na nowe wiadomości (dla użytkownika który je otrzymuje)
  useEffect(() => {
    const handleNewMessage = () => {
      // Odśwież konwersacje gdy otrzymano nową wiadomość
      const fetchConversations = async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) return;

          const response = await fetch('/api/messages/conversations', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const data = await response.json();
            setConversations(data);

            // Aktualizuj stan nieprzeczytanych konwersacji
            const unreadSet = new Set();
            data.forEach(conversation => {
              if (conversation.hasUnreadMessages) {
                unreadSet.add(conversation.id);
              }
            });
            setUnreadConversations(unreadSet);
          }
        } catch (error) {
          console.error('Błąd podczas pobierania konwersacji:', error);
        }
      };

      fetchConversations();
    };

    // Nasłuchuj na zdarzenie nowej wiadomości
    window.addEventListener('newMessage', handleNewMessage);
    return () => window.removeEventListener('newMessage', handleNewMessage);
  }, []);

  // Dodatkowe odświeżanie konwersacji co 2 sekundy dla lepszej responsywności
  useEffect(() => {
    if (!isAuthenticated) return;

    const quickRefresh = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch('/api/messages/conversations', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();

          // Sprawdź czy są nowe nieprzeczytane konwersacje
          const newUnreadSet = new Set();
          data.forEach(conversation => {
            if (conversation.hasUnreadMessages) {
              newUnreadSet.add(conversation.id);
            }
          });

          // Aktualizuj tylko jeśli są zmiany
          setUnreadConversations(prev => {
            if (prev.size !== newUnreadSet.size ||
              !Array.from(prev).every(id => newUnreadSet.has(id))) {
              return newUnreadSet;
            }
            return prev;
          });

          // Aktualizuj konwersacje tylko jeśli są nowe
          setConversations(prev => {
            if (prev.length !== data.length) {
              return data;
            }
            return prev;
          });
        }
      } catch (error) {
        console.error('Błąd podczas szybkiego odświeżania:', error);
      }
    };

    const interval = setInterval(quickRefresh, 2000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';

    // Jeśli to string ISO, przekonwertuj na Date
    if (typeof timestamp === 'string') {
      try {
        const date = new Date(timestamp);
        if (isNaN(date.getTime())) return timestamp; // Jeśli nie można sparsować, zwróć oryginalny string

        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Teraz';
        if (minutes < 60) return `${minutes} min temu`;
        if (hours < 24) return `${hours} godz. temu`;
        if (days < 7) return `${days} dni temu`;

        return date.toLocaleDateString('pl-PL', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });
      } catch (error) {
        return timestamp; // Jeśli błąd parsowania, zwróć oryginalny string
      }
    }

    // Jeśli to obiekt Date, sformatuj
    if (timestamp instanceof Date) {
      const now = new Date();
      const diff = now - timestamp;
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return 'Teraz';
      if (minutes < 60) return `${minutes} min temu`;
      if (hours < 24) return `${hours} godz. temu`;
      if (days < 7) return `${days} dni temu`;

      return timestamp.toLocaleDateString('pl-PL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }

    return '';
  };

  // Funkcja do grupowania wiadomości
  const groupMessages = (messages) => {
    if (!messages || messages.length === 0) return [];

    const groups = [];
    let currentGroup = null;

    messages.forEach((message, index) => {
      const messageTime = typeof message.timestamp === 'string'
        ? new Date(message.timestamp)
        : message.timestamp;

      // Jeśli to pierwsza wiadomość lub wiadomość od innego użytkownika
      if (!currentGroup || currentGroup.isOwn !== message.isOwn) {
        currentGroup = {
          isOwn: message.isOwn,
          messages: [message],
          timestamp: messageTime,
          formattedTime: formatTimestamp(messageTime)
        };
        groups.push(currentGroup);
      } else {
        // Sprawdź czy wiadomości są w tym samym przedziale czasowym (5 minut)
        const timeDiff = Math.abs(messageTime - currentGroup.timestamp);
        const fiveMinutes = 5 * 60 * 1000; // 5 minut w milisekundach

        if (timeDiff <= fiveMinutes) {
          // Dodaj do istniejącej grupy
          currentGroup.messages.push(message);
        } else {
          // Utwórz nową grupę
          currentGroup = {
            isOwn: message.isOwn,
            messages: [message],
            timestamp: messageTime,
            formattedTime: formatTimestamp(messageTime)
          };
          groups.push(currentGroup);
        }
      }
    });

    return groups;
  };

  const handleGlobalSearch = () => {
    setShowGlobalSearch(!showGlobalSearch);
    if (!showGlobalSearch) {
      setGlobalSearchQuery('');
      setGlobalSearchResults([]);
    }
  };

  const handleGlobalSearchInput = async (query) => {

    setGlobalSearchQuery(query);

    if (query.trim().length < 2) {
      setGlobalSearchResults([]);
      return;
    }

    setSearchingUsers(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return;
      }

      const response = await fetch(`/api/users/search?q=${encodeURIComponent(query.trim())}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const users = await response.json();
        // Filtruj użytkowników, którzy nie są w konwersacjach
        const filteredUsers = users.filter(user =>
          !conversations.some(conv => conv.user._id === user._id)
        );

        setGlobalSearchResults(filteredUsers);
      } else {
        console.error('Search response not ok:', response.status);
        const errorText = await response.text();
        console.error('Error text:', errorText);
      }
    } catch (error) {
      console.error('Błąd podczas wyszukiwania użytkowników:', error);
    } finally {
      setSearchingUsers(false);
    }
  };

  const handleSendMessageRequest = async (receiverId, content) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('/api/messages/request', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          receiverId: receiverId,
          content: content
        })
      });

      if (response.ok) {
        setSearchQuery('');
        setSearchResults([]);

        // Odśwież listę próśb jeśli jesteśmy na zakładce próśb
        if (activeTab === 'requests') {
          const requestsResponse = await fetch('/api/messages/requests', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (requestsResponse.ok) {
            const updatedRequests = await requestsResponse.json();
            setMessageRequests(updatedRequests);
          }
        }
      }
    } catch (error) {
      console.error('Błąd podczas wysyłania prośby:', error);
    }
  };

  const handleAcceptRequest = async (messageId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`/api/messages/accept-request/${messageId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Odśwież listę próśb
        const requestsResponse = await fetch('/api/messages/requests', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (requestsResponse.ok) {
          const updatedRequests = await requestsResponse.json();
          setMessageRequests(updatedRequests);
        }

        // Odśwież konwersacje, żeby pokazać zaakceptowane wiadomości
        const conversationsResponse = await fetch('/api/messages/conversations', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (conversationsResponse.ok) {
          const updatedConversations = await conversationsResponse.json();
          setConversations(updatedConversations);
        }

        // Wyczyść wybraną prośbę
        setSelectedRequest(null);
      }
    } catch (error) {
      console.error('Błąd podczas akceptacji prośby:', error);
    }
  };

  const handleRequestClick = (request) => {
    setSelectedRequest(request);
    setSelectedConversation(null);
  };

  const handleRejectRequest = async (messageId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`/api/messages/reject-request/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Odśwież listę próśb
        const requestsResponse = await fetch('/api/messages/requests', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (requestsResponse.ok) {
          const updatedRequests = await requestsResponse.json();
          setMessageRequests(updatedRequests);
        }

        // Wyczyść wybraną prośbę
        setSelectedRequest(null);
      }
    } catch (error) {
      console.error('Błąd podczas odrzucania prośby:', error);
    }
  };

  // Usunięte niepotrzebne sekcje - prośby o wiadomości i globalna wyszukiwarka
  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setSearchResults([]);
      return;
    }

    // Wyszukuj tylko w istniejących konwersacjach
    const filtered = conversations.filter(conversation =>
      conversation.user.firstName.toLowerCase().includes(query.toLowerCase()) ||
      conversation.user.lastName.toLowerCase().includes(query.toLowerCase()) ||
      conversation.user.username.toLowerCase().includes(query.toLowerCase()) ||
      conversation.lastMessage.toLowerCase().includes(query.toLowerCase())
    );

    setSearchResults(filtered.map(conv => conv.user));
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      // Sprawdź czy to tymczasowa konwersacja (z temp- ID)
      if (selectedConversation.id.startsWith('temp-')) {
        // Wyślij prośbę o wiadomość
        const response = await fetch('/api/messages/request', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            receiverId: selectedConversation.user._id,
            content: newMessage.trim()
          })
        });

        if (response.ok) {
          const data = await response.json();
          setNewMessage('');
          // Wyczyść wybraną konwersację
          setSelectedConversation(null);
        } else {
          alert('Błąd podczas wysyłania prośby o wiadomość');
        }
        return;
      }

      // Normalne wysyłanie wiadomości do istniejącej konwersacji
      const response = await fetch('/api/messages/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          receiverId: selectedConversation.user._id,
          content: newMessage.trim()
        })
      });

      if (response.ok) {
        const sentMessage = await response.json();

        // Aktualizuj konwersacje
        setConversations(prev =>
          prev.map(conv =>
            conv.id === selectedConversation.id
              ? {
                ...conv,
                messages: [...conv.messages, sentMessage],
                lastMessage: newMessage.trim(),
                timestamp: 'Teraz'
              }
              : conv
          )
        );

        // Aktualizuj wybraną konwersację
        setSelectedConversation(prev => ({
          ...prev,
          messages: [...prev.messages, sentMessage],
          lastMessage: newMessage.trim(),
          timestamp: 'Teraz'
        }));

        setNewMessage('');

        // Przewiń na dół po wysłaniu wiadomości
        setTimeout(scrollToBottom, 100);

        // Dodaj konwersację do listy nieprzeczytanych dla odbiorcy
        // (to będzie widoczne gdy odbiorca odświeży listę konwersacji)

        // Wyślij zdarzenie o nowej wiadomości (dla odbiorcy)
        window.dispatchEvent(new Event('newMessage'));
      }
    } catch (error) {
      console.error('Błąd podczas wysyłania wiadomości:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleUserProfileClick = (userId) => {
    navigate(`/user/${userId}`);
  };



  if (!isAuthenticated) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#000000',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 0 80px'
      }}>
        <div style={{
          maxWidth: '600px',
          margin: '0 auto',
          background: '#000000',
          padding: '60px',
          border: '3px solid #FFFFFF',
          textAlign: 'center'
        }}>
          <div style={{
            marginBottom: '30px',
            display: 'flex',
            justifyContent: 'center'
          }}>
            <img
              src="/lock_icon.png"
              alt="Dostęp zabroniony"
              style={{
                width: '64px',
                height: '64px'
              }}
            />
          </div>
          <h1 style={{
            fontFamily: '"Montserrat", sans-serif',
            fontWeight: '900',
            fontSize: '3rem',
            color: '#FFFFFF',
            marginBottom: '30px',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em'
          }}>
            Dostęp zabroniony
          </h1>
          <p style={{
            fontSize: '1.3rem',
            fontFamily: '"Inter", sans-serif',
            color: '#CCCCCC',
            marginBottom: '40px'
          }}>
            Musisz być zalogowany, aby zobaczyć wiadomości.
          </p>
          <button
            onClick={() => window.location.href = '/login'}
            style={{
              fontFamily: '"Inter", sans-serif',
              fontWeight: '700',
              padding: '20px 40px',
              fontSize: '1.1rem',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              background: '#FF0B55',
              color: '#FFFFFF'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#FFFFFF';
              e.target.style.color = '#FF0B55';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = '#FF0B55';
              e.target.style.color = '#FFFFFF';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            Zaloguj się
          </button>
        </div>
      </div>
    );
  }

  return (
    <MessagesContainer>
      <Sidebar>
        <SidebarHeader>
          <HeaderTitle>Wiadomości</HeaderTitle>
          <HeaderTabs>
            <TabButtonsContainer>
              <TabButton
                $active={activeTab === 'messages'}
                onClick={() => setActiveTab('messages')}
              >
                Wiadomości
              </TabButton>
              <TabButton
                $active={activeTab === 'requests'}
                onClick={() => setActiveTab('requests')}
              >
                <span>Prośby</span>
                {messageRequests.received && messageRequests.received.length > 0 && (
                  <span style={{ marginLeft: '8px', fontWeight: '700', color: '#FF0B55' }}>
                    ({messageRequests.received.length})
                  </span>
                )}
              </TabButton>
              <GlobalSearchButton
                $active={showGlobalSearch}
                onClick={handleGlobalSearch}
              >
                Znajdź użytkownika
              </GlobalSearchButton>
            </TabButtonsContainer>
          </HeaderTabs>
        </SidebarHeader>

        {showGlobalSearch && (
          <SearchSection>
            <SearchInput
              type="text"
              placeholder="Wyszukaj użytkowników..."
              value={globalSearchQuery}
              onChange={(e) => handleGlobalSearchInput(e.target.value)}
            />
            {searchingUsers && (
              <div style={{ padding: '10px', textAlign: 'center', color: 'var(--color-text-light)' }}>
                Wyszukiwanie...
              </div>
            )}
            {globalSearchResults.length > 0 && (
              <SearchResults>
                {globalSearchResults.map((user) => (
                  <SearchResultItem key={user._id}>
                    <SearchResultAvatar
                      src={user.profileImage ? (user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5001/uploads/${user.profileImage}`) : '/default-avatar.png'}
                      alt={`${user.firstName} ${user.lastName}`}
                      onError={(e) => {
                        e.target.src = '/default-avatar.png';
                      }}
                    />
                    <SearchResultInfo>
                      <SearchResultName>{user.firstName} {user.lastName}</SearchResultName>
                      <SearchResultUsername>@{user.username}</SearchResultUsername>
                    </SearchResultInfo>
                    <SendMessageButton onClick={() => {
                      // Zamiast prompt, przekieruj do czatu z tym użytkownikiem
                      setSelectedConversation({
                        id: `temp-${user._id}`,
                        user: user,
                        messages: [],
                        lastMessage: '',
                        timestamp: 'Teraz'
                      });
                      setActiveTab('messages');
                      setShowGlobalSearch(false);
                      setGlobalSearchQuery('');
                      setGlobalSearchResults([]);
                    }}>
                      Wyślij wiadomość
                    </SendMessageButton>
                  </SearchResultItem>
                ))}
              </SearchResults>
            )}
          </SearchSection>
        )}

        {!showGlobalSearch && (
          <SearchSection>
            <SearchInput
              type="text"
              placeholder="Wyszukaj w konwersacjach..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {searchResults.length > 0 && (
              <SearchResults>
                {searchResults.map((user) => (
                  <SearchResultItem key={user.id}>
                    <SearchResultAvatar
                      src="/default-avatar.png"
                      alt={`${user.firstName} ${user.lastName}`}
                      onError={(e) => {
                        e.target.src = '/default-avatar.png';
                      }}
                    />
                    <SearchResultInfo>
                      <SearchResultName>{user.firstName} {user.lastName}</SearchResultName>
                      <SearchResultUsername>@{user.username}</SearchResultUsername>
                    </SearchResultInfo>
                    <SendMessageButton onClick={() => {
                      // Przekieruj do czatu z tym użytkownikiem
                      setSelectedConversation({
                        id: `temp-${user._id}`,
                        user: user,
                        messages: [],
                        lastMessage: '',
                        timestamp: 'Teraz'
                      });
                      setActiveTab('messages');
                    }}>
                      Wyślij wiadomość
                    </SendMessageButton>
                  </SearchResultItem>
                ))}
              </SearchResults>
            )}
          </SearchSection>
        )}

        {activeTab === 'requests' && (
          <ConversationsList>
            {/* Zakładki dla próśb */}
            <div style={{ display: 'flex', marginBottom: '10px', borderBottom: '1px solid #333' }}>
              <TabButton
                $active={requestTab === 'received'}
                onClick={() => setRequestTab('received')}
                style={{ marginRight: '10px', marginBottom: '0' }}
              >
                Oczekujące
                {messageRequests.received && messageRequests.received.length > 0 && (
                  <span style={{ marginLeft: '8px', fontWeight: '700', color: '#FF0B55' }}>
                    ({messageRequests.received.length})
                  </span>
                )}
              </TabButton>
              <TabButton
                $active={requestTab === 'sent'}
                onClick={() => setRequestTab('sent')}
                style={{ marginBottom: '0' }}
              >
                Wysłane
                {messageRequests.sent && messageRequests.sent.length > 0 && (
                  <span style={{ marginLeft: '8px', fontWeight: '700', color: '#FF0B55' }}>
                    ({messageRequests.sent.length})
                  </span>
                )}
              </TabButton>
            </div>

            {/* Wyświetlanie próśb */}
            {requestTab === 'received' ? (
              messageRequests.received && messageRequests.received.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-light)' }}>
                  Brak oczekujących próśb
                </div>
              ) : (
                messageRequests.received && messageRequests.received.map((request) => (
                  <RequestItem key={request.id} onClick={() => handleRequestClick(request)}>
                    <RequestTopRow>
                      <RequestUserInfo>
                        <Avatar
                          src={request.sender.profileImage ? (request.sender.profileImage.startsWith('http') ? request.sender.profileImage : `http://localhost:5001/uploads/${request.sender.profileImage}`) : '/default-avatar.png'}
                          alt={`${request.sender.firstName} ${request.sender.lastName}`}
                          onError={(e) => {
                            e.target.src = '/default-avatar.png';
                          }}
                        />
                        <Username>
                          {request.sender.firstName} {request.sender.lastName}
                        </Username>
                      </RequestUserInfo>
                      <RequestActions onClick={(e) => e.stopPropagation()}>
                        <AcceptButton onClick={() => handleAcceptRequest(request.id)}>
                          Akceptuj
                        </AcceptButton>
                        <RejectButton onClick={() => handleRejectRequest(request.id)}>
                          Odrzuć
                        </RejectButton>
                      </RequestActions>
                    </RequestTopRow>

                    <RequestBottomRow>
                      <RequestContent>
                        {request.text}
                      </RequestContent>
                      {request.messageCount > 1 && (
                        <MessageCountBadge>{request.messageCount}</MessageCountBadge>
                      )}
                    </RequestBottomRow>
                  </RequestItem>
                ))
              )
            ) : (
              messageRequests.sent && messageRequests.sent.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-light)' }}>
                  Brak wysłanych próśb
                </div>
              ) : (
                messageRequests.sent && messageRequests.sent.map((request) => (
                  <RequestItem key={request.id} onClick={() => handleRequestClick(request)}>
                    <RequestTopRow>
                      <RequestUserInfo>
                        <Avatar
                          src={request.receiver.profileImage ? (request.receiver.profileImage.startsWith('http') ? request.receiver.profileImage : `http://localhost:5001/uploads/${request.receiver.profileImage}`) : '/default-avatar.png'}
                          alt={`${request.receiver.firstName} ${request.receiver.lastName}`}
                          onError={(e) => {
                            e.target.src = '/default-avatar.png';
                          }}
                        />
                        <Username>
                          {request.receiver.firstName} {request.receiver.lastName}
                        </Username>
                      </RequestUserInfo>
                      <RequestActions onClick={(e) => e.stopPropagation()}>
                        <div style={{ color: '#999', fontSize: '0.8rem' }}>
                          Oczekuje na odpowiedź
                        </div>
                      </RequestActions>
                    </RequestTopRow>

                    <RequestBottomRow>
                      <RequestContent>
                        {request.text}
                      </RequestContent>
                      {request.messageCount > 1 && (
                        <MessageCountBadge>{request.messageCount}</MessageCountBadge>
                      )}
                    </RequestBottomRow>
                  </RequestItem>
                ))
              )
            )}
          </ConversationsList>
        )}

        {activeTab === 'messages' && (
          <ConversationsList>
            {conversations.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-light)' }}>
                Brak wiadomości
              </div>
            ) : (
              conversations.map((conversation) => (
                <ConversationItem
                  key={conversation.id}
                  $active={selectedConversation?.id === conversation.id}
                  $hasUnread={unreadConversations.has(conversation.id)}
                  onClick={async () => {
                    setSelectedConversation(conversation);

                    // Pobierz wiadomości dla tej konwersacji
                    try {
                      const token = localStorage.getItem('token');
                      if (!token) return;

                      const response = await fetch(`/api/messages/conversation/${conversation.user._id}`, {
                        headers: {
                          'Authorization': `Bearer ${token}`,
                          'Content-Type': 'application/json'
                        }
                      });

                      if (response.ok) {
                        const messages = await response.json();

                        // Aktualizuj konwersację z wiadomościami
                        const updatedConversation = {
                          ...conversation,
                          messages: messages,
                          hasUnreadMessages: false
                        };

                        setSelectedConversation(updatedConversation);

                        // Oznacz wiadomości jako przeczytane
                        await fetch(`/api/messages/read/${conversation.user._id}`, {
                          method: 'PUT',
                          headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                          }
                        });

                        // Odśwież konwersacje z API, aby upewnić się, że stan jest zsynchronizowany
                        const conversationsResponse = await fetch('/api/messages/conversations', {
                          headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                          }
                        });

                        if (conversationsResponse.ok) {
                          const updatedConversationsData = await conversationsResponse.json();
                          setConversations(updatedConversationsData);

                          // Aktualizuj stan nieprzeczytanych konwersacji
                          const newUnreadSet = new Set();
                          updatedConversationsData.forEach(conv => {
                            if (conv.hasUnreadMessages) {
                              newUnreadSet.add(conv.id);
                            }
                          });
                          setUnreadConversations(newUnreadSet);
                        }

                        // Wyślij zdarzenie o przeczytaniu wiadomości natychmiast
                        window.dispatchEvent(new Event('messageRead'));
                      }
                    } catch (error) {
                      console.error('Błąd podczas pobierania wiadomości:', error);
                    }
                  }}
                >
                  <Avatar
                    src={conversation.user.profileImage ? (conversation.user.profileImage.startsWith('http') ? conversation.user.profileImage : `http://localhost:5001/uploads/${conversation.user.profileImage}`) : '/default-avatar.png'}
                    alt={`${conversation.user.firstName} ${conversation.user.lastName}`}
                    $online={conversation.user.online}
                    onError={(e) => {
                      e.target.src = '/default-avatar.png';
                    }}
                  />
                  <ConversationInfo>
                    <Username $hasUnread={unreadConversations.has(conversation.id)}>
                      {conversation.user.firstName} {conversation.user.lastName}
                      {conversation.unreadCount > 0 && (
                        <MessageCountBadge>{conversation.unreadCount}</MessageCountBadge>
                      )}
                    </Username>
                    <LastMessage $hasUnread={unreadConversations.has(conversation.id)}>
                      {conversation.lastMessage}
                    </LastMessage>
                  </ConversationInfo>
                </ConversationItem>
              ))
            )}
          </ConversationsList>
        )}
      </Sidebar>

      <MainContent>
        {selectedConversation ? (
          <>
            <ContentHeader>
              <HeaderUserInfo>
                <HeaderAvatar
                  src={selectedConversation.user.profileImage ? (selectedConversation.user.profileImage.startsWith('http') ? selectedConversation.user.profileImage : `http://localhost:5001/uploads/${selectedConversation.user.profileImage}`) : '/default-avatar.png'}
                  alt={`${selectedConversation.user.firstName} ${selectedConversation.user.lastName}`}
                  onError={(e) => {
                    e.target.src = '/default-avatar.png';
                  }}
                />
                <ContentTitle onClick={() => handleUserProfileClick(selectedConversation.user._id)}>
                  {selectedConversation.user.firstName} {selectedConversation.user.lastName}
                </ContentTitle>
              </HeaderUserInfo>
              <Timestamp>{formatTimestamp(selectedConversation.timestamp)}</Timestamp>
            </ContentHeader>

            <ChatArea ref={chatAreaRef}>
              {groupMessages(selectedConversation.messages).map((group, groupIndex) => (
                <MessageGroup key={groupIndex} $isOwn={group.isOwn}>
                  <GroupTime $isOwn={group.isOwn}>
                    {group.formattedTime}
                  </GroupTime>
                  {group.messages.map((message, messageIndex) => {
                    const isLastMessage = messageIndex === group.messages.length - 1;
                    const avatarSrc = group.isOwn
                      ? (user?.profileImage ? (user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5001/uploads/${user.profileImage}`) : '/default-avatar.png')
                      : (selectedConversation.user.profileImage ? (selectedConversation.user.profileImage.startsWith('http') ? selectedConversation.user.profileImage : `http://localhost:5001/uploads/${selectedConversation.user.profileImage}`) : '/default-avatar.png');

                    if (isLastMessage) {
                      return (
                        <MessageBubbleWithAvatar key={message.id} $isOwn={message.isOwn}>
                          <SmallAvatar
                            src={avatarSrc}
                            alt={group.isOwn ? 'Ty' : `${selectedConversation.user.firstName} ${selectedConversation.user.lastName}`}
                            onError={(e) => {
                              e.target.src = '/default-avatar.png';
                            }}
                          />
                          <MessageBubble $isOwn={message.isOwn}>
                            {message.text}
                          </MessageBubble>
                        </MessageBubbleWithAvatar>
                      );
                    } else {
                      return (
                        <MessageBubbleAligned key={message.id} $isOwn={message.isOwn}>
                          {message.text}
                        </MessageBubbleAligned>
                      );
                    }
                  })}
                </MessageGroup>
              ))}
            </ChatArea>

            <MessageInput>
              <Input
                placeholder="Napisz wiadomość..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                rows={1}
              />
              <SendButton
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
              >
                ➤
              </SendButton>
            </MessageInput>
          </>
        ) : selectedRequest ? (
          <>
            <ContentHeader>
              <HeaderUserInfo>
                <HeaderAvatar
                  src={selectedRequest.sender.profileImage ? (selectedRequest.sender.profileImage.startsWith('http') ? selectedRequest.sender.profileImage : `http://localhost:5001/uploads/${selectedRequest.sender.profileImage}`) : '/default-avatar.png'}
                  alt={`${selectedRequest.sender.firstName} ${selectedRequest.sender.lastName}`}
                  onError={(e) => {
                    e.target.src = '/default-avatar.png';
                  }}
                />
                <ContentTitle onClick={() => handleUserProfileClick(selectedRequest.sender._id)}>
                  {selectedRequest.sender.firstName} {selectedRequest.sender.lastName}
                </ContentTitle>
              </HeaderUserInfo>
              <Timestamp>Prośba o wiadomość</Timestamp>
            </ContentHeader>

            <ChatArea>
              {selectedRequest.allMessages && selectedRequest.allMessages.length > 0 ? (
                (() => {
                  // Przygotuj dane w formacie dla groupMessages
                  const formattedMessages = selectedRequest.allMessages.map(message => ({
                    id: message.timestamp, // użyj timestamp jako ID
                    text: message.content,
                    timestamp: message.timestamp,
                    isOwn: message.senderId === user?._id
                  }));

                  // Użyj funkcji groupMessages
                  const groupedMessages = groupMessages(formattedMessages);

                  return groupedMessages.map((group, groupIndex) => (
                    <MessageGroup key={groupIndex} $isOwn={group.isOwn}>
                      <GroupTime $isOwn={group.isOwn}>
                        {group.formattedTime}
                      </GroupTime>
                      {group.messages.map((message, messageIndex) => {
                        const isLastMessage = messageIndex === group.messages.length - 1;
                        const avatarSrc = group.isOwn
                          ? (user?.profileImage ? (user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5001/uploads/${user.profileImage}`) : '/default-avatar.png')
                          : (selectedRequest.sender.profileImage ? (selectedRequest.sender.profileImage.startsWith('http') ? selectedRequest.sender.profileImage : `http://localhost:5001/uploads/${selectedRequest.sender.profileImage}`) : '/default-avatar.png');

                        if (isLastMessage) {
                          return (
                            <MessageBubbleWithAvatar key={message.id} $isOwn={message.isOwn}>
                              <SmallAvatar
                                src={avatarSrc}
                                alt={group.isOwn ? 'Ty' : `${selectedRequest.sender.firstName} ${selectedRequest.sender.lastName}`}
                                onError={(e) => {
                                  e.target.src = '/default-avatar.png';
                                }}
                              />
                              <MessageBubble $isOwn={message.isOwn}>
                                {message.text}
                              </MessageBubble>
                            </MessageBubbleWithAvatar>
                          );
                        } else {
                          return (
                            <MessageBubbleAligned key={message.id} $isOwn={message.isOwn}>
                              {message.text}
                            </MessageBubbleAligned>
                          );
                        }
                      })}
                    </MessageGroup>
                  ));
                })()
              ) : (
                <MessageGroup $isOwn={false}>
                  <GroupTime $isOwn={false}>
                    {formatTimestamp(selectedRequest.timestamp)}
                  </GroupTime>
                  <MessageBubbleWithAvatar $isOwn={false}>
                    <SmallAvatar
                      src={selectedRequest.sender.profileImage ? (selectedRequest.sender.profileImage.startsWith('http') ? selectedRequest.sender.profileImage : `http://localhost:5001/uploads/${selectedRequest.sender.profileImage}`) : '/default-avatar.png'}
                      alt={`${selectedRequest.sender.firstName} ${selectedRequest.sender.lastName}`}
                      onError={(e) => {
                        e.target.src = '/default-avatar.png';
                      }}
                    />
                    <MessageBubble $isOwn={false}>
                      {selectedRequest.text}
                    </MessageBubble>
                  </MessageBubbleWithAvatar>
                </MessageGroup>
              )}
            </ChatArea>

            <MessageInput>
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-light)' }}>
                Kliknij "Akceptuj" w liście próśb, aby rozpocząć konwersację
              </div>
            </MessageInput>
          </>
        ) : (
          <NoConversation>
            <NoConversationIcon>
              <img src="/conversation_bubble_icon.png" alt="Wiadomości" style={{ width: '96px', height: '96px' }} />
            </NoConversationIcon>
            <NoConversationText>Twoje wiadomości</NoConversationText>
            <NoConversationSubtext>
              Wybierz konwersację lub prośbę, aby rozpocząć czat
            </NoConversationSubtext>
          </NoConversation>
        )}
      </MainContent>
    </MessagesContainer>
  );
};

export default Messages;
