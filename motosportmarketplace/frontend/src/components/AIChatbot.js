import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ChatbotContainer = styled.div`
  position: fixed;
  bottom: 20px;
  right: 0;
  z-index: 1000;
  font-family: "Inter", sans-serif;
`;

const ChatButton = styled.button`
  width: 50px;
  height: 200px;
  background: #FF0B55;
  border: 3px solid #FFFFFF;
  border-right: none;
  color: #FFFFFF;
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 900;
  font-style: normal;
  font-size: 16px;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: -4px 0 15px rgba(255, 11, 85, 0.4);
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  padding: 0;
  writing-mode: vertical-rl;
  text-orientation: mixed;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateX(-8px);
    box-shadow: -8px 0 25px rgba(255, 11, 85, 0.6);
  }
  
  @media (max-width: 768px) {
    width: 40px;
    height: 150px;
    font-size: 14px;
  }
`;

const ChatWindow = styled.div`
  position: absolute;
  bottom: 0;
  right: 50px;
  width: 400px;
  height: 600px;
  background: #000000;
  border: 3px solid #FFFFFF;
  display: flex;
  flex-direction: column;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  
  @keyframes slideInRight {
    from {
      transform: translateX(100%) scale(0.95);
      opacity: 0;
    }
    to {
      transform: translateX(0) scale(1);
      opacity: 1;
    }
  }
  
  @media (max-width: 768px) {
    width: calc(100vw - 40px);
    height: calc(100vh - 100px);
    bottom: 0;
    right: 40px;
    left: auto;
  }
`;

const ChatHeader = styled.div`
  background: linear-gradient(135deg, #FF0B55 0%, #ff1f6b 100%);
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 3px solid #FFFFFF;
  box-shadow: 0 2px 10px rgba(255, 11, 85, 0.3);
`;

const ChatTitle = styled.h3`
  color: #FFFFFF;
  margin: 0;
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 900;
  font-style: normal;
  font-size: 1.2rem;
  text-transform: uppercase;
  letter-spacing: -0.02em;
`;

const CloseButton = styled.button`
  background: transparent;
  border: 2px solid #FFFFFF;
  color: #FFFFFF;
  width: 30px;
  height: 30px;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
  }
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  background: linear-gradient(to bottom, #0a0a0a 0%, #000000 100%);
  
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #111111;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #FF0B55;
    
    &:hover {
      background: #ff1f6b;
    }
  }
`;

const Message = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-width: 80%;
  ${props => props.$isUser ? 'align-self: flex-end;' : 'align-self: flex-start;'}
`;

const MessageBubble = styled.div`
  padding: 12px 16px;
  background: ${props => props.$isUser ? '#FF0B55' : '#1a1a1a'};
  color: #FFFFFF;
  border: 2px solid ${props => props.$isUser ? '#FF0B55' : '#333333'};
  font-size: 0.95rem;
  line-height: 1.5;
  white-space: pre-wrap;
  word-wrap: break-word;
  box-shadow: ${props => props.$isUser ? '0 2px 8px rgba(255, 11, 85, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.3)'};
  animation: messageSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  
  @keyframes messageSlideIn {
    from {
      opacity: 0;
      transform: translateY(15px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
`;

const MessageTime = styled.span`
  font-size: 0.75rem;
  color: #CCCCCC;
  ${props => props.$isUser ? 'text-align: right;' : 'text-align: left;'}
`;

const SuggestionCard = styled.div`
  margin-top: 10px;
  padding: 15px;
  background: linear-gradient(135deg, #1a1a1a 0%, #111111 100%);
  border: 2px solid #FF0B55;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(255, 11, 85, 0.2);
  display: flex;
  flex-direction: column;
  gap: 10px;
  
  &:hover {
    background: linear-gradient(135deg, #222222 0%, #1a1a1a 100%);
    border-color: #FFFFFF;
    transform: translateX(-5px);
    box-shadow: 0 4px 12px rgba(255, 11, 85, 0.4);
  }
`;

const SuggestionImage = styled.img`
  width: 100%;
  height: 150px;
  object-fit: cover;
  border: 2px solid #333333;
  margin-bottom: 5px;
`;

const SuggestionTitle = styled.div`
  font-weight: 700;
  color: #FF0B55;
  margin-bottom: 5px;
  font-size: 1rem;
`;

const SuggestionDetails = styled.div`
  color: #CCCCCC;
  font-size: 0.85rem;
  margin-bottom: 5px;
`;

const SuggestionPrice = styled.div`
  color: #FFFFFF;
  font-weight: 700;
  font-size: 1.1rem;
  margin-top: 5px;
`;

const SuggestionReason = styled.div`
  color: #CCCCCC;
  font-size: 0.8rem;
  font-style: italic;
  margin-top: 5px;
`;

const SuggestionsWrapper = styled.div`
  margin-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const SuggestionGroup = styled.div`
  border: 2px solid #333333;
  padding: 15px;
  background: rgba(0, 0, 0, 0.6);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
`;

const SuggestionGroupTitle = styled.h4`
  margin: 0 0 10px 0;
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  font-size: 1rem;
  text-transform: uppercase;
  color: #FFFFFF;
  letter-spacing: 0.05em;
`;

const SuggestionItems = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
`;

const InputContainer = styled.div`
  padding: 15px;
  border-top: 3px solid #FFFFFF;
  background: linear-gradient(to top, #0a0a0a 0%, #000000 100%);
  display: flex;
  gap: 10px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.3);
  align-items: stretch;
  flex-wrap: nowrap;
  
  @media (max-width: 520px) {
    flex-direction: column;
    gap: 12px;
  }
`;

const MessageInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 12px 15px;
  border: 2px solid #333333;
  background: #1a1a1a;
  color: #FFFFFF;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
    background: #222222;
    box-shadow: 0 0 0 3px rgba(255, 11, 85, 0.1);
  }
  
  &::placeholder {
    color: #666666;
  }
`;

const SendButton = styled.button`
  padding: 12px 20px;
  background: linear-gradient(135deg, #FF0B55 0%, #ff1f6b 100%);
  border: 2px solid #FF0B55;
  color: #FFFFFF;
  cursor: pointer;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(255, 11, 85, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 110px;
  white-space: nowrap;
  flex-shrink: 0;
  
  @media (max-width: 520px) {
    width: 100%;
  }
  
  &:hover:not(:disabled) {
    background: linear-gradient(135deg, #FFFFFF 0%, #f0f0f0 100%);
    color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(255, 11, 85, 0.4);
  }
  
  &:active:not(:disabled) {
    transform: translateY(0);
  }
  
  &:disabled {
    background: #333333;
    border-color: #333333;
    color: #666666;
    cursor: not-allowed;
    box-shadow: none;
  }
`;

const LoadingIndicator = styled.div`
  color: #CCCCCC;
  font-size: 0.9rem;
  font-style: italic;
  padding: 10px;
`;

const CategoryPrompt = styled.div`
  padding: 15px 20px;
  border-bottom: 3px solid #FFFFFF;
  background: rgba(0, 0, 0, 0.35);
`;

const CategoryPromptTitle = styled.p`
  margin: 0 0 10px 0;
  font-size: 0.95rem;
  color: #FFFFFF;
  font-weight: 600;
`;

const CategoryButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const CategoryButton = styled.button`
  flex: 1 1 45%;
  min-width: 120px;
  padding: 10px 14px;
  border: 2px solid #FF0B55;
  background: ${props => (props.$active ? '#FF0B55' : 'transparent')};
  color: #FFFFFF;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.25s ease;
  
  &:hover {
    background: #FF0B55;
    color: #FFFFFF;
  }
`;

const SelectedCategoryBadge = styled.div`
  font-size: 0.8rem;
  color: #FF0B55;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
`;

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const categoryOptions = [
    { label: 'Samochody', value: 'samochody' },
    { label: 'Części', value: 'czesci' },
    { label: 'Akcesoria', value: 'akcesoria' },
    { label: 'Usługi', value: 'uslugi' },
    { label: 'Wydarzenia', value: 'wydarzenia' },
    { label: 'Grupy', value: 'grupy' }
  ];

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Powitanie przy pierwszym otwarciu
      const welcomeMessage = {
        text: "Cześć! 👋 Jestem Twoim asystentem AI w MotoSport. Pomogę Ci znaleźć idealne auto! Co Cię interesuje? Możesz opisać swoje preferencje, a ja zaproponuję odpowiednie auta z naszej bazy.",
        isUser: false,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
    if (isOpen) {
      setTimeout(() => scrollToBottom(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!selectedCategory || !inputMessage.trim() || isLoading) return;

    const userMessage = {
      text: inputMessage.trim(),
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post('/api/ai/chat', {
        message: inputMessage.trim(),
        conversationHistory: conversationHistory,
        categoryPreference: selectedCategory
      });



      const aiMessage = {
        text: response.data.response,
        isUser: false,
        timestamp: new Date(),

        matches: response.data.matches || []
      };

      setMessages(prev => [...prev, aiMessage]);
      setConversationHistory(response.data.conversationHistory);

      // Jeśli AI zaproponowało auta, możemy automatycznie je pobrać
      if (response.data.cars && response.data.cars.length > 0) {
        // Auta są już w odpowiedzi
      }
    } catch (error) {
      console.error('Błąd podczas chat z AI:', error);
      const errorMessage = {
        text: 'Przepraszam, wystąpił błąd. Spróbuj ponownie za chwilę.',
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (item, type) => {
    switch (type) {
      case 'samochody':
      case 'czesci':
      case 'akcesoria':
      case 'uslugi':
        navigate(`/ogloszenie/${item.id}`);
        setIsOpen(false);
        break;
      case 'wydarzenia':
        navigate(`/events/${item.id}`);
        setIsOpen(false);
        break;
      case 'grupy':
        navigate(`/groups/${item.id}`);
        setIsOpen(false);
        break;
      default:
        break;
    }
  };

  const formatCurrency = (value) => {
    if (typeof value !== 'number') return null;
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: 'PLN'
    }).format(value);
  };

  const formatDateLabel = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString('pl-PL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getSuggestionTitleText = (type) => {
    switch (type) {
      case 'samochody':
        return 'Samochody dopasowane do Ciebie';
      case 'czesci':
        return 'Części i podzespoły';
      case 'akcesoria':
        return 'Akcesoria i wyposażenie';
      case 'uslugi':
        return 'Usługi motoryzacyjne';
      case 'wydarzenia':
        return 'Polecane wydarzenia';
      case 'grupy':
        return 'Społeczności motoryzacyjne';
      default:
        return 'Polecane ogłoszenia';
    }
  };

  const getSuggestionImage = (item) => {
    if (item.image) {
      return item.image.startsWith('http') ? item.image : `http://localhost:5001/uploads/${item.image}`;
    }
    if (item.images && item.images.length > 0) {
      const src = item.images[0];
      return src.startsWith('http') ? src : `http://localhost:5001/uploads/${src}`;
    }
    return '/no_image.png';
  };

  const renderSuggestionCard = (item, type, key) => (
    <SuggestionCard key={key} onClick={() => handleSuggestionClick(item, type)}>
      <SuggestionImage
        src={getSuggestionImage(item)}
        alt={item.title || item.name || 'Sugestia'}
        onError={(e) => {
          e.target.src = '/no_image.png';
        }}
      />
      <SuggestionTitle>
        {item.title || item.name || 'Ogłoszenie'}
      </SuggestionTitle>
      {type === 'czesci' && (item.partType || item.partCondition) && (
        <SuggestionDetails>
          {item.partType || ''} {item.partCondition && `• ${item.partCondition}`}
        </SuggestionDetails>
      )}
      {type === 'akcesoria' && (item.accessoryType || item.accessoryCondition) && (
        <SuggestionDetails>
          {item.accessoryType || ''} {item.accessoryCondition && `• ${item.accessoryCondition}`}
        </SuggestionDetails>
      )}
      {type === 'uslugi' && (item.serviceType || item.serviceScope) && (
        <SuggestionDetails>
          {item.serviceType || ''} {item.serviceScope && `• ${item.serviceScope}`}
        </SuggestionDetails>
      )}
      {type === 'samochody' && item.brand && item.model && (
        <SuggestionDetails>
          {item.brand} {item.model} {item.year && `• ${item.year}`}
        </SuggestionDetails>
      )}
      {type === 'wydarzenia' && (
        <>
          {item.date && (
            <SuggestionDetails>{formatDateLabel(item.date)}</SuggestionDetails>
          )}
          {(item.location || item.address) && (
            <SuggestionDetails>
              {(() => {
                const name = item.location || '';
                const address = item.address || '';
                if (name && address && address.toLowerCase() !== name.toLowerCase()) {
                  return `📍 ${name} • ${address}`;
                }
                return `📍 ${name || address}`;
              })()}
            </SuggestionDetails>
          )}
        </>
      )}
      {type === 'grupy' && (
        <SuggestionDetails>
          {item.memberCount || 0} członków
        </SuggestionDetails>
      )}
      {['czesci', 'akcesoria', 'uslugi', 'samochody'].includes(type) && item.location && (
        <SuggestionDetails>📍 {item.location}</SuggestionDetails>
      )}
      {['czesci', 'akcesoria', 'uslugi', 'samochody'].includes(type) && typeof item.price === 'number' && (
        <SuggestionPrice>{formatCurrency(item.price)}</SuggestionPrice>
      )}
      {item.reason && (
        <SuggestionReason>{item.reason}</SuggestionReason>
      )}
    </SuggestionCard>
  );

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
  };

  const handleCategorySelect = (value) => {
    setSelectedCategory(value);
    const friendlyName = categoryOptions.find(opt => opt.value === value)?.label || 'wybraną kategorię';
    const infoMessage = {
      text: `Wybrałeś kategorię ${friendlyName}. Napisz, czego dokładnie potrzebujesz w tej kategorii, a znajdę najlepsze propozycje.`,
      isUser: false,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, infoMessage]);
  };

  return (
    <ChatbotContainer>
      {!isOpen && (
        <ChatButton onClick={() => setIsOpen(true)} title="Otwórz chat z AI">
          ASYSTENT AI
        </ChatButton>
      )}

      {isOpen && (
        <ChatWindow>
          <ChatHeader>
            <ChatTitle>Asystent AI</ChatTitle>
            <CloseButton onClick={() => setIsOpen(false)}>×</CloseButton>
          </ChatHeader>

          {!selectedCategory && (
            <CategoryPrompt>
              <CategoryPromptTitle>Wybierz kategorię, której szukasz:</CategoryPromptTitle>
              <CategoryButtons>
                {categoryOptions.map(option => (
                  <CategoryButton
                    key={option.value}
                    onClick={() => handleCategorySelect(option.value)}
                    $active={selectedCategory === option.value}
                  >
                    {option.label}
                  </CategoryButton>
                ))}
              </CategoryButtons>
            </CategoryPrompt>
          )}

          <MessagesContainer>
            {messages.map((msg, index) => (
              <Message key={index} $isUser={msg.isUser}>
                <MessageBubble $isUser={msg.isUser}>
                  {msg.text}
                </MessageBubble>
                <MessageTime $isUser={msg.isUser}>
                  {formatTime(msg.timestamp)}
                </MessageTime>
                {msg.matches && msg.matches.length > 0 && (
                  <SuggestionsWrapper>
                    {msg.matches.map((group, groupIndex) => (
                      <SuggestionGroup key={`match-${group.type}-${groupIndex}`} style={{ borderColor: '#00ff00' }}>
                        <SuggestionGroupTitle>
                          {group.title || getSuggestionTitleText(group.type)}
                        </SuggestionGroupTitle>
                        <SuggestionItems>
                          {group.items.map((item, itemIndex) =>
                            renderSuggestionCard(item, group.type, `match-${group.type}-${groupIndex}-${itemIndex}`)
                          )}
                        </SuggestionItems>
                      </SuggestionGroup>
                    ))}
                  </SuggestionsWrapper>
                )}

              </Message>
            ))}
            {isLoading && (
              <LoadingIndicator>AI pisze...</LoadingIndicator>
            )}
            <div ref={messagesEndRef} />
          </MessagesContainer>

          {selectedCategory && (
            <div style={{ padding: '0 15px 10px', background: '#050505' }}>
              <SelectedCategoryBadge>
                Kategoria: {categoryOptions.find(opt => opt.value === selectedCategory)?.label}
                <button
                  onClick={() => setSelectedCategory(null)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    fontSize: '0.7rem',
                    textDecoration: 'underline'
                  }}
                >
                  zmień
                </button>
              </SelectedCategoryBadge>
            </div>
          )}

          <InputContainer>
            <MessageInput
              type="text"
              placeholder={selectedCategory ? "Napisz wiadomość..." : "Wybierz kategorię powyżej"}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading || !selectedCategory}
            />
            <SendButton
              onClick={handleSendMessage}
              disabled={isLoading || !inputMessage.trim() || !selectedCategory}
            >
              Wyślij
            </SendButton>
          </InputContainer>
        </ChatWindow>
      )}
    </ChatbotContainer>
  );
};

export default AIChatbot;

