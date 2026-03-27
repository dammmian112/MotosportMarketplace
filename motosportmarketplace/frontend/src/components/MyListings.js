import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import HeartButton from './HeartButton';

const Container = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 120px 0 80px;
`;

const MainContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 50px;
`;

const Title = styled.h1`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 3rem;
  color: #FFFFFF;
  margin-bottom: 20px;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const StatsCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  padding: 50px;
  margin-bottom: 60px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

const StatItem = styled.div`
  text-align: center;
  padding: 20px;
  border: 2px solid #333333;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #FF0B55;
    background: rgba(255, 11, 85, 0.05);
  }
`;

const StatValue = styled.div`
  font-family: "Montserrat", sans-serif;
  font-weight: 900;
  font-size: 2.5rem;
  color: #FF0B55;
  margin-bottom: 10px;
`;

const StatLabel = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  color: #CCCCCC;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const ContentCard = styled.div`
  background: #000000;
  padding: 40px;
  transition: all 0.3s ease;
`;

const ListingsGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 40px;
  margin-top: 30px;
`;

const NewListingCard = styled.div`
  position: relative;
  width: 100%;
  height: 400px;
  background: #000000;
  border: 3px solid #FFFFFF;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: row;
  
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

const HeartContainer = styled.div`
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 20;
`;

const CardImage = styled.div`
  width: 50%;
  height: 100%;
  background: #111111;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  flex-shrink: 0;
  overflow: hidden;
  border-right: 3px solid #FF0B55;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const CardContent = styled.div`
  width: 50%;
  padding: 25px 30px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 0;
  overflow-y: auto;
`;

const CardTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: #FFFFFF;
  margin: 0 0 15px 0;
  line-height: 1.3;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const CardPrice = styled.div`
  font-size: 1.8rem;
  font-weight: 900;
  color: #FF0B55;
  margin-bottom: 15px;
`;

const CardLocation = styled.div`
  font-size: 1rem;
  color: #FF0B55;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 15px;
`;

const CardCategory = styled.div`
  font-size: 0.9rem;
  color: #FFFFFF;
  background: #FF0B55;
  padding: 8px 12px;
  align-self: flex-start;
  margin-top: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 600;
`;

const CardDescription = styled.p`
  color: #CCCCCC;
  margin-bottom: 15px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 1rem;
`;

const CardDate = styled.div`
  font-size: 0.85rem;
  color: #CCCCCC;
  margin-top: auto;
  padding-top: 15px;
`;

const PaginationContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 60px;
  padding: 30px 0;
`;

const PaginationButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: ${props => props.$active ? '#FF0B55' : '#000000'};
  color: #FFFFFF;
  padding: 12px 20px;
  border: 3px solid ${props => props.$active ? '#FF0B55' : '#FFFFFF'};
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  min-width: 50px;
  
  &:hover:not(:disabled) {
    background: #FFFFFF;
    color: ${props => props.$active ? '#FF0B55' : '#000000'};
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const PaginationInfo = styled.div`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  color: #CCCCCC;
  font-size: 1rem;
  padding: 0 20px;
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
  grid-template-columns: 2fr 1fr 1fr 1fr;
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
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 600;
  font-style: normal;
  display: block;
  margin-bottom: 12px;
  color: #FFFFFF;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const ResultsInfo = styled.div`
  text-align: center;
  margin-bottom: 50px;
  padding: 25px;
  color: #B0B0B0;
  font-size: 1.1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 80px 40px;
  background: #000000;
  border: 3px solid #FFFFFF;
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  color: #FF0B55;
  margin-bottom: 30px;
`;

const EmptyTitle = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  font-size: 2rem;
  color: #FFFFFF;
  margin-bottom: 15px;
  text-transform: uppercase;
  letter-spacing: -0.01em;
`;

const EmptyText = styled.p`
  font-family: "Inter", sans-serif;
  font-size: 1.1rem;
  color: #CCCCCC;
  margin-bottom: 40px;
  line-height: 1.6;
`;

const AddButton = styled.button`
  background: #FF0B55;
  color: #FFFFFF;
  padding: 18px 36px;
  border: none;
  cursor: pointer;
  font-family: "Inter", sans-serif;
  font-weight: 700;
  font-size: 1.1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FFFFFF;
    color: #FF0B55;
    transform: translateY(-2px);
  }
`;

const LoadingCard = styled.div`
  background: #000000;
  border: 3px solid #FFFFFF;
  padding: 80px;
  text-align: center;
`;

const LoadingText = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 1.2rem;
  color: #CCCCCC;
`;

const ErrorCard = styled.div`
  background: #000000;
  border: 3px solid #FF0B55;
  padding: 30px;
  text-align: center;
  margin-bottom: 30px;
`;

const ErrorText = styled.div`
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  color: #FF0B55;
`;

const AccessDeniedCard = styled.div`
  background: #000000;
  border: 3px solid #FF0B55;
  padding: 80px;
  text-align: center;
`;

const AccessDeniedTitle = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  font-size: 2rem;
  color: #FF0B55;
  margin-bottom: 20px;
  text-transform: uppercase;
`;

const AccessDeniedText = styled.p`
  font-family: "Inter", sans-serif;
  font-size: 1.1rem;
  color: #CCCCCC;
`;

const FilterSection = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
  align-items: center;
`;

const FilterButton = styled.button`
  background: ${props => props.$active ? '#FF0B55' : 'transparent'};
  color: ${props => props.$active ? '#FFFFFF' : '#CCCCCC'};
  padding: 12px 24px;
  border: 2px solid ${props => props.$active ? '#FF0B55' : '#333333'};
  cursor: pointer;
  font-family: "Inter", sans-serif;
  font-weight: 600;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  transition: all 0.3s ease;
  
  &:hover {
    background: #FF0B55;
    color: #FFFFFF;
    border-color: #FF0B55;
  }
`;

const MyListings = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 20;
  const [searchParams, setSearchParams] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    location: ''
  });
  const [isSearching, setIsSearching] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: 'PLN'
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('pl-PL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyListings();
    }
  }, [isAuthenticated, currentPage]);

  const fetchMyListings = async (searchFilters = null, page = null) => {
    try {
      setLoading(true);
      setIsSearching(true);

      // Użyj aktualnych parametrów wyszukiwania jeśli nie podano nowych
      const filters = searchFilters !== null ? searchFilters : searchParams;
      const pageToUse = page !== null ? page : currentPage;

      // Buduj query string z parametrami wyszukiwania i paginacją
      const queryParams = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key] && filters[key].trim()) {
          queryParams.append(key, filters[key].trim());
        }
      });
      queryParams.append('page', pageToUse.toString());
      queryParams.append('limit', itemsPerPage.toString());

      const response = await fetch(`http://localhost:5001/api/listings/my?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setListings(data.listings);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.totalCount || data.listings.length || 0);
      } else {
        setError('Nie udało się pobrać ogłoszeń');
      }
    } catch (error) {
      console.error('Błąd podczas pobierania ogłoszeń:', error);
      setError('Wystąpił błąd podczas pobierania ogłoszeń');
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = () => {
    setCurrentPage(1);
    // Use current searchParams directly with page 1
    fetchMyListings(searchParams, 1);
  };

  const handleClearSearch = () => {
    const emptyFilters = {
      search: '',
      minPrice: '',
      maxPrice: '',
      location: ''
    };
    setSearchParams(emptyFilters);
    setCurrentPage(1);
    // Fetch with empty filters and page 1
    fetchMyListings(emptyFilters, 1);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <PaginationContainer>
        <PaginationButton
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          «
        </PaginationButton>

        {startPage > 1 && (
          <>
            <PaginationButton
              onClick={() => handlePageChange(1)}
              $active={false}
            >
              1
            </PaginationButton>
            {startPage > 2 && <PaginationInfo>...</PaginationInfo>}
          </>
        )}

        {pages.map((page) => (
          <PaginationButton
            key={page}
            onClick={() => handlePageChange(page)}
            $active={page === currentPage}
          >
            {page}
          </PaginationButton>
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <PaginationInfo>...</PaginationInfo>}
            <PaginationButton
              onClick={() => handlePageChange(totalPages)}
              $active={false}
            >
              {totalPages}
            </PaginationButton>
          </>
        )}

        <PaginationButton
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          »
        </PaginationButton>
      </PaginationContainer>
    );
  };

  const handleAddListing = () => {
    window.location.href = '/dodaj';
  };

  if (!isAuthenticated) {
    return (
      <Container>
        <MainContainer>
          <AccessDeniedCard>
            <AccessDeniedTitle>Dostęp zabroniony</AccessDeniedTitle>
            <AccessDeniedText>
              Musisz być zalogowany, aby zobaczyć swoje ogłoszenia.
            </AccessDeniedText>
          </AccessDeniedCard>
        </MainContainer>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container>
        <MainContainer>
          <LoadingCard>
            <LoadingText>Ładowanie ogłoszeń...</LoadingText>
          </LoadingCard>
        </MainContainer>
      </Container>
    );
  }

  return (
    <Container>
      <MainContainer>
        <Header>
          <Title>Moje ogłoszenia</Title>
        </Header>

        {error && (
          <ErrorCard>
            <ErrorText>{error}</ErrorText>
          </ErrorCard>
        )}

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
                <SearchLabel>Cena od (PLN)</SearchLabel>
                <SearchInput
                  type="number"
                  placeholder="0"
                  value={searchParams.minPrice}
                  onChange={(e) => handleSearchChange('minPrice', e.target.value)}
                  onKeyPress={handleKeyPress}
                />
              </div>

              <div>
                <SearchLabel>Cena do (PLN)</SearchLabel>
                <SearchInput
                  type="number"
                  placeholder="100000"
                  value={searchParams.maxPrice}
                  onChange={(e) => handleSearchChange('maxPrice', e.target.value)}
                  onKeyPress={handleKeyPress}
                />
              </div>

              <div>
                <SearchLabel>Lokalizacja</SearchLabel>
                <SearchInput
                  type="text"
                  placeholder="np. Warszawa, Kraków..."
                  value={searchParams.location}
                  onChange={(e) => handleSearchChange('location', e.target.value)}
                  onKeyPress={handleKeyPress}
                />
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

        {listings.length > 0 && (
          <ResultsInfo>
            Znaleziono {totalCount} ogłoszeń
            {searchParams.search && ` dla "${searchParams.search}"`}
          </ResultsInfo>
        )}

        <ContentCard>
          {listings.length > 0 ? (
            <>
              <ListingsGrid>
                {listings.map((listing) => (
                  <NewListingCard key={listing._id} onClick={() => navigate(`/ogloszenie/${listing._id}`)}>
                    <HeartContainer onClick={(e) => e.stopPropagation()}>
                      <HeartButton
                        itemType="listing"
                        itemId={listing._id}
                        size="1.5em"
                      />
                    </HeartContainer>
                    <CardImage>
                      {listing.images && listing.images.length > 0 ? (
                        <img
                          src={listing.images[0].startsWith('http') ? listing.images[0] : `http://localhost:5001/uploads/${listing.images[0]}`}
                          alt={listing.title}
                          onError={(e) => {
                            e.target.src = '/no_image.png';
                          }}
                        />
                      ) : (
                        <img
                          src="/no_image.png"
                          alt="Brak zdjęcia"
                        />
                      )}
                    </CardImage>
                    <CardContent>
                      <div>
                        <CardTitle>{listing.title}</CardTitle>
                        {listing.description && (
                          <CardDescription>
                            {listing.description.replace(/<[^>]*>/g, '').substring(0, 150)}
                            {listing.description.replace(/<[^>]*>/g, '').length > 150 ? '...' : ''}
                          </CardDescription>
                        )}
                        <CardPrice>{formatPrice(listing.price)}</CardPrice>
                        <CardLocation>
                          <span className="material-icons">location_on</span>
                          {listing.location}
                        </CardLocation>
                        <CardCategory>
                          {listing.category}
                        </CardCategory>
                      </div>
                      {listing.createdAt && (
                        <CardDate>
                          {formatDate(listing.createdAt)}
                        </CardDate>
                      )}
                    </CardContent>
                  </NewListingCard>
                ))}
              </ListingsGrid>
              {renderPagination()}
            </>
          ) : (
            <EmptyState>
              <EmptyIcon>📝</EmptyIcon>
              <EmptyTitle>Nie masz jeszcze żadnych ogłoszeń</EmptyTitle>
              <EmptyText>
                Rozpocznij swoją przygodę z motoryzacją i dodaj pierwsze ogłoszenie!
                <br />
                Twoje ogłoszenia będą widoczne dla wszystkich użytkowników.
              </EmptyText>
              <AddButton onClick={handleAddListing}>
                Dodaj pierwsze ogłoszenie
              </AddButton>
            </EmptyState>
          )}
        </ContentCard>
      </MainContainer>
    </Container>
  );
};

export default MyListings;