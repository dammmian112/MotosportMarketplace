import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import HeartButton from './HeartButton';
import axios from 'axios';

const CategoryContainer = styled.div`
  background: #000000;
  min-height: 100vh;
  padding: 100px 0;
`;

const CategoryHeader = styled.div`
  text-align: center;
  margin-bottom: 80px;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: -20px;
    left: 50%;
    transform: translateX(-50%);
    width: 100px;
    height: 4px;
    background: #FF0B55;
  }
`;

const CategoryTitle = styled.h1`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 800;
  font-style: normal;
  font-size: 4rem;
  color: #FFFFFF;
  margin-bottom: 30px;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  
  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const CategoryDescription = styled.p`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  font-size: 1.3rem;
  color: #B0B0B0;
  max-width: 700px;
  margin: 0 auto 50px;
  line-height: 1.7;
`;

const PrimaryButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: #FF0B55;
  color: #FFFFFF;
  padding: 16px 32px;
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
  border: none;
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
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ClearButton = styled.button`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 700;
  font-style: normal;
  background: transparent;
  color: #FFFFFF;
  padding: 12px 24px;
  border: 2px solid #FFFFFF;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  
  &:hover {
    background: #FF0B55;
    color: #FFFFFF;
    border-color: #FF0B55;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 11, 85, 0.3);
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
  backdrop-filter: blur(10px);
`;

const ListingsGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 40px;
  margin-top: 50px;
`;

const NoListings = styled.div`
  text-align: center;
  padding: 100px 40px;
  color: #B0B0B0;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
`;

const NoListingsTitle = styled.h3`
  font-family: "Montserrat", sans-serif;
  font-optical-sizing: auto;
  font-weight: 800;
  font-style: normal;
  font-size: 2.5rem;
  margin-bottom: 25px;
  color: #FFFFFF;
  text-transform: uppercase;
`;

const NoListingsText = styled.p`
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  font-size: 1.2rem;
  margin-bottom: 40px;
  color: #B0B0B0;
  line-height: 1.6;
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 100px 40px;
  font-family: "Inter", sans-serif;
  font-optical-sizing: auto;
  font-weight: 400;
  font-style: normal;
  font-size: 1.4rem;
  color: #B0B0B0;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
`;

// Karty ogłoszeń - identyczne ze strony głównej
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

const CategoryListings = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    location: ''
  });
  const [isSearching, setIsSearching] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 20;

  useEffect(() => {
    setCurrentPage(1);
    // Reset search params when category changes
    setSearchParams({
      search: '',
      minPrice: '',
      maxPrice: '',
      location: ''
    });
  }, [category]);

  useEffect(() => {
    fetchCategoryListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, category]);

  const fetchCategoryListings = async (searchFilters = null, page = null) => {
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

      // Dodaj parametry paginacji
      queryParams.append('page', pageToUse.toString());
      queryParams.append('limit', itemsPerPage.toString());

      const queryString = queryParams.toString();
      const url = `/api/listings/${category}?${queryString}`;

      const response = await axios.get(url);
      setListings(response.data.listings || response.data);
      setTotalPages(response.data.totalPages || 1);
      setTotalCount(response.data.totalCount || response.data.length || 0);
      setLoading(false);
      setIsSearching(false);
    } catch (error) {
      console.error('Błąd podczas pobierania ogłoszeń:', error);
      setListings([]);
      setTotalPages(1);
      setTotalCount(0);
      setLoading(false);
      setIsSearching(false);
    }
  };

  const getCategoryInfo = () => {
    const categories = {
      samochody: {
        title: 'Samochody',
        description: 'Odkryj szeroki wybór samochodów osobowych, dostawczych i sportowych. Od klasyków po najnowsze modele.',
        icon: (
          <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
            <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1V8a1 1 0 00-1-1h-3z" />
          </svg>
        )
      },
      czesci: {
        title: 'Części samochodowe',
        description: 'Znajdź potrzebne części do swojego samochodu. Silnik, zawieszenie, hamulce i wiele więcej.',
        icon: (
          <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
          </svg>
        )
      },
      akcesoria: {
        title: 'Akcesoria motoryzacyjne',
        description: 'Ulepsz swój samochód akcesoriami. Wnętrze, zewnątrz, multimedia i gadżety.',
        icon: (
          <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        )
      },
      uslugi: {
        title: 'Usługi motoryzacyjne',
        description: 'Kompleksowe usługi serwisowe, mechaniczne, elektryczne, tuning, diagnostyka komputerowa, wymiana olejów, naprawa zawieszenia, klimatyzacji i wiele więcej. Znajdź sprawdzone warsztaty i specjalistów.',
        icon: (
          <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
          </svg>
        )
      }
    };

    return categories[category] || {
      title: 'Kategoria',
      description: 'Ogłoszenia w tej kategorii',
      icon: (
        <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
        </svg>
      )
    };
  };

  const categoryInfo = getCategoryInfo();

  const handleSearchChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = () => {
    setCurrentPage(1);
    // Use current searchParams directly with page 1
    fetchCategoryListings(searchParams, 1);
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
    fetchCategoryListings(emptyFilters, 1);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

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
            $active={currentPage === page}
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

  const handleListingClick = (listingId) => {
    navigate(`/ogloszenie/${listingId}`);
  };

  if (loading) {
    return (
      <CategoryContainer>
        <div className="container">
          <LoadingSpinner>Ładowanie ogłoszeń...</LoadingSpinner>
        </div>
      </CategoryContainer>
    );
  }

  return (
    <CategoryContainer>
      <div className="container">
        <CategoryHeader>
          <CategoryTitle>
            {categoryInfo.title}
          </CategoryTitle>
          <PrimaryButton
            onClick={() => navigate(`/dodaj?category=${category}`)}
          >
            Dodaj ogłoszenie
          </PrimaryButton>
        </CategoryHeader>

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
            {totalPages > 1 && ` (strona ${currentPage} z ${totalPages})`}
          </ResultsInfo>
        )}

        {listings.length > 0 ? (
          <>
            <ListingsGrid>
              {listings.map((listing) => (
                <NewListingCard
                  key={listing._id}
                  onClick={() => handleListingClick(listing._id)}
                >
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
          <NoListings>
            <NoListingsTitle>Brak ogłoszeń w tej kategorii</NoListingsTitle>
            <NoListingsText>
              Nie ma jeszcze żadnych ogłoszeń w kategorii "{categoryInfo.title}".
              Bądź pierwszy i dodaj swoje ogłoszenie!
            </NoListingsText>
            <PrimaryButton onClick={() => navigate(`/dodaj?category=${category}`)}>
              Dodaj ogłoszenie
            </PrimaryButton>
          </NoListings>
        )}
      </div>
    </CategoryContainer>
  );
};

export default CategoryListings;
