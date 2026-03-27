import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const NotificationContainer = styled.div`
  position: relative;
  display: inline-block;
  
  @media (max-width: 1024px) {
    display: none;
  }
`;

const NotificationIcon = styled.div`
  position: relative;
  cursor: pointer;
  padding: 15px 15px;
  transition: 300ms;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  
  &:hover {
    background: rgba(170, 170, 170, 0.062);
  }
  
  &:hover > .bell-container {
    animation: bell-animation 650ms ease-out 0s 1 normal both;
  }
  
  @keyframes bell-animation {
    20% {
      transform: rotate(15deg);
    }
    40% {
      transform: rotate(-15deg);
      scale: 1.1;
    }
    60% {
      transform: rotate(10deg);
      scale: 1.1;
    }
    80% {
      transform: rotate(-10deg);
    }
    0%, 100% {
      transform: rotate(0deg);
    }
  }
`;

const BellContainer = styled.div`
  position: relative;
`;

const Bell = styled.div`
  border: 2.17px solid #FFFFFF;
  width: 15px;
  height: 17px;
  background: transparent;
  display: block;
  position: relative;
  top: -3px;
  
  &::before,
  &::after {
    content: "";
    background: #FFFFFF;
    display: block;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    height: 2.17px;
  }
  
  &::before {
    top: 100%;
    width: 20px;
  }
  
  &::after {
    top: calc(100% + 4px);
    width: 7px;
  }
`;

const NotificationBadge = styled.div`
  position: absolute;
  top: 8px;
  right: 8px;
  background: #FF0B55;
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

const NotificationDropdown = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  width: 380px;
  max-height: 450px;
  background: #000000;
  border: 3px solid #FFFFFF;
  overflow-y: auto;
  z-index: 1000;
  margin-top: 10px;
  transform-origin: top right;
  animation: dropdownFade 0.35s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  box-shadow: 0 25px 60px rgba(255, 11, 85, 0.25);
  border-radius: 0;
  will-change: transform, opacity;
  
  @keyframes dropdownFade {
    0% {
      opacity: 0;
      transform: translateY(-12px) scale(0.96);
    }
    60% {
      opacity: 1;
      transform: translateY(2px) scale(1.01);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  
  /* Custom scrollbar styling */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
  }
  
  &::-webkit-scrollbar-thumb {
    background: #FF0B55;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #FFFFFF;
  }
  
  @media (max-width: 768px) {
    width: 320px;
    right: -50px;
  }
`;

const NotificationHeader = styled.div`
  padding: 20px 25px;
  border-bottom: 3px solid #FF0B55;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h3 {
    margin: 0;
    font-family: "Montserrat", sans-serif;
    font-optical-sizing: auto;
    font-weight: 700;
    font-style: normal;
    font-size: 1.2rem;
    color: #FFFFFF;
    text-transform: uppercase;
    letter-spacing: -0.01em;
  }
  
  button {
    background: none;
    border: none;
    color: #FF0B55;
    cursor: pointer;
    font-size: 0.9rem;
    font-family: "Inter", sans-serif;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    transition: all 0.3s ease;
    
    &:hover {
      color: #FFFFFF;
    }
  }
`;

const NotificationList = styled.div`
  max-height: 300px;
  overflow-y: auto;
`;

const NotificationItem = styled.div`
  padding: 20px 25px;
  border-bottom: 2px solid #333333;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background-color: rgba(255, 11, 85, 0.1);
  }
  
  &:last-child {
    border-bottom: none;
  }
  
  ${props => !props.isRead && `
    background-color: rgba(255, 11, 85, 0.05);
    border-left: 4px solid #FF0B55;
  `}
`;

const NotificationTitle = styled.div`
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 8px;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  display: flex;
  align-items: center;
`;

const NotificationContent = styled.div`
  color: #CCCCCC;
  font-size: 0.9rem;
  line-height: 1.4;
  font-family: "Inter", sans-serif;
  margin-bottom: 8px;
`;

const NotificationTime = styled.div`
  color: #CCCCCC;
  font-size: 0.8rem;
  font-family: "Inter", sans-serif;
`;

const EmptyNotifications = styled.div`
  padding: 40px 25px;
  text-align: center;
  color: #CCCCCC;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
`;

const NotificationTypeIcon = styled.div`
  display: inline-block;
  width: 18px;
  height: 18px;
  margin-right: 12px;
  
  ${props => {
    switch (props.type) {
      case 'message':
        return 'background: #FF0B55;';
      case 'message_request':
        return 'background: #FF0B55;';
      case 'comment':
        return 'background: #4CAF50;';
      case 'event_reminder':
        return 'background: #FF9800;';
      case 'confirmation':
        return 'background: #2196F3;';
      case 'warning':
        return 'background: #F44336;';
      default:
        return 'background: #666666;';
    }
  }}
`;

const Notifications = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [eventSource, setEventSource] = useState(null);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      fetchNotifications();
      setupSSE();
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [user]);

  // Ustawienie SSE dla real-time powiadomień
  const setupSSE = () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    // EventSource nie obsługuje headers, więc używamy fetch z EventSource
    const eventSource = new EventSource(`/api/notifications/sse?token=${token}`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case 'new_notification':
            // Dodaj nowe powiadomienie na górę listy
            setNotifications(prev => [data.notification, ...prev]);
            // Zwiększ licznik nieprzeczytanych
            setUnreadCount(prev => prev + 1);
            break;

          case 'unread_count':
            // Aktualizuj licznik nieprzeczytanych
            setUnreadCount(data.count);
            break;

          case 'ping':
            // Ping do utrzymania połączenia
            break;
        }
      } catch (error) {
        console.error('Błąd parsowania SSE:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('Błąd SSE:', error);
      // Próba ponownego połączenia po 5 sekundach
      setTimeout(() => {
        if (user) {
          setupSSE();
        }
      }, 5000);
    };

    setEventSource(eventSource);
  };

  // Zamykanie dropdown po kliknięciu poza nim
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown && !event.target.closest('.notification-container')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDropdown]);

  const fetchUnreadCount = async () => {
    try {
      const response = await axios.get('/api/notifications/unread-count', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setUnreadCount(response.data.count);
    } catch (error) {
      console.error('Błąd pobierania liczby powiadomień:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/notifications', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNotifications(response.data.notifications);
    } catch (error) {
      console.error('Błąd pobierania powiadomień:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await axios.put(`/api/notifications/${notificationId}/read`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setNotifications(prev =>
        prev.map(notif =>
          notif._id === notificationId
            ? { ...notif, isRead: true }
            : notif
        )
      );

      // Zmniejsz licznik nieprzeczytanych
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Błąd oznaczania jako przeczytane:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put('/api/notifications/mark-all-read', {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setNotifications(prev =>
        prev.map(notif => ({ ...notif, isRead: true }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error('Błąd oznaczania wszystkich jako przeczytane:', error);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await axios.delete(`/api/notifications/${notificationId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setNotifications(prev =>
        prev.filter(notif => notif._id !== notificationId)
      );

      fetchUnreadCount();
    } catch (error) {
      console.error('Błąd usuwania powiadomienia:', error);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Teraz';
    if (minutes < 60) return `${minutes} min temu`;
    if (hours < 24) return `${hours} godz. temu`;
    if (days < 7) return `${days} dni temu`;

    return date.toLocaleDateString('pl-PL');
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      markAsRead(notification._id);
    }

    // Nawigacja w zależności od typu powiadomienia
    switch (notification.type) {
      case 'message':
        navigate('/messages');
        break;
      case 'message_request':
        navigate('/messages');
        break;
      case 'comment':
        // Nawigacja do konkretnego postu jeśli relatedId jest dostępne
        if (notification.relatedId) {
          navigate(`/post/${notification.relatedId}`);
        } else {
          navigate('/groups');
        }
        break;
      case 'event_reminder':
        navigate('/events');
        break;
      case 'confirmation':
      case 'warning':
        navigate('/my-listings');
        break;
      default:
        break;
    }

    setShowDropdown(false);
  };

  return (
    <NotificationContainer className="notification-container">
      <NotificationIcon onClick={() => setShowDropdown(!showDropdown)}>
        <BellContainer className="bell-container">
          <Bell className="bell" />
        </BellContainer>
        {unreadCount > 0 && (
          <NotificationBadge>
            {unreadCount > 99 ? '99+' : unreadCount}
          </NotificationBadge>
        )}
      </NotificationIcon>

      {showDropdown && (
        <NotificationDropdown>
          <NotificationHeader>
            <h3>Powiadomienia</h3>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead}>
                Oznacz jako przeczytane
              </button>
            )}
          </NotificationHeader>

          <NotificationList>
            {loading ? (
              <EmptyNotifications>Ładowanie...</EmptyNotifications>
            ) : notifications.length === 0 ? (
              <EmptyNotifications>Brak powiadomień</EmptyNotifications>
            ) : (
              notifications.map(notification => (
                <NotificationItem
                  key={notification._id}
                  isRead={notification.isRead}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <NotificationTitle>
                    <NotificationTypeIcon type={notification.type} />
                    {notification.title}
                  </NotificationTitle>
                  <NotificationContent>
                    {notification.content}
                  </NotificationContent>
                  <NotificationTime>
                    {formatTime(notification.createdAt)}
                  </NotificationTime>
                </NotificationItem>
              ))
            )}
          </NotificationList>
        </NotificationDropdown>
      )}
    </NotificationContainer>
  );
};

export default Notifications;
