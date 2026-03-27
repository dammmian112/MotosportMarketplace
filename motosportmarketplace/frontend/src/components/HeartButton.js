import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';

const likeEffect = keyframes`
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
`;

const dislikeEffect = keyframes`
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
`;

const HeartContainer = styled.label`
  display: block;
  position: relative;
  cursor: pointer;
  font-size: 20px;
  user-select: none;
  transition: 100ms;
  z-index: 10;

  &:hover {
    transform: scale(1.1);
  }
`;

const HeartInput = styled.input`
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
`;

const HeartCheckmark = styled.div`
  top: 0;
  left: 0;
  height: 2em;
  width: 2em;
  transition: 100ms;
  animation: ${props => props.$isChecked ? likeEffect : dislikeEffect} 400ms ease;

  svg {
    width: 100%;
    height: 100%;
  }

  path {
    fill: ${props => props.$isChecked ? '#FF5353' : 'none'};
    stroke: ${props => props.$isChecked ? '#FF5353' : '#FFF'};
    stroke-width: 20px;
    transition: all 100ms ease;
  }

  ${HeartInput}:checked ~ & path {
    fill: #FF5353;
    stroke-width: 0;
  }

  ${HeartInput}:checked ~ & {
    animation: ${likeEffect} 400ms ease;
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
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
  font-size: 1.8rem;
  margin: 0 0 20px 0;
  text-align: center;
`;

const ModalMessage = styled.p`
  color: #FFFFFF;
  font-size: 1rem;
  margin: 0 0 30px 0;
  line-height: 1.5;
  text-align: center;
`;

const ModalActions = styled.div`
  display: flex;
  gap: 20px;
  justify-content: space-between;
  margin-top: 30px;
`;

const ModalButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  padding: 20px 40px;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  flex: 1;
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ModalSecondaryButton = styled(ModalButton)`
  background: #000000;
  color: #FFFFFF;
  border: 2px solid #FFFFFF;
  
  &:hover {
    background: #FFFFFF;
    color: #000000;
    transform: translateY(-2px);
  }
`;

const HeartButton = ({
  itemType,
  itemId,
  isWatched: initialIsWatched = false,
  onToggle,
  size = '2em',
  className
}) => {
  const [isWatched, setIsWatched] = useState(initialIsWatched);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  useEffect(() => {
    setIsWatched(initialIsWatched);
  }, [initialIsWatched]);

  // Sprawdź początkowy stan obserwowania
  useEffect(() => {
    const checkWatchedStatus = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch(`/api/user/watch/${itemType}/${itemId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setIsWatched(data.isWatched);
        }
      } catch (error) {
        console.error('Błąd sprawdzania stanu obserwowania:', error);
      }
    };

    checkWatchedStatus();
  }, [itemType, itemId]);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoading) return;

    setIsLoading(true);
    const newWatchedState = !isWatched;

    try {
      const token = localStorage.getItem('token');

      // Debugging - sprawdź czy token istnieje
      if (!token) {
        console.error('Brak tokenu w localStorage - użytkownik nie jest zalogowany');
        setModalMessage('Musisz być zalogowany, aby obserwować elementy');
        setShowModal(true);
        return;
      }

      const method = newWatchedState ? 'POST' : 'DELETE';

      const response = await fetch(`/api/user/watch/${itemType}/${itemId}`, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setIsWatched(newWatchedState);
        if (onToggle) {
          onToggle(newWatchedState);
        }
      } else {
        console.error('Błąd podczas zmiany stanu obserwowania');
        const errorText = await response.text();
        console.error('Error response:', errorText);
      }
    } catch (error) {
      console.error('Błąd podczas zmiany stanu obserwowania:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <HeartContainer className={className} onClick={handleToggle}>
        <HeartInput
          type="checkbox"
          checked={isWatched}
          onChange={() => { }} // Handled by onClick
        />
        <HeartCheckmark $isChecked={isWatched} style={{ height: size, width: size }}>
          <svg viewBox="0 0 256 256">
            <rect fill="none" height="256" width="256"></rect>
            <path d="M224.6,51.9a59.5,59.5,0,0,0-43-19.9,60.5,60.5,0,0,0-44,17.6L128,59.1l-7.5-7.4C97.2,28.3,59.2,26.3,35.9,47.4a59.9,59.9,0,0,0-2.3,87l83.1,83.1a15.9,15.9,0,0,0,22.6,0l81-81C243.7,113.2,245.6,75.2,224.6,51.9Z"></path>
          </svg>
        </HeartCheckmark>
      </HeartContainer>

      {showModal && (
        <Modal onClick={() => setShowModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Uwaga</ModalTitle>
            <ModalMessage>{modalMessage}</ModalMessage>
            <ModalActions>
              <ModalSecondaryButton onClick={() => setShowModal(false)}>
                OK
              </ModalSecondaryButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}
    </>
  );
};

export default HeartButton;
