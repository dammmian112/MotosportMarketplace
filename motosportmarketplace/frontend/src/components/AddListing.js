import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AddListingContainer = styled.div`
  min-height: 100vh;
  background: #000000;
  color: #FFFFFF;
  padding: 120px 0 80px;
`;

const FormContainer = styled.div`
  max-width: 1000px;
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

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

const Section = styled.div`
  border: 2px solid #FFFFFF;
  padding: 30px;
  background: #0A0A0A;
  display: flex;
  flex-direction: column;
  gap: 25px;
`;

const SectionTitle = styled.h2`
  font-family: "Montserrat", sans-serif;
  font-size: 1.8rem;
  font-weight: 800;
  color: #FFFFFF;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const SectionDescription = styled.p`
  color: #CCCCCC;
  margin: 0;
  line-height: 1.6;
  font-size: 1rem;
`;

const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 25px;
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

const PriceSuggestionButton = styled.button`
  font-family: "Inter", sans-serif;
  font-weight: 600;
  padding: 10px 15px;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border: 2px solid #FF0B55;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
  background: transparent;
  color: #FF0B55;
  display: flex;
  align-items: center;
  gap: 8px;
  
  &:hover {
    background: #FF0B55;
    color: #FFFFFF;
  }
  
  &:disabled {
    background: #333333;
    border-color: #333333;
    color: #666666;
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const PriceInputContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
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

const EditorContainer = styled.div`
  border: 2px solid #FFFFFF;
  background: #000000;
  transition: all 0.3s ease;
  
  &:focus-within {
    border-color: #FF0B55;
    box-shadow: 0 0 0 2px rgba(255, 11, 85, 0.2);
  }
`;

const Toolbar = styled.div`
  display: flex;
  gap: 5px;
  padding: 10px;
  border-bottom: 2px solid #FFFFFF;
  background: #111111;
  flex-wrap: wrap;
`;

const ToolbarButton = styled.button`
  background: transparent;
  border: 1px solid #FFFFFF;
  color: #FFFFFF;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 35px;
  
  &:hover {
    background: #FF0B55;
    border-color: #FF0B55;
  }
  
  &.active {
    background: #FF0B55;
    border-color: #FF0B55;
  }
`;

const EditorContent = styled.div`
  min-height: 200px;
  padding: 15px;
  font-family: "Inter", sans-serif;
  font-size: 1rem;
  color: #FFFFFF !important;
  background: #000000;
  overflow-y: auto;
  max-height: 400px;
  caret-color: #FFFFFF !important;
  -webkit-text-fill-color: #FFFFFF !important;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  &[contenteditable="true"] {
    caret-color: #FFFFFF !important;
  }
  
  &[contenteditable="true"]:empty:before {
    content: attr(placeholder);
    color: #CCCCCC;
    pointer-events: none;
  }
  
  * {
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
    -webkit-text-fill-color: #FFFFFF !important;
  }
  
  p {
    margin: 0 0 10px 0;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  ul, ol {
    margin: 10px 0;
    padding-left: 30px;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  li {
    margin: 5px 0;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  strong {
    font-weight: 700;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  em {
    font-style: italic;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  u {
    text-decoration: underline;
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  div {
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  span {
    color: #FFFFFF !important;
    caret-color: #FFFFFF !important;
  }
  
  /* Wymuszenie widocznego kursora dla wszystkich elementów */
  &[contenteditable="true"] * {
    caret-color: #FFFFFF !important;
  }
`;

const Select = styled.select`
  font-family: "Inter", sans-serif;
  padding: 15px;
  border: 2px solid #FFFFFF;
  background: #000000;
  color: #FFFFFF;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #FF0B55;
  }
  
  option {
    background: #000000;
    color: #FFFFFF;
  }
`;

const FileInput = styled.input`
  font-family: "Inter", sans-serif;
  font-weight: 400;
  background: #000000;
  color: #FFFFFF;
  border: 2px solid #FFFFFF;
  padding: 15px;
  
  &::file-selector-button {
    background: #FF0B55;
    color: #FFFFFF;
    padding: 8px 16px;
    border: none;
    cursor: pointer;
    margin-right: 10px;
    transition: background 0.3s ease;
    font-family: "Inter", sans-serif;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  &::file-selector-button:hover {
    background: #FFFFFF;
    color: #FF0B55;
  }
  
  &:disabled::file-selector-button {
    background: #666666;
    color: #FFFFFF;
    cursor: not-allowed;
    opacity: 0.6;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ImagePreview = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
  margin-top: 15px;
`;

const PreviewImage = styled.div`
  position: relative;
  height: 150px;
  overflow: hidden;
  background: #000000;
  border: 2px solid #FFFFFF;
`;

const PreviewImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const RemoveButton = styled.button`
  position: absolute;
  top: 5px;
  right: 5px;
  background: rgba(255, 0, 0, 0.8);
  color: white;
  border: none;
  width: 25px;
  height: 25px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  
  &:hover {
    background: rgba(255, 0, 0, 1);
  }
`;

const initialCarDetails = {
  brand: '',
  model: '',
  year: '',
  mileage: '',
  engineCapacity: '',
  enginePower: '',
  fuelType: '',
  transmission: '',
  bodyType: '',
  steeringWheel: '',
  color: '',
  condition: ''
};

const carFieldOrder = Object.keys(initialCarDetails);
const numericCarFields = ['year', 'mileage', 'engineCapacity', 'enginePower'];

// Proste szczegóły dla innych kategorii
const initialPartsDetails = {
  partType: '',
  partCondition: ''
};

const initialAccessoriesDetails = {
  accessoryType: '',
  accessoryCondition: ''
};

const initialServicesDetails = {
  serviceType: '',
  serviceScope: ''
};

const fuelOptions = [
  { value: 'benzyna', label: 'Benzyna' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'hybryda', label: 'Hybryda' },
  { value: 'elektryczny', label: 'Elektryczny' },
  { value: 'lpg', label: 'LPG' },
  { value: 'inne', label: 'Inne' }
];

const transmissionOptions = [
  { value: 'manualna', label: 'Manualna' },
  { value: 'automatyczna', label: 'Automatyczna' },
  { value: 'inne', label: 'Inna' }
];

const bodyTypeOptions = [
  { value: 'sedan', label: 'Sedan' },
  { value: 'kombi', label: 'Kombi' },
  { value: 'hatchback', label: 'Hatchback' },
  { value: 'suv', label: 'SUV' },
  { value: 'coupe', label: 'Coupe' },
  { value: 'kabriolet', label: 'Kabriolet' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'inne', label: 'Inne' }
];

const steeringWheelOptions = [
  { value: 'lewa', label: 'Lewa' },
  { value: 'prawa', label: 'Prawa' }
];

const conditionOptions = [
  { value: 'nieuszkodzony', label: 'Nieuszkodzony' },
  { value: 'uszkodzony', label: 'Uszkodzony' }
];

// Opcje prostych filtrów dla innych kategorii
const partsTypeOptions = [
  { value: 'silnik', label: 'Silnik / osprzęt' },
  { value: 'zawieszenie', label: 'Zawieszenie' },
  { value: 'hamulce', label: 'Hamulce' },
  { value: 'nadwozie', label: 'Nadwozie' },
  { value: 'elektryka', label: 'Elektryka' },
  { value: 'inne', label: 'Inne' }
];

const partsConditionOptions = [
  { value: 'nowa', label: 'Nowa' },
  { value: 'używana', label: 'Używana' },
  { value: 'uszkodzona', label: 'Uszkodzona' }
];

const accessoriesTypeOptions = [
  { value: 'wnetrze', label: 'Wnętrze' },
  { value: 'zewnetrzne', label: 'Zewnętrzne' },
  { value: 'multimedia', label: 'Multimedia' },
  { value: 'bezpieczenstwo', label: 'Bezpieczeństwo' },
  { value: 'inne', label: 'Inne' }
];

const accessoriesConditionOptions = [
  { value: 'nowy', label: 'Nowy' },
  { value: 'używany', label: 'Używany' }
];

const servicesTypeOptions = [
  { value: 'mechanika', label: 'Mechanika / serwis' },
  { value: 'detailing', label: 'Detailing / myjnia' },
  { value: 'tuning', label: 'Tuning / modyfikacje' },
  { value: 'diagnostyka', label: 'Diagnostyka / elektronika' },
  { value: 'inne', label: 'Inne' }
];

const servicesScopeOptions = [
  { value: 'stacjonarna', label: 'Stacjonarna' },
  { value: 'mobilna', label: 'Mobilna' },
  { value: 'online', label: 'Online' }
];

const carFieldLabels = {
  brand: 'Marka',
  model: 'Model',
  year: 'Rocznik',
  mileage: 'Przebieg',
  engineCapacity: 'Pojemność silnika',
  enginePower: 'Moc silnika',
  fuelType: 'Rodzaj paliwa',
  transmission: 'Skrzynia biegów',
  bodyType: 'Typ nadwozia',
  steeringWheel: 'Strona kierownicy',
  color: 'Kolor',
  condition: 'Stan pojazdu'
};

const AddListing = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();
  
  // Pobierz kategorię z URL, jeśli jest dostępna
  const categoryFromUrl = searchParams.get('category');
  const defaultCategory = categoryFromUrl || 'samochody';
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: defaultCategory,
    price: '',
    location: '',
    contact: '',
    ...initialCarDetails,
    ...initialPartsDetails,
    ...initialAccessoriesDetails,
    ...initialServicesDetails
  });
  const [images, setImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggestingPrice, setSuggestingPrice] = useState(false);
  const editorRef = React.useRef(null);
  const isCarListing = formData.category === 'samochody';
  const isPartsListing = formData.category === 'czesci';
  const isAccessoriesListing = formData.category === 'akcesoria';
  const isServicesListing = formData.category === 'uslugi';
  const carDetailsValid = useMemo(() => {
    if (!isCarListing) {
      return true;
    }

    for (const field of carFieldOrder) {
      const value = formData[field];
      if (value === undefined || value === null || value.toString().trim() === '') {
        return false;
      }
    }

    const year = parseInt(formData.year, 10);
    const currentYearLimit = new Date().getFullYear() + 1;
    if (Number.isNaN(year) || year < 1900 || year > currentYearLimit) {
      return false;
    }

    const mileage = parseFloat(formData.mileage);
    if (Number.isNaN(mileage) || mileage < 0) {
      return false;
    }

    const engineCapacity = parseFloat(formData.engineCapacity);
    if (Number.isNaN(engineCapacity) || engineCapacity <= 0) {
      return false;
    }

    const enginePower = parseFloat(formData.enginePower);
    if (Number.isNaN(enginePower) || enginePower <= 0) {
      return false;
    }

    return true;
  }, [formData, isCarListing]);

  const partsDetailsValid = useMemo(() => {
    if (!isPartsListing) {
      return true;
    }
    return (
      formData.partType &&
      formData.partType.toString().trim() !== '' &&
      formData.partCondition &&
      formData.partCondition.toString().trim() !== ''
    );
  }, [formData, isPartsListing]);

  const accessoriesDetailsValid = useMemo(() => {
    if (!isAccessoriesListing) {
      return true;
    }
    return (
      formData.accessoryType &&
      formData.accessoryType.toString().trim() !== '' &&
      formData.accessoryCondition &&
      formData.accessoryCondition.toString().trim() !== ''
    );
  }, [formData, isAccessoriesListing]);

  const servicesDetailsValid = useMemo(() => {
    if (!isServicesListing) {
      return true;
    }
    return (
      formData.serviceType &&
      formData.serviceType.toString().trim() !== '' &&
      formData.serviceScope &&
      formData.serviceScope.toString().trim() !== ''
    );
  }, [formData, isServicesListing]);
  
  // Przekieruj jeśli użytkownik nie jest zalogowany (ale tylko po zakończeniu ładowania)
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Ustaw kategorię z URL przy załadowaniu komponentu
  useEffect(() => {
    if (categoryFromUrl) {
      setFormData(prev => ({
        ...prev,
        category: categoryFromUrl
      }));
    }
  }, [categoryFromUrl]);

  // Inicjalizuj edytor z wartością description
  useEffect(() => {
    if (editorRef.current && formData.description && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = formData.description;
    }
  }, []);
  
  // Pokaż loading podczas sprawdzania autoryzacji
  if (authLoading) {
    return (
      <AddListingContainer>
        <div className="container">
          <FormContainer>
            <Title>Ładowanie...</Title>
          </FormContainer>
        </div>
      </AddListingContainer>
    );
  }
  
  // Pokaż nic jeśli użytkownik nie jest zalogowany
  if (!isAuthenticated) {
    return null;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDescriptionChange = () => {
    if (editorRef.current) {
      const htmlContent = editorRef.current.innerHTML;
      setFormData(prev => ({
        ...prev,
        description: htmlContent
      }));
    }
  };

  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
      // Wymuszenie widoczności kursora
      const selection = window.getSelection();
      const range = selection.getRangeAt(0);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
      handleDescriptionChange();
    }
  };

  const insertList = (ordered = false) => {
    formatText(ordered ? 'insertOrderedList' : 'insertUnorderedList');
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Sprawdź limit obrazów
    if (images.length + files.length > 5) {
      alert('Możesz dodać maksymalnie 5 zdjęć.');
      return;
    }
    
    setImages(prev => [...prev, ...files]);
    
    // Tworzenie podglądu
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImages(prev => [...prev, {
          id: Date.now() + Math.random(),
          src: e.target.result,
          file: file
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id) => {
    setPreviewImages(prev => {
      const updatedPreviews = prev.filter(img => img.id !== id);
      // Usuń również z images array - znajdź indeks obrazu do usunięcia
      const imageToRemove = prev.find(img => img.id === id);
      if (imageToRemove) {
        setImages(currentImages => {
          const imageIndex = currentImages.findIndex(img => img === imageToRemove.file);
          if (imageIndex !== -1) {
            return currentImages.filter((_, index) => index !== imageIndex);
          }
          return currentImages;
        });
      }
      return updatedPreviews;
    });
  };

  const handleSuggestPrice = async () => {
    if (!formData.brand || !formData.model || !formData.year) {
      alert('Wypełnij najpierw markę, model i rocznik, aby otrzymać sugestię ceny.');
      return;
    }

    setSuggestingPrice(true);
    try {
      const response = await axios.post('/api/ai/suggest-price', {
        brand: formData.brand,
        model: formData.model,
        year: formData.year,
        mileage: formData.mileage || undefined,
        engineCapacity: formData.engineCapacity || undefined,
        enginePower: formData.enginePower || undefined,
        fuelType: formData.fuelType || undefined,
        condition: formData.condition || undefined
      });

      if (response.data.suggestedPrice) {
        setFormData(prev => ({
          ...prev,
          price: response.data.suggestedPrice.toString()
        }));
        alert(`Sugerowana cena: ${new Intl.NumberFormat('pl-PL', {
          style: 'currency',
          currency: 'PLN'
        }).format(response.data.suggestedPrice)}`);
      }
    } catch (error) {
      console.error('Błąd podczas sugerowania ceny:', error);
      alert('Nie udało się wygenerować sugestii ceny. Spróbuj ponownie.');
    } finally {
      setSuggestingPrice(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Walidacja formularza
    if (!formData.title.trim()) {
      alert('Proszę wprowadzić tytuł ogłoszenia.');
      return;
    }
    
    // Pobierz tekst z edytora (bez HTML tagów dla walidacji)
    const editorText = editorRef.current ? editorRef.current.innerText || editorRef.current.textContent : '';
    if (!editorText.trim()) {
      alert('Proszę wprowadzić opis ogłoszenia.');
      return;
    }
    
    // Zaktualizuj description z HTML z edytora
    if (editorRef.current) {
      const htmlContent = editorRef.current.innerHTML;
      setFormData(prev => ({
        ...prev,
        description: htmlContent
      }));
    }
    
    if (!formData.price || parseFloat(formData.price) <= 0) {
      alert('Proszę wprowadzić poprawną cenę.');
      return;
    }
    
    if (!formData.location.trim()) {
      alert('Proszę wprowadzić lokalizację.');
      return;
    }
    
    if (!formData.contact.trim()) {
      alert('Proszę wprowadzić dane kontaktowe.');
      return;
    }
    
    if (isCarListing) {
      for (const field of carFieldOrder) {
        const value = formData[field];
        if (!value || value.toString().trim() === '') {
          alert(`Proszę uzupełnić pole: ${carFieldLabels[field]}.`);
          return;
        }
      }

      const currentYearLimit = new Date().getFullYear() + 1;
      const year = parseInt(formData.year, 10);
      if (Number.isNaN(year) || year < 1900 || year > currentYearLimit) {
        alert('Podaj prawidłowy rok produkcji (1900 - bieżący rok + 1).');
        return;
      }

      const mileage = parseFloat(formData.mileage);
      if (Number.isNaN(mileage) || mileage < 0) {
        alert('Przebieg musi być liczbą dodatnią.');
        return;
      }

      const engineCapacity = parseFloat(formData.engineCapacity);
      if (Number.isNaN(engineCapacity) || engineCapacity <= 0) {
        alert('Pojemność silnika musi być większa od zera.');
        return;
      }

      const enginePower = parseFloat(formData.enginePower);
      if (Number.isNaN(enginePower) || enginePower <= 0) {
        alert('Moc silnika musi być większa od zera.');
        return;
      }
    }

    if (isPartsListing && !partsDetailsValid) {
      alert('Proszę uzupełnić podstawowe informacje o części (rodzaj i stan).');
      return;
    }

    if (isAccessoriesListing && !accessoriesDetailsValid) {
      alert('Proszę uzupełnić podstawowe informacje o akcesorium (rodzaj i stan).');
      return;
    }

    if (isServicesListing && !servicesDetailsValid) {
      alert('Proszę uzupełnić podstawowe informacje o usłudze (typ i forma realizacji).');
      return;
    }
    
    setLoading(true);

    try {
      // Pobierz aktualną zawartość z edytora
      const htmlDescription = editorRef.current ? editorRef.current.innerHTML : formData.description;
      
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title.trim());
      formDataToSend.append('description', htmlDescription);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('location', formData.location.trim());
      formDataToSend.append('contact', formData.contact.trim());
      formDataToSend.append('userId', user._id);
      
      carFieldOrder.forEach(field => {
        if (formData[field] !== undefined && formData[field] !== null && formData[field] !== '') {
          formDataToSend.append(field, formData[field]);
        }
      });

      // Proste pola filtrów dla innych kategorii – zapisujemy tylko gdy wypełnione
      if (formData.partType) {
        formDataToSend.append('partType', formData.partType);
      }
      if (formData.partCondition) {
        formDataToSend.append('partCondition', formData.partCondition);
      }
      if (formData.accessoryType) {
        formDataToSend.append('accessoryType', formData.accessoryType);
      }
      if (formData.accessoryCondition) {
        formDataToSend.append('accessoryCondition', formData.accessoryCondition);
      }
      if (formData.serviceType) {
        formDataToSend.append('serviceType', formData.serviceType);
      }
      if (formData.serviceScope) {
        formDataToSend.append('serviceScope', formData.serviceScope);
      }

      images.forEach(image => {
        formDataToSend.append('images', image);
      });

      await axios.post('/api/listings', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('Ogłoszenie zostało dodane pomyślnie!');
      navigate('/');
    } catch (error) {
      console.error('Błąd podczas dodawania ogłoszenia:', error);
      const errorMessage = error.response?.data?.message || 'Wystąpił błąd podczas dodawania ogłoszenia. Spróbuj ponownie.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AddListingContainer>
      <div className="container">
        <FormContainer>
          <Title>Dodaj nowe ogłoszenie</Title>
          
          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label htmlFor="title">Tytuł ogłoszenia *</Label>
              <Input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                placeholder="np. BMW E46 330i, 2003 rok"
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="description">Opis *</Label>
              <EditorContainer>
                <Toolbar>
                  <ToolbarButton
                    type="button"
                    onClick={() => formatText('bold')}
                    title="Pogrubienie"
                  >
                    <strong>B</strong>
                  </ToolbarButton>
                  <ToolbarButton
                    type="button"
                    onClick={() => formatText('italic')}
                    title="Kursywa"
                  >
                    <em>I</em>
                  </ToolbarButton>
                  <ToolbarButton
                    type="button"
                    onClick={() => formatText('underline')}
                    title="Podkreślenie"
                  >
                    <u>U</u>
                  </ToolbarButton>
                  <div style={{ width: '1px', background: '#FFFFFF', margin: '0 5px' }} />
                  <ToolbarButton
                    type="button"
                    onClick={() => insertList(false)}
                    title="Lista punktowana"
                  >
                    •
                  </ToolbarButton>
                  <ToolbarButton
                    type="button"
                    onClick={() => insertList(true)}
                    title="Lista numerowana"
                  >
                    1.
                  </ToolbarButton>
                  <div style={{ width: '1px', background: '#FFFFFF', margin: '0 5px' }} />
                  <ToolbarButton
                    type="button"
                    onClick={() => formatText('justifyLeft')}
                    title="Wyrównaj do lewej"
                  >
                    ⬅
                  </ToolbarButton>
                  <ToolbarButton
                    type="button"
                    onClick={() => formatText('justifyCenter')}
                    title="Wyśrodkuj"
                  >
                    ⬌
                  </ToolbarButton>
                  <ToolbarButton
                    type="button"
                    onClick={() => formatText('justifyRight')}
                    title="Wyrównaj do prawej"
                  >
                    ➡
                  </ToolbarButton>
                </Toolbar>
                <EditorContent
                  ref={editorRef}
                  contentEditable
                  onInput={handleDescriptionChange}
                  onBlur={handleDescriptionChange}
                  onFocus={(e) => {
                    // Wymuszenie widoczności kursora przy focusie
                    const selection = window.getSelection();
                    if (selection.rangeCount === 0) {
                      const range = document.createRange();
                      range.selectNodeContents(e.target);
                      range.collapse(false);
                      selection.addRange(range);
                    }
                  }}
                  onClick={(e) => {
                    // Wymuszenie widoczności kursora przy kliknięciu
                    if (editorRef.current) {
                      editorRef.current.focus();
                    }
                  }}
                  placeholder="Szczegółowy opis przedmiotu/usługi..."
                />
              </EditorContainer>
              <small style={{ color: '#CCCCCC', marginTop: '5px', display: 'block' }}>
                Możesz formatować tekst używając przycisków powyżej (pogrubienie, kursywa, listy itp.)
              </small>
            </FormGroup>

            <FormRow>
              <FormGroup>
                <Label htmlFor="category">Kategoria *</Label>
                <Select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="samochody">Samochody</option>
                  <option value="czesci">Części</option>
                  <option value="akcesoria">Akcesoria</option>
                  <option value="uslugi">Usługi</option>
                </Select>
              </FormGroup>

              <FormGroup>
                <Label htmlFor="price">Cena (PLN) *</Label>
                <PriceInputContainer>
                  <Input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                  {isCarListing && (
                    <PriceSuggestionButton
                      type="button"
                      onClick={handleSuggestPrice}
                      disabled={suggestingPrice || !formData.brand || !formData.model || !formData.year}
                    >
                      {suggestingPrice ? 'Sugerowanie...' : 'Zaproponuj cenę (AI)'}
                    </PriceSuggestionButton>
                  )}
                </PriceInputContainer>
              </FormGroup>
            </FormRow>

            {isCarListing && (
              <Section>
                <div>
                  <SectionTitle>Szczegóły pojazdu</SectionTitle>
                  <SectionDescription>
                    Dokładne dane techniczne pomagają kupującym szybciej znaleźć Twoje auto i podejmować decyzje.
                  </SectionDescription>
                </div>

                <FieldGrid>
                  <FormGroup>
                    <Label htmlFor="brand">Marka *</Label>
                    <Input
                      type="text"
                      id="brand"
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      placeholder="np. BMW"
                      required={isCarListing}
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="model">Model *</Label>
                    <Input
                      type="text"
                      id="model"
                      name="model"
                      value={formData.model}
                      onChange={handleInputChange}
                      placeholder="np. M3"
                      required={isCarListing}
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="year">Rocznik *</Label>
                    <Input
                      type="number"
                      id="year"
                      name="year"
                      value={formData.year}
                      onChange={handleInputChange}
                      placeholder="np. 2018"
                      required={isCarListing}
                      min="1900"
                      max={new Date().getFullYear() + 1}
                    />
                  </FormGroup>
                </FieldGrid>

                <FieldGrid>
                  <FormGroup>
                    <Label htmlFor="mileage">Przebieg (km) *</Label>
                    <Input
                      type="number"
                      id="mileage"
                      name="mileage"
                      value={formData.mileage}
                      onChange={handleInputChange}
                      placeholder="np. 120000"
                      required={isCarListing}
                      min="0"
                      step="100"
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="engineCapacity">Pojemność silnika (cm³) *</Label>
                    <Input
                      type="number"
                      id="engineCapacity"
                      name="engineCapacity"
                      value={formData.engineCapacity}
                      onChange={handleInputChange}
                      placeholder="np. 2998"
                      required={isCarListing}
                      min="0"
                      step="10"
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="enginePower">Moc silnika (KM) *</Label>
                    <Input
                      type="number"
                      id="enginePower"
                      name="enginePower"
                      value={formData.enginePower}
                      onChange={handleInputChange}
                      placeholder="np. 450"
                      required={isCarListing}
                      min="0"
                    />
                  </FormGroup>
                </FieldGrid>

                <FieldGrid>
                  <FormGroup>
                    <Label htmlFor="fuelType">Rodzaj paliwa *</Label>
                    <Select
                      id="fuelType"
                      name="fuelType"
                      value={formData.fuelType}
                      onChange={handleInputChange}
                      required={isCarListing}
                    >
                      <option value="">Wybierz</option>
                      {fuelOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="transmission">Skrzynia biegów *</Label>
                    <Select
                      id="transmission"
                      name="transmission"
                      value={formData.transmission}
                      onChange={handleInputChange}
                      required={isCarListing}
                    >
                      <option value="">Wybierz</option>
                      {transmissionOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="bodyType">Typ nadwozia *</Label>
                    <Select
                      id="bodyType"
                      name="bodyType"
                      value={formData.bodyType}
                      onChange={handleInputChange}
                      required={isCarListing}
                    >
                      <option value="">Wybierz</option>
                      {bodyTypeOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                </FieldGrid>

                <FieldGrid>
                  <FormGroup>
                    <Label htmlFor="steeringWheel">Strona kierownicy *</Label>
                    <Select
                      id="steeringWheel"
                      name="steeringWheel"
                      value={formData.steeringWheel}
                      onChange={handleInputChange}
                      required={isCarListing}
                    >
                      <option value="">Wybierz</option>
                      {steeringWheelOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="color">Kolor *</Label>
                    <Input
                      type="text"
                      id="color"
                      name="color"
                      value={formData.color}
                      onChange={handleInputChange}
                      placeholder="np. Czarny metalik"
                      required={isCarListing}
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="condition">Stan pojazdu *</Label>
                    <Select
                      id="condition"
                      name="condition"
                      value={formData.condition}
                      onChange={handleInputChange}
                      required={isCarListing}
                    >
                      <option value="">Wybierz</option>
                      {conditionOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                </FieldGrid>
              </Section>
            )}

            {isPartsListing && (
              <Section>
                <div>
                  <SectionTitle>Szczegóły części</SectionTitle>
                  <SectionDescription>
                    Uzupełnij podstawowe informacje o sprzedawanej części, aby kupujący łatwiej ją znaleźli.
                  </SectionDescription>
                </div>

                <FieldGrid>
                  <FormGroup>
                    <Label htmlFor="partType">Rodzaj części *</Label>
                    <Select
                      id="partType"
                      name="partType"
                      value={formData.partType}
                      onChange={handleInputChange}
                      required={isPartsListing}
                    >
                      <option value="">Wybierz</option>
                      {partsTypeOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="partCondition">Stan części *</Label>
                    <Select
                      id="partCondition"
                      name="partCondition"
                      value={formData.partCondition}
                      onChange={handleInputChange}
                      required={isPartsListing}
                    >
                      <option value="">Wybierz</option>
                      {partsConditionOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                </FieldGrid>
              </Section>
            )}

            {isAccessoriesListing && (
              <Section>
                <div>
                  <SectionTitle>Szczegóły akcesoriów</SectionTitle>
                  <SectionDescription>
                    Określ typ akcesorium i jego stan, aby ogłoszenie było bardziej czytelne.
                  </SectionDescription>
                </div>

                <FieldGrid>
                  <FormGroup>
                    <Label htmlFor="accessoryType">Rodzaj akcesorium *</Label>
                    <Select
                      id="accessoryType"
                      name="accessoryType"
                      value={formData.accessoryType}
                      onChange={handleInputChange}
                      required={isAccessoriesListing}
                    >
                      <option value="">Wybierz</option>
                      {accessoriesTypeOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="accessoryCondition">Stan akcesorium *</Label>
                    <Select
                      id="accessoryCondition"
                      name="accessoryCondition"
                      value={formData.accessoryCondition}
                      onChange={handleInputChange}
                      required={isAccessoriesListing}
                    >
                      <option value="">Wybierz</option>
                      {accessoriesConditionOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                </FieldGrid>
              </Section>
            )}

            {isServicesListing && (
              <Section>
                <div>
                  <SectionTitle>Szczegóły usługi</SectionTitle>
                  <SectionDescription>
                    Podaj typ usługi oraz formę jej realizacji, aby klienci wiedzieli, czego się spodziewać.
                  </SectionDescription>
                </div>

                <FieldGrid>
                  <FormGroup>
                    <Label htmlFor="serviceType">Rodzaj usługi *</Label>
                    <Select
                      id="serviceType"
                      name="serviceType"
                      value={formData.serviceType}
                      onChange={handleInputChange}
                      required={isServicesListing}
                    >
                      <option value="">Wybierz</option>
                      {servicesTypeOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                  <FormGroup>
                    <Label htmlFor="serviceScope">Forma realizacji *</Label>
                    <Select
                      id="serviceScope"
                      name="serviceScope"
                      value={formData.serviceScope}
                      onChange={handleInputChange}
                      required={isServicesListing}
                    >
                      <option value="">Wybierz</option>
                      {servicesScopeOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  </FormGroup>
                </FieldGrid>
              </Section>
            )}

            <FormRow>
              <FormGroup>
                <Label htmlFor="location">Lokalizacja *</Label>
                <Input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  placeholder="np. Warszawa, Kraków"
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="contact">Numer telefonu *</Label>
                <Input
                  type="tel"
                  id="contact"
                  name="contact"
                  value={formData.contact}
                  onChange={handleInputChange}
                  required
                  placeholder="np. 123 456 789"
                  pattern="[0-9\s\+\-\(\)]+"
                />
              </FormGroup>
            </FormRow>

            <FormGroup>
              <Label htmlFor="images">Zdjęcia (maksymalnie 5)</Label>
              <FileInput
                type="file"
                id="images"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                disabled={images.length >= 5}
              />
              <small>
                Możesz dodać maksymalnie 5 zdjęć. Każde zdjęcie nie może przekraczać 5MB. 
                {images.length > 0 && ` Dodano: ${images.length}/5 zdjęć.`}
              </small>
            </FormGroup>

            {previewImages.length > 0 && (
              <ImagePreview>
                {previewImages.map((img) => (
                  <PreviewImage key={img.id}>
                    <PreviewImg src={img.src} alt="Podgląd" />
                    <RemoveButton onClick={() => removeImage(img.id)}>×</RemoveButton>
                  </PreviewImage>
                ))}
              </ImagePreview>
            )}

            <SubmitButton 
              type="submit" 
              disabled={
                loading || 
                !formData.title.trim() || 
                !(editorRef.current?.innerText?.trim()) || 
                !formData.price || 
                !formData.location.trim() || 
                !formData.contact.trim() ||
                !carDetailsValid ||
                !partsDetailsValid ||
                !accessoriesDetailsValid ||
                !servicesDetailsValid
              }
            >
              {loading ? 'Dodawanie...' : 'Dodaj ogłoszenie'}
            </SubmitButton>
          </Form>
        </FormContainer>
      </div>
    </AddListingContainer>
  );
};

export default AddListing;
