
import { useState, useEffect } from 'react';
import Button from '../../components/base/Button';

interface Registration {
  id: string;
  nombre_completo: string;
  nombre_pareja: string;
  categoria: string;
  talla_playera: string;
  talla_playera_pareja: string;
  numero_celular: string;
  correo_electronico: string;
  ya_afiliado: string;
  es_foraneo: string;
  dia_bloquear: string;
  horario_bloquear: string;
  disponibilidad_mananas: string;
  torneo_id: string;
  torneo_nombre: string;
  fecha_registro: string;
  estado: string;
  // Campos legacy para compatibilidad
  nombre_companero?: string | null;
  club?: string;
  telefono?: string;
  email?: string;
}

interface Tournament {
  id: string;
  name: string;
  date_start: string;
  date_end: string;
  venue: string;
  description: string;
  image_url: string;
  categories: string[];
  prizes: string;
  status: string;
  registration_enabled: boolean;
  created_at: string;
  updated_at: string;
}

interface Venue {
  id: string;
  name: string;
  address: string;
  description: string;
  image_url: string;
  created_at: string;
  updated_at: string;
  // Additional optional fields
  courts_count?: number;
  city?: string;
  state?: string;
}

interface NewsArticle {
  id: string;
  title: string;
  story: string;
  tournament_id?: string;
  venue_id?: string;
  images: string[];
  category: string;
  author: string;
  published: boolean;
  created_at: string;
  updated_at: string;
  tournaments?: { id: string; name: string } | null;
  venues?: { id: string; name: string } | null;
}

interface Sponsor {
  id: string;
  name: string;
  logo_url: string;
  description: string;
  website_url: string;
  active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedTournament, setSelectedTournament] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('registrations');
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
  const [editingSponsor, setEditingSponsor] = useState<Sponsor | null>(null);
  const [showTournamentModal, setShowTournamentModal] = useState(false);
  const [showVenueModal, setShowVenueModal] = useState(false);
  const [showSponsorModal, setShowSponsorModal] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePosition, setImagePosition] = useState<'object-top' | 'object-center' | 'object-bottom'>('object-top');

  const [tournamentForm, setTournamentForm] = useState({
    name: '',
    date_start: '',
    date_end: '',
    venue: '',
    description: '',
    image_url: '',
    categories: [] as string[],
    prizes: '',
    status: 'proximo',
    registration_enabled: true
  });

  const [venueForm, setVenueForm] = useState({
    name: '',
    address: '',
    description: '',
    image_url: '',
    courts_count: 1,
    city: 'Acapulco',
    state: 'Guerrero'
  });

  const [sponsorForm, setSponsorForm] = useState({
    name: '',
    logo_url: '',
    description: '',
    website_url: '',
    active: true,
    display_order: 0
  });

  const [venueImages, setVenueImages] = useState<File[]>([]);
  const [venueImagePreviews, setVenueImagePreviews] = useState<string[]>([]);

  const [news, setNews] = useState<NewsArticle[]>([]);
  const [editingNews, setEditingNews] = useState<NewsArticle | null>(null);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [newsImages, setNewsImages] = useState<File[]>([]);
  const [newsImagePreviews, setNewsImagePreviews] = useState<string[]>([]);

  // Agregar estado faltante para el formulario de noticias
  const [newsForm, setNewsForm] = useState({
    title: '',
    story: '',
    tournament_id: '',
    venue_id: '',
    images: [] as string[],
    category: 'General',
    author: 'Equipo CUNA',
    published: true
  });

  const newsCategories = [
    'General', 'Resultados', 'Próximos Torneos', 'Entrevistas', 'Novedades'
  ];

  const availableCategories = [
    'Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta', 'Séptima', 'Octava',
    'Femenil A', 'Femenil B', 'Femenil C', 'Femenil D', 'Femenil E',
    'Mixtos B', 'Mixtos C', 'Mixtos D',
    'Infantil'
  ];

  // Función para crear fecha en zona horaria de México
  const createMexicoDate = (dateString: string) => {
    const date = new Date(dateString + 'T00:00:00');
    // Ajustar a zona horaria de México (UTC-6)
    const mexicoOffset = -6 * 60; // -6 horas en minutos
    const utc = date.getTime() + (date.getTimezoneOffset() * 60000);
    return new Date(utc + (mexicoOffset * 60000));
  };

  // Función para obtener la fecha actual en zona horaria de México
  const getMexicoCurrentDate = () => {
    const now = new Date();
    const mexicoOffset = -6 * 60; // -6 horas en minutos
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const mexicoTime = new Date(utc + (mexicoOffset * 60000));
    mexicoTime.setHours(0, 0, 0, 0);
    return mexicoTime;
  };

  // Función para determinar el estado real basado en fechas con zona horaria de México
  const getRealStatus = (dateStart: string, dateEnd: string) => {
    const now = getMexicoCurrentDate();
    const start = createMexicoDate(dateStart);
    const end = createMexicoDate(dateEnd);
    
    // Normalizar fechas para comparar solo día, mes y año
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    if (now < start) {
      return 'proximo'; // El torneo aún no ha comenzado
    } else if (now >= start && now <= end) {
      return 'activo'; // El torneo está en curso
    } else {
      return 'finalizado'; // El torneo ya terminó
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token));
        if (decoded.expires > Date.now()) {
          setIsLoggedIn(true);
          fetchRegistrations(token);
          fetchTournaments();
          fetchVenues();
          fetchNews();
          fetchSponsors();
        } else {
          localStorage.removeItem('admin_token');
        }
      } catch {
        localStorage.removeItem('admin_token');
      }
    }
  }, []);

  const fetchSponsors = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-sponsors`, {
        headers: {
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });

      const result = await response.json();
      if (result.success) {
        setSponsors(result.data || []);
      }
    } catch (err) {
      console.error('Error al cargar patrocinadores:', err);
    }
  };

  const openSponsorModal = (sponsor?: Sponsor) => {
    if (sponsor) {
      setEditingSponsor(sponsor);
      setSponsorForm({
        name: sponsor.name,
        logo_url: sponsor.logo_url,
        description: sponsor.description,
        website_url: sponsor.website_url,
        active: sponsor.active,
        display_order: sponsor.display_order
      });
      setImagePreview(sponsor.logo_url);
    } else {
      setEditingSponsor(null);
      setSponsorForm({
        name: '',
        logo_url: '',
        description: '',
        website_url: '',
        active: true,
        display_order: 0
      });
      setImagePreview('');
    }
    setImageFile(null);
    setImagePosition('object-top');
    setShowSponsorModal(true);
  };

  const closeSponsorModal = () => {
    setShowSponsorModal(false);
    setEditingSponsor(null);
    setImageFile(null);
    setImagePreview('');
    setImagePosition('object-top');
    setSponsorForm({
      name: '',
      logo_url: '',
      description: '',
      website_url: '',
      active: true,
      display_order: 0
    });
  };

  const handleSponsorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let finalLogoUrl = sponsorForm.logo_url;

      if (imageFile) {
        setUploadingImage(true);
        try {
          finalLogoUrl = await uploadImageToSupabase(imageFile);
        } catch (uploadError) {
          setError('Error al subir la imagen. Intenta nuevamente.');
          setLoading(false);
          setUploadingImage(false);
          return;
        }
        setUploadingImage(false);
      }

      const token = localStorage.getItem('admin_token');
      const url = editingSponsor 
        ? `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-sponsors?id=${editingSponsor.id}`
        : `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-sponsors`;

      const response = await fetch(url, {
        method: editingSponsor ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          ...sponsorForm,
          logo_url: finalLogoUrl
        })
      });

      const result = await response.json();

      if (result.success) {
        await fetchSponsors();
        closeSponsorModal();
        setError('');
      } else {
        setError(result.error || 'Error al guardar el patrocinador');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  // Función para eliminar patrocinador
  const handleDeleteSponsor = async (id: string) => {
    const confirmDelete = window.confirm('¿Estás seguro de eliminar este patrocinador?');
    if (!confirmDelete) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-sponsors?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });
      
      const result = await response.json();
      if (result.success) {
        await fetchSponsors();
      } else {
        setError(result.error || 'Error al eliminar el patrocinador');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  // Función para eliminar registro
  const handleDeleteRegistration = async (id: string) => {
    const confirmDelete = window.confirm('¿Estás seguro de eliminar este registro? Esta acción no se puede deshacer.');
    if (!confirmDelete) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-registration?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });
      
      const result = await response.json();
      if (result.success) {
        await fetchRegistrations(token);
        setError('');
      } else {
        setError(result.error || 'Error al eliminar el registro');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  // Función para cambiar estado del registro
  const handleUpdateRegistrationStatus = async (id: string, newStatus: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-registration?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          estado: newStatus
        })
      });
      
      const result = await response.json();
      if (result.success) {
        await fetchRegistrations(token);
        setError('');
      } else {
        setError(result.error || 'Error al actualizar el estado');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };
  
  const generateSponsorImageUrl = (prompt: string) => {
    const encodedPrompt = encodeURIComponent(prompt);
    return `https://readdy.ai/api/search-image?query=$%7BencodedPrompt%7D&width=400&height=300&seq=${Date.now()}&orientation=landscape`;
  };

  const handleGenerateSponsorImage = () => {
    if (sponsorForm.name) {
      const prompt = `${sponsorForm.name} brand logo professional sports equipment company clean white background modern design high quality corporate branding`;
      const imageUrl = generateSponsorImageUrl(prompt);
      setSponsorForm(prev => ({ ...prev, logo_url: imageUrl }));
      setImagePreview(imageUrl);
      setImageFile(null);
    }
  };

  const fetchTournaments = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-tournaments`, {
        headers: {
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });

      const result = await response.json();
      if (result.success) {
        setTournaments(result.data);
      }
    } catch (err) {
      console.error('Error al cargar torneos:', err);
    }
  };

  const fetchVenues = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-venues`, {
        headers: {
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });

      const result = await response.json();
      if (result.success) {
        setVenues(result.data || []);
      }
    } catch (err) {
      console.error('Error al cargar sedes:', err);
    }
  };

  const fetchNews = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-news`, {
        headers: {
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });

      const result = await response.json();
      if (result.success) {
        setNews(result.data || []);
      }
    } catch (err) {
      console.error('Error al cargar noticias:', err);
    }
  };

  const openVenueModal = (venue?: Venue) => {
    if (venue) {
      setEditingVenue(venue);
      setVenueForm({
        name: venue.name,
        address: venue.address,
        description: venue.description,
        image_url: venue.image_url,
        courts_count: (venue as any).courts_count || 1,
        city: (venue as any).city || 'Acapulco',
        state: (venue as any).state || 'Guerrero'
      });
      setImagePreview(venue.image_url);
      setVenueImagePreviews(venue.image_url ? [venue.image_url] : []);
    } else {
      setEditingVenue(null);
      setVenueForm({
        name: '',
        address: '',
        description: '',
        image_url: '',
        courts_count: 1,
        city: 'Acapulco',
        state: 'Guerrero'
      });
      setImagePreview('');
      setVenueImagePreviews([]);
    }
    setImageFile(null);
    setVenueImages([]);
    setImagePosition('object-top');
    setShowVenueModal(true);
  };

  const closeVenueModal = () => {
    setShowVenueModal(false);
    setEditingVenue(null);
    setImageFile(null);
    setImagePreview('');
    setImagePosition('object-top');
    setVenueImages([]);
    setVenueImagePreviews([]);
    setVenueForm({
      name: '',
      address: '',
      description: '',
      image_url: '',
      courts_count: 1,
      city: 'Acapulco',
      state: 'Guerrero'
    });
  };

  const handleVenueImagesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const currentTotal = venueImages.length + venueImagePreviews.length;
    
    if (currentTotal + files.length > 5) {
      setError('Máximo 5 imágenes permitidas');
      return;
    }

    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        setError('Solo se permiten archivos de imagen');
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Cada imagen debe ser menor a 5MB');
        return false;
      }
      return true;
    });

    setVenueImages(prev => [...prev, ...validFiles]);

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setVenueImagePreviews(prev => [...prev, result]);
      };
      reader.readAsDataURL(file);
    });

    setError('');
  };

  const removeVenueImage = (index: number) => {
    const isExistingImage = editingVenue && index === 0 && venueForm.image_url;
    
    if (isExistingImage) {
      setVenueForm(prev => ({ ...prev, image_url: '' }));
      setVenueImagePreviews(prev => prev.filter((_, i) => i !== index));
    } else {
      const newImageIndex = editingVenue && venueForm.image_url ? index - 1 : index;
      setVenueImages(prev => prev.filter((_, i) => i !== newImageIndex));
      setVenueImagePreviews(prev => prev.filter((_, i) => i !== index));
    }
  };

  const uploadVenueImages = async (files: File[]): Promise<string[]> => {
    const uploadPromises = files.map(async (file) => {
      const fileName = `venue-${Date.now()}-${Math.random().toString(36).substring(7)}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;
      
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.readAsDataURL(file);
      });

      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/upload-tournament-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          fileName,
          fileData: base64,
          contentType: file.type
        })
      });

      const result = await response.json();
      
      if (result.success) {
        return result.publicUrl;
      } else {
        throw new Error(result.error || 'Error al subir imagen');
      }
    });

    return Promise.all(uploadPromises);
  };

  const handleVenueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let finalImageUrl = venueForm.image_url;
      let additionalImages: string[] = [];

      if (venueImages.length > 0) {
        setUploadingImage(true);
        try {
          const uploadedUrls = await uploadVenueImages(venueImages);
          if (!finalImageUrl && uploadedUrls.length > 0) {
            finalImageUrl = uploadedUrls[0];
            additionalImages = uploadedUrls.slice(1);
          } else {
            additionalImages = uploadedUrls;
          }
        } catch (uploadError) {
          setError('Error al subir las imágenes. Intenta nuevamente.');
          setLoading(false);
          setUploadingImage(false);
          return;
        }
        setUploadingImage(false);
      }

      const token = localStorage.getItem('admin_token');
      const url = editingVenue 
        ? `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-venues?id=${editingVenue.id}`
        : `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-venues`;

      const response = await fetch(url, {
        method: editingVenue ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          ...venueForm,
          image_url: finalImageUrl,
          additional_images: additionalImages
        })
      });

      const result = await response.json();

      if (result.success) {
        await fetchVenues();
        closeVenueModal();
        setError('');
      } else {
        setError(result.error || 'Error al guardar la sede');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/admin-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify(loginData)
      });

      const result = await response.json();

      if (result.success) {
        localStorage.setItem('admin_token', result.token);
        setIsLoggedIn(true);
        fetchRegistrations(result.token);
        fetchTournaments();
        fetchVenues();
        fetchNews();
        fetchSponsors();
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async (token: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/get-registrations`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });

      const result = await response.json();
      if (result.registrations) {
        setRegistrations(result.registrations);
      }
    } catch (err) {
      setError('Error al cargar registros');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setIsLoggedIn(false);
    setRegistrations([]);
    setTournaments([]);
    setVenues([]);
    setNews([]);
    setSponsors([]);
  };

  const openRegistrationModal = (registration: Registration) => {
    setSelectedRegistration(registration);
  };

  const closeRegistrationModal = () => {
    setSelectedRegistration(null);
  };

  const openTournamentModal = (tournament?: Tournament) => {
    if (tournament) {
      setEditingTournament(tournament);
      setTournamentForm({
        name: tournament.name,
        date_start: tournament.date_start,
        date_end: tournament.date_end,
        venue: tournament.venue,
        description: tournament.description,
        image_url: tournament.image_url,
        categories: tournament.categories,
        prizes: tournament.prizes,
        status: tournament.status,
        registration_enabled: tournament.registration_enabled
      });
      setImagePreview(tournament.image_url);
      setImagePosition('object-top');
    } else {
      setEditingTournament(null);
      setTournamentForm({
        name: '',
        date_start: '',
        date_end: '',
        venue: 'Academia Pádel Diamante',
        description: 'Torneo del circuito CUNA en las mejores instalaciones de pádel de Acapulco.',
        image_url: '',
        categories: ['Octava', 'Séptima', 'Sexta', 'Quinta', 'Cuarta', 'Tercera', 'Segunda'],
        prizes: 'Premios en efectivo y trofeos para los primeros 3 lugares de cada categoría',
        status: 'proximo',
        registration_enabled: true
      });
      setImagePreview('');
      setImagePosition('object-top');
    }
    setImageFile(null);
    setShowTournamentModal(true);
  };

  const closeTournamentModal = () => {
    setShowTournamentModal(false);
    setEditingTournament(null);
    setImageFile(null);
    setImagePreview('');
    setImagePosition('object-top');
    setTournamentForm({
      name: '',
      date_start: '',
      date_end: '',
      venue: '',
      description: '',
      image_url: '',
      categories: [],
      prizes: '',
      status: 'proximo',
      registration_enabled: true
    });
  };

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Por favor selecciona un archivo de imagen válido');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError('La imagen debe ser menor a 5MB');
        return;
      }

      setImageFile(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImagePreview(result);
      };
      reader.readAsDataURL(file);
      
      setError('');
    }
  };

  const uploadImageToSupabase = async (file: File): Promise<string> => {
    const fileName = `venue-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;
    
    try {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.readAsDataURL(file);
      });

      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/upload-tournament-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          fileName,
          fileData: base64,
          contentType: file.type
        })
      });

      const result = await response.json();
      
      if (result.success) {
        return result.publicUrl;
      } else {
        throw new Error(result.error || 'Error al subir la imagen');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const handleTournamentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let finalImageUrl = tournamentForm.image_url;

      if (imageFile) {
        setUploadingImage(true);
        try {
          finalImageUrl = await uploadImageToSupabase(imageFile);
        } catch (uploadError) {
          setError('Error al subir la imagen. Intenta nuevamente.');
          setLoading(false);
          setUploadingImage(false);
          return;
        }
        setUploadingImage(false);
      }

      const token = localStorage.getItem('admin_token');
      const url = editingTournament 
        ? `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-tournaments?id=${editingTournament.id}`
        : `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-tournaments`;

      const response = await fetch(url, {
        method: editingTournament ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          ...tournamentForm,
          image_url: finalImageUrl
        })
      });

      const result = await response.json();

      if (result.success) {
        await fetchTournaments();
        closeTournamentModal();
        setError('');
      } else {
        setError(result.error || 'Error al guardar el torneo');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const generateImageUrl = (prompt: string) => {
    const encodedPrompt = encodeURIComponent(prompt);
    return `https://readdy.ai/api/search-image?query=$%7BencodedPrompt%7D&width=800&height=400&seq=${Date.now()}&orientation=landscape`;
  };

  const handleGenerateImage = () => {
    if (tournamentForm.name) {
      const prompt = `Professional padel tennis tournament at modern sports facility in Acapulco, ${tournamentForm.name} tournament, beautiful padel courts with professional lighting, tropical setting, high quality sports photography, clean and elegant design, tournament atmosphere`;
      const imageUrl = generateImageUrl(prompt);
      setTournamentForm(prev => ({ ...prev, image_url: imageUrl }));
      setImagePreview(imageUrl);
      setImageFile(null);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview('');
    setImagePosition('object-top');
    if (activeTab === 'tournaments') {
      setTournamentForm(prev => ({ ...prev, image_url: '' }));
    } else if (activeTab === 'venues') {
      setVenueForm(prev => ({ ...prev, image_url: '' }));
    } else if (activeTab === 'sponsors') {
      setSponsorForm(prev => ({ ...prev, logo_url: '' }));
    }
  };

  const toggleCategory = (category: string) => {
    setTournamentForm(prev => {
      const categories = prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category];
      return { ...prev, categories };
    });
  };

  const handleDeleteTournament = async (id: string) => {
    const confirmDelete = window.confirm('¿Estás seguro de eliminar este torneo?');
    if (!confirmDelete) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-tournaments?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });
      const result = await response.json();
      if (result.success) {
        await fetchTournaments();
      } else {
        setError(result.error || 'Error al eliminar el torneo');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  // News handling functions
  const openNewsModal = (newsItem?: NewsArticle) => {
    if (newsItem) {
      setEditingNews(newsItem);
      setNewsForm({
        title: newsItem.title,
        story: newsItem.story,
        tournament_id: newsItem.tournament_id || '',
        venue_id: newsItem.venue_id || '',
        images: newsItem.images || [],
        category: newsItem.category,
        author: newsItem.author,
        published: newsItem.published
      });
      setNewsImagePreviews(newsItem.images || []);
    } else {
      setEditingNews(null);
      setNewsForm({
        title: '',
        story: '',
        tournament_id: '',
        venue_id: '',
        images: [],
        category: 'General',
        author: 'Equipo CUNA',
        published: true
      });
      setNewsImagePreviews([]);
    }
    setNewsImages([]);
    setShowNewsModal(true);
  };

  const closeNewsModal = () => {
    setShowNewsModal(false);
    setEditingNews(null);
    setNewsImages([]);
    setNewsImagePreviews([]);
    setNewsForm({
      title: '',
      story: '',
      tournament_id: '',
      venue_id: '',
      images: [],
      category: 'General',
      author: 'Equipo CUNA',
      published: true
    });
  };

  const handleNewsImagesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const currentTotal = newsImages.length + newsImagePreviews.length;
    
    if (currentTotal + files.length > 5) {
      setError('Máximo 5 imágenes permitidas');
      return;
    }

    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        setError('Solo se permiten archivos de imagen');
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Cada imagen debe ser menor a 5MB');
        return false;
      }
      return true;
    });

    setNewsImages(prev => [...prev, ...validFiles]);

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setNewsImagePreviews(prev => [...prev, result]);
      };
      reader.readAsDataURL(file);
    });

    setError('');
  };

  const removeNewsImage = (index: number) => {
    const isExistingImage = index < newsForm.images.length;
    
    if (isExistingImage) {
      setNewsForm(prev => ({
        ...prev,
        images: prev.images.filter((_, i) => i !== index)
      }));
      setNewsImagePreviews(prev => prev.filter((_, i) => i !== index));
    } else {
      const newImageIndex = index - newsForm.images.length;
      setNewsImages(prev => prev.filter((_, i) => i !== newImageIndex));
      setNewsImagePreviews(prev => prev.filter((_, i) => i !== index));
    }
  };

  const uploadNewsImages = async (files: File[]): Promise<string[]> => {
    const uploadPromises = files.map(async (file) => {
      const fileName = `news-${Date.now()}-${Math.random().toString(36).substring(7)}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;
      
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.readAsDataURL(file);
      });

      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/upload-tournament-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          fileName,
          fileData: base64,
          contentType: file.type
        })
      });

      const result = await response.json();
      
      if (result.success) {
        return result.publicUrl;
      } else {
        throw new Error(result.error || 'Error al subir imagen');
      }
    });

    return Promise.all(uploadPromises);
  };

  const handleNewsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let finalImages = [...newsForm.images];

      if (newsImages.length > 0) {
        setUploadingImage(true);
        try {
          const uploadedUrls = await uploadNewsImages(newsImages);
          finalImages = [...finalImages, ...uploadedUrls];
        } catch (uploadError) {
          setError('Error al subir las imágenes. Intenta nuevamente.');
          setLoading(false);
          setUploadingImage(false);
          return;
        }
        setUploadingImage(false);
      }

      const token = localStorage.getItem('admin_token');
      const url = editingNews 
        ? `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-news?id=${editingNews.id}`
        : `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-news`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
          ...newsForm,
          images: finalImages
        })
      });

      const result = await response.json();

      if (result.success) {
        await fetchNews();
        closeNewsModal();
        setError('');
      } else {
        setError(result.error || 'Error al guardar la noticia');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNews = async (id: string) => {
    const confirmDelete = window.confirm('¿Estás seguro de eliminar esta noticia?');
    if (!confirmDelete) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-news?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });
      
      const result = await response.json();
      if (result.success) {
        await fetchNews();
      } else {
        setError(result.error || 'Error al eliminar la noticia');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-shield-user-line text-white text-2xl"></i>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Panel Administrador</h1>
            <p className="text-gray-600 mt-2">Acceso restringido - Solo personal autorizado</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                Usuario
              </label>
              <input
                type="text"
                id="username"
                value={loginData.username}
                onChange={(e) => setLoginData(prev => ({ ...prev, username: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ingresa tu usuario"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                id="password"
                value={loginData.password}
                onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ingresa tu contraseña"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-800 p-3 rounded-lg border border-red-200">
                <div className="flex items-center">
                  <i className="ri-error-warning-line mr-2"></i>
                  {error}
                </div>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <i className="ri-loader-4-line mr-2"></i>
                  Verificando...
                </>
              ) : (
                <>
                  <i className="ri-login-box-line mr-2"></i>
                  Iniciar Sesión
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  const filteredRegistrations = registrations.filter(reg => {
    const matchesTournament = selectedTournament === 'all' || reg.torneo_id === selectedTournament;
    const matchesCategory = selectedCategory === 'all' || reg.categoria === selectedCategory;
    const matchesSearch = searchTerm === '' || 
      reg.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (reg.correo_electronico || reg.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (reg.numero_celular || reg.telefono || '').includes(searchTerm);
    
    return matchesTournament && matchesCategory && matchesSearch;
  });

  const getStats = () => {
    const total = registrations.length;
    const byTournament = registrations.reduce((acc, reg) => {
      acc[reg.torneo_nombre] = (acc[reg.torneo_nombre] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const byCategory = registrations.reduce((acc, reg) => {
      acc[reg.categoria] = (acc[reg.categoria] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { total, byTournament, byCategory };
  };

  const stats = getStats();

  const getFilteredAndSortedTournaments = () => {
    let filtered = tournaments;
    
    if (dateFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter(tournament => {
        const start = new Date(tournament.date_start);
        const end = new Date(tournament.date_end);
        
        switch (dateFilter) {
          case 'upcoming':
            return start > now;
          case 'active':
            return start <= now && now <= end;
          case 'past':
            return end < now;
          default:
            return true;
        }
      });
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(tournament => tournament.status === statusFilter);
    }

    filtered.sort((a, b) => {
      const dateA = new Date(a.date_start);
      const dateB = new Date(b.date_end);
      return sortOrder === 'asc' ? dateA.getTime() - dateB.getTime() : dateB.getTime() - dateA.getTime();
    });

    return filtered;
  };

  const handleDeleteVenue = async (id: string) => {
    const confirmDelete = window.confirm('¿Estás seguro de eliminar esta sede?');
    if (!confirmDelete) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-venues?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });
      
      const result = await response.json();
      if (result.success) {
        await fetchVenues();
      } else {
        setError(result.error || 'Error al eliminar la sede');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const filteredTournaments = getFilteredAndSortedTournaments();

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Panel Administrador</h1>
            <p className="text-gray-600 mt-1">Gestión de registros, torneos, sedes, noticias y patrocinios CUNA</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
          >
            <i className="ri-logout-box-line mr-2"></i>
            Cerrar Sesión
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-8 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('registrations')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors whitespace-nowrap ${
              activeTab === 'registrations'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <i className="ri-user-line mr-2"></i>
            Registros
          </button>
          <button
            onClick={() => setActiveTab('tournaments')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors whitespace-nowrap ${
              activeTab === 'tournaments'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <i className="ri-calendar-line mr-2"></i>
            Torneos
          </button>
          <button
            onClick={() => setActiveTab('venues')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors whitespace-nowrap ${
              activeTab === 'venues'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <i className="ri-building-line mr-2"></i>
            Sedes
          </button>
          <button
            onClick={() => setActiveTab('news')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors whitespace-nowrap ${
              activeTab === 'news'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <i className="ri-newspaper-line mr-2"></i>
            Noticias
          </button>
          <button
            onClick={() => setActiveTab('sponsors')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors whitespace-nowrap ${
              activeTab === 'sponsors'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <i className="ri-award-line mr-2"></i>
            Patrocinios
          </button>
        </div>

        {/* Contenido de las pestañas */}
        {activeTab === 'registrations' && (
          <>
            {/* Estadísticas */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Registros</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <i className="ri-user-line text-blue-600 text-xl"></i>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Registros Activos</p>
                    <p className="text-3xl font-bold text-gray-900">{Object.keys(stats.byTournament).length}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="ri-calendar-line text-green-600 text-xl"></i>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Categorías</p>
                    <p className="text-3xl font-bold text-gray-900">{Object.keys(stats.byCategory).length}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <i className="ri-trophy-line text-purple-600 text-xl"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Filtros */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtros de Búsqueda</h3>
              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buscar
                  </label>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Nombre, email o teléfono..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Torneo
                  </label>
                  <div className="relative">
                    <select
                      value={selectedTournament}
                      onChange={(e) => setSelectedTournament(e.target.value)}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none"
                    >
                      <option value="all">Todos los torneos</option>
                      {tournaments.map(tournament => (
                        <option key={tournament.id} value={tournament.id}>
                          {tournament.name}
                        </option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoría
                  </label>
                  <div className="relative">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none"
                    >
                      <option value="all">Todas las categorías</option>
                      {availableCategories.map(category => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedTournament('all');
                      setSelectedCategory('all');
                    }}
                    className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium whitespace-nowrap"
                  >
                    <i className="ri-refresh-line mr-2"></i>
                    Limpiar
                  </button>
                </div>
              </div>
            </div>

            {/* Tabla de registros */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Registros de Torneos ({filteredRegistrations.length})
                </h3>
              </div>

              {loading ? (
                <div className="p-8 text-center">
                  <i className="ri-loader-4-line text-4xl text-blue-600 animate-spin mb-4"></i>
                  <p className="text-gray-600">Cargando registros...</p>
                </div>
              ) : filteredRegistrations.length === 0 ? (
                <div className="p-8 text-center">
                  <i className="ri-user-line text-6xl text-gray-300 mb-4"></i>
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">
                    No hay registros
                  </h3>
                  <p className="text-gray-500">
                    {registrations.length === 0 
                      ? 'Aún no se han recibido registros para torneos'
                      : 'No se encontraron registros con los filtros aplicados'
                    }
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Participante
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Pareja
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Torneo
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Categoría
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Contacto
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Fecha
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Estado
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredRegistrations.map((registration) => (
                        <tr key={registration.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {registration.nombre_completo}
                            </div>
                            <div className="text-sm text-gray-500">
                              Talla: {registration.talla_playera}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {registration.nombre_pareja || registration.nombre_companero || 'No especificado'}
                            </div>
                            <div className="text-sm text-gray-500">
                              Talla: {registration.talla_playera_pareja || 'No especificada'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {registration.torneo_nombre}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                              {registration.categoria}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {registration.correo_electronico || registration.email}
                            </div>
                            <div className="text-sm text-gray-500">
                              {registration.numero_celular || registration.telefono}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {createMexicoDate(registration.fecha_registro).toLocaleDateString('es-MX', {
                              timeZone: 'America/Mexico_City'
                            })}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold ${
                              registration.estado === 'confirmado' 
                                ? 'bg-green-100 text-green-800'
                                : registration.estado === 'pendiente'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {registration.estado || 'pendiente'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openRegistrationModal(registration)}
                                className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                                title="Ver detalles"
                              >
                                <i className="ri-eye-line"></i>
                              </button>
                              
                              {registration.estado === 'pendiente' && (
                                <button
                                  onClick={() => handleUpdateRegistrationStatus(registration.id, 'registrado')}
                                  className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                                  title="Marcar como registrado"
                                  disabled={loading}
                                >
                                  <i className="ri-check-line"></i>
                                </button>
                              )}
                              
                              {registration.estado === 'registrado' && (
                                <button
                                  onClick={() => handleUpdateRegistrationStatus(registration.id, 'confirmado')}
                                  className="text-purple-600 hover:text-purple-900 p-1 rounded hover:bg-purple-50"
                                  title="Marcar como confirmado"
                                  disabled={loading}
                                >
                                  <i className="ri-medal-line"></i>
                                </button>
                              )}
                              
                              <button
                                onClick={() => handleDeleteRegistration(registration.id)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                                title="Eliminar registro"
                                disabled={loading}
                              >
                                <i className="ri-delete-bin-line"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal de detalles del registro */}
            {selectedRegistration && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-2xl max-w-4xl max-h-[90vh] overflow-y-auto w-full">
                  <div className="p-8">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-2xl font-bold text-gray-900">
                        Detalles del Registro
                      </h2>
                      <button
                        onClick={closeRegistrationModal}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <i className="ri-close-line text-2xl"></i>
                      </button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      {/* Información del participante */}
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Información del Participante
                          </h3>
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Nombre Completo
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.nombre_completo}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Talla de Playera
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.talla_playera}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Número de Celular
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.numero_celular || selectedRegistration.telefono}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Correo Electrónico
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.correo_electronico || selectedRegistration.email}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Información de la pareja */}
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Información de la Pareja
                          </h3>
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Nombre de la Pareja
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.nombre_pareja || selectedRegistration.nombre_companero || 'No especificado'}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Talla de Playera de la Pareja
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.talla_playera_pareja || 'No especificada'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Información del torneo y preferencias */}
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Información del Torneo
                          </h3>
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Torneo
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.torneo_nombre}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Categoría
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.categoria}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Fecha de Registro
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {createMexicoDate(selectedRegistration.fecha_registro).toLocaleString('es-MX', {
                                  timeZone: 'America/Mexico_City'
                                })}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Estado
                              </label>
                              <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                                selectedRegistration.estado === 'confirmado' 
                                  ? 'bg-green-100 text-green-800'
                                  : selectedRegistration.estado === 'pendiente'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {selectedRegistration.estado || 'pendiente'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Preferencias adicionales */}
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Preferencias y Información Adicional
                          </h3>
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                ¿Ya está afiliado?
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.ya_afiliado || 'No especificado'}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                ¿Es foráneo?
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.es_foraneo || 'No especificado'}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Día que desea bloquear
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.dia_bloquear || 'Ninguno'}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Horario que desea bloquear
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.horario_bloquear || 'Ninguno'}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Disponibilidad en las mañanas
                              </label>
                              <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                {selectedRegistration.disponibilidad_mananas || 'No especificado'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end mt-8">
                      <Button
                        onClick={closeRegistrationModal}
                        variant="outline"
                      >
                        Cerrar
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'tournaments' && (
          <>
            {/* Header del editor de torneos */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Editor de Torneos</h2>
                <p className="text-gray-600">Gestiona todos los torneos del circuito CUNA</p>
              </div>
              <Button
                onClick={() => openTournamentModal()}
                className="whitespace-nowrap"
              >
                <i className="ri-add-line mr-2"></i>
                Nuevo Torneo
              </Button>
            </div>

            {/* Filtros de torneos */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Por estado
                  </label>
                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none"
                    >
                      <option value="all">Todos</option>
                      <option value="proximo">Próximo</option>
                      <option value="activo">Activo</option>
                      <option value="finalizado">Finalizado</option>
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  </div>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setDateFilter('all');
                      setStatusFilter('all');
                      setSortOrder('asc');
                    }}
                    className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium whitespace-nowrap"
                  >
                    <i className="ri-refresh-line mr-2"></i>
                    Limpiar
                  </button>
                </div>
              </div>
            </div>

            {/* Grid de torneos */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTournaments.map(tournament => (
                <div key={tournament.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  {tournament.image_url && (
                    <div className="relative">
                      <img 
                        src={tournament.image_url}
                        alt={tournament.name}
                        className="w-full h-96 object-cover object-top"
                      />
                      <div className="absolute top-3 left-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${
                          tournament.status === 'activo' ? 'bg-green-500' :
                          tournament.status === 'proximo' ? 'bg-yellow-500' : 'bg-red-500'
                        }`}>
                          {tournament.status === 'activo' ? '🟢 Activo' :
                           tournament.status === 'proximo' ? '🟡 Próximo' : '🔴 Finalizado'}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          tournament.registration_enabled 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {tournament.registration_enabled ? 'Inscripciones abiertas' : 'Inscripciones cerradas'}
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                      {tournament.name}
                    </h3>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-gray-600">
                        <i className="ri-calendar-line mr-2 text-blue-600"></i>
                        <span className="text-sm">
                          {createMexicoDate(tournament.date_start).toLocaleDateString('es-MX', {
                            timeZone: 'America/Mexico_City',
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit'
                          })} - {createMexicoDate(tournament.date_end).toLocaleDateString('es-MX', {
                            timeZone: 'America/Mexico_City',
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <i className="ri-map-pin-line mr-2 text-green-600"></i>
                        <span className="text-sm">{tournament.venue}</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">Categorías:</p>
                      <div className="flex flex-wrap gap-1">
                        {tournament.categories.slice(0, 3).map(category => (
                          <span key={category} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                            {category}
                          </span>
                        ))}
                        {tournament.categories.length > 3 && (
                          <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-medium">
                            +{tournament.categories.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {tournament.description}
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openTournamentModal(tournament)}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-edit-line mr-1"></i>
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteTournament(tournament.id)}
                        className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-delete-bin-line mr-1"></i>
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredTournaments.length === 0 && (
              <div className="text-center py-12">
                <i className="ri-calendar-line text-6xl text-gray-300 mb-4"></i>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No hay torneos
                </h3>
                <p className="text-gray-500 mb-6">
                  {tournaments.length === 0 
                    ? 'Comienza creando el primer torneo del circuito'
                    : 'No se encontraron torneos con los filtros aplicados'
                  }
                </p>
                <Button onClick={() => openTournamentModal()}>
                  <i className="ri-add-line mr-2"></i>
                  Crear Primer Torneo
                </Button>
              </div>
            )}
          </>
        )}

        {activeTab === 'venues' && (
          <>
            {/* Header del editor de sedes */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Editor de Sedes</h2>
                <p className="text-gray-600">Gestiona todas las sedes del circuito CUNA</p>
              </div>
              <Button
                onClick={() => openVenueModal()}
                className="whitespace-nowrap"
              >
                <i className="ri-add-line mr-2"></i>
                Nueva Sede
              </Button>
            </div>

            {/* Grid de sedes */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {venues.map(venue => (
                <div key={venue.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  {venue.image_url && (
                    <div className="relative">
                      <img 
                        src={venue.image_url}
                        alt={venue.name}
                        className="w-full h-96 object-cover object-top"
                      />
                    </div>
                  )}
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {venue.name}
                    </h3>
                    
                    <div className="flex items-start text-gray-600 mb-3">
                      <i className="ri-map-pin-line mr-2 mt-1 text-blue-600 flex-shrink-0"></i>
                      <span className="text-sm">{venue.address}</span>
                    </div>

                    {(venue as any).courts_count && (
                      <div className="flex items-center text-gray-600 mb-3">
                        <i className="ri-layout-grid-line mr-2 text-green-600"></i>
                        <span className="text-sm">{(venue as any).courts_count} canchas</span>
                      </div>
                    )}

                    {(venue as any).city && (venue as any).state && (
                      <div className="flex items-center text-gray-600 mb-3">
                        <i className="ri-building-line mr-2 text-purple-600"></i>
                        <span className="text-sm">{(venue as any).city}, {(venue as any).state}</span>
                      </div>
                    )}

                    {venue.description && (
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {venue.description}
                      </p>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => openVenueModal(venue)}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-edit-line mr-1"></i>
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteVenue(venue.id)}
                        className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-delete-bin-line mr-1"></i>
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {venues.length === 0 && (
              <div className="text-center py-12">
                <i className="ri-building-line text-6xl text-gray-300 mb-4"></i>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No hay sedes registradas
                </h3>
                <p className="text-gray-500 mb-6">
                  Comienza agregando la primera sede del circuito
                </p>
                <Button onClick={() => openVenueModal()}>
                  <i className="ri-add-line mr-2"></i>
                  Nueva Sede
                </Button>
              </div>
            )}
          </>
        )}

        {activeTab === 'news' && (
          <>
            {/* Header del editor de noticias */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Editor de Noticias</h2>
                <p className="text-gray-600">Gestiona todas las noticias del circuito CUNA</p>
              </div>
              <Button
                onClick={() => openNewsModal()}
                className="whitespace-nowrap"
              >
                <i className="ri-add-line mr-2"></i>
                Nueva Noticia
              </Button>
            </div>

            {/* Grid de noticias */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {news.map(newsItem => (
                <div key={newsItem.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  {newsItem.images && newsItem.images.length > 0 ? (
                    <div className="relative">
                      <img 
                        src={newsItem.images[0]}
                        alt={newsItem.title}
                        className="w-full h-48 object-cover object-top"
                      />
                      {newsItem.images.length > 1 && (
                        <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 rounded-full text-xs">
                          +{newsItem.images.length - 1}
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          newsItem.published 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {newsItem.published ? 'Publicado' : 'Borrador'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center relative">
                      <i className="ri-newspaper-line text-white text-4xl"></i>
                      <div className="absolute top-3 left-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          newsItem.published 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {newsItem.published ? 'Publicado' : 'Borrador'}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                        {newsItem.category}
                      </span>
                      <span className="text-xs text-gray-500">
                        {createMexicoDate(newsItem.created_at).toLocaleDateString('es-MX', {
                          timeZone: 'America/Mexico_City'
                        })}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                      {newsItem.title}
                    </h3>
                    
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {newsItem.story.substring(0, 100)}...
                    </p>

                    {(newsItem.tournaments || newsItem.venues) && (
                      <div className="mb-4 space-y-1">
                        {newsItem.tournaments && (
                          <div className="flex items-center text-xs text-blue-600">
                            <i className="ri-trophy-line mr-1"></i>
                            {newsItem.tournaments.name}
                          </div>
                        )}
                        {newsItem.venues && (
                          <div className="flex items-center text-xs text-green-600">
                            <i className="ri-building-line mr-1"></i>
                            {newsItem.venues.name}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center text-xs text-gray-500 mb-4">
                      <i className="ri-user-line mr-1"></i>
                      {newsItem.author}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openNewsModal(newsItem)}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-edit-line mr-1"></i>
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteNews(newsItem.id)}
                        className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-delete-bin-line mr-1"></i>
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {news.length === 0 && (
              <div className="text-center py-12">
                <i className="ri-newspaper-line text-6xl text-gray-300 mb-4"></i>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No hay noticias registradas
                </h3>
                <p className="text-gray-500 mb-6">
                  Comienza creando la primera noticia del circuito
                </p>
                <Button onClick={() => openNewsModal()}>
                  <i className="ri-add-line mr-2"></i>
                  Crear Primera Noticia
                </Button>
              </div>
            )}
          </>
        )}

        {activeTab === 'sponsors' && (
          <>
            {/* Header del editor de patrocinadores */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Editor de Patrocinadores</h2>
                <p className="text-gray-600">Gestiona todas las marcas patrocinadoras del circuito CUNA</p>
              </div>
              <Button
                onClick={() => openSponsorModal()}
                className="whitespace-nowrap"
              >
                <i className="ri-add-line mr-2"></i>
                Nuevo Patrocinador
              </Button>
            </div>

            {/* Grid de patrocinadores */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sponsors.map(sponsor => (
                <div key={sponsor.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  {sponsor.logo_url && (
                    <div className="relative bg-gray-50 flex items-center justify-center h-64 border-2 border-gray-200 rounded-t-xl overflow-hidden">
                      <img 
                        src={sponsor.logo_url}
                        alt={sponsor.name}
                        className="max-w-full max-h-full object-contain p-4"
                      />
                      <div className="absolute top-3 right-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          sponsor.active 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {sponsor.active ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-gray-900">
                        {sponsor.name}
                      </h3>
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                        #{sponsor.display_order}
                      </span>
                    </div>

                    {sponsor.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {sponsor.description}
                      </p>
                    )}

                    {sponsor.website_url && (
                      <div className="flex items-center text-blue-600 mb-4">
                        <i className="ri-external-link-line mr-2 text-sm"></i>
                        <span className="text-sm truncate">{sponsor.website_url}</span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => openSponsorModal(sponsor)}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-edit-line mr-1"></i>
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteSponsor(sponsor.id)}
                        className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-delete-bin-line mr-1"></i>
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {sponsors.length === 0 && (
              <div className="text-center py-12">
                <i className="ri-award-line text-6xl text-gray-300 mb-4"></i>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No hay patrocinadores registrados
                </h3>
                <p className="text-gray-500 mb-6">
                  Comienza agregando el primer patrocinador del circuito
                </p>
                <Button onClick={() => openSponsorModal()}>
                  <i className="ri-add-line mr-2"></i>
                  Nuevo Patrocinador
                </Button>
              </div>
            )}
          </>
        )}

        {/* Modal de edición de torneos */}
        {showTournamentModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl max-h-[90vh] overflow-y-auto w-full">
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingTournament ? 'Editar Torneo' : 'Nuevo Torneo'}
                  </h2>
                  <button
                    onClick={closeTournamentModal}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <i className="ri-close-line text-2xl"></i>
                  </button>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-800 p-3 rounded-lg border border-red-200 mb-6">
                    <div className="flex items-center">
                      <i className="ri-error-warning-line mr-2"></i>
                      {error}
                    </div>
                  </div>
                )}

                <form onSubmit={handleTournamentSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Información básica */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nombre del Torneo *
                        </label>
                        <input
                          type="text"
                          value={tournamentForm.name}
                          onChange={(e) => setTournamentForm(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Ej: Torneo CUNA Acapulco 2024"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Fecha de Inicio *
                          </label>
                          <input
                            type="date"
                            value={tournamentForm.date_start}
                            onChange={(e) => setTournamentForm(prev => ({ ...prev, date_start: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Fecha de Fin *
                          </label>
                          <input
                            type="date"
                            value={tournamentForm.date_end}
                            onChange={(e) => setTournamentForm(prev => ({ ...prev, date_end: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Sede *
                        </label>
                        <div className="relative">
                          <select
                            value={tournamentForm.venue}
                            onChange={(e) => setTournamentForm(prev => ({ ...prev, venue: e.target.value }))}
                            className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                            required
                          >
                            <option value="">Selecciona una sede</option>
                            {venues.map(venue => (
                              <option key={venue.id} value={venue.name}>
                                {venue.name}
                              </option>
                            ))}
                            <option value="Academia Pádel Diamante">Academia Pádel Diamante</option>
                            <option value="Club Deportivo Acapulco">Club Deportivo Acapulco</option>
                            <option value="Centro Deportivo Costa Verde">Centro Deportivo Costa Verde</option>
                          </select>
                          <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Estado del Torneo
                          </label>
                          <div className="relative">
                            <select
                              value={tournamentForm.status}
                              onChange={(e) => setTournamentForm(prev => ({ ...prev, status: e.target.value }))}
                              className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                            >
                              <option value="proximo">Próximo</option>
                              <option value="activo">Activo</option>
                              <option value="finalizado">Finalizado</option>
                            </select>
                            <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={tournamentForm.registration_enabled}
                              onChange={(e) => setTournamentForm(prev => ({ ...prev, registration_enabled: e.target.checked }))}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">Inscripciones abiertas</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Imagen del torneo */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Imagen del Torneo
                        </label>
                        
                        {imagePreview && (
                          <div className="mb-4 relative bg-gray-50 rounded-lg overflow-hidden border-2 border-gray-200">
                            <div className="flex items-center justify-center h-48 p-4">
                              <img 
                                src={imagePreview} 
                                alt="Vista previa del logo" 
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={clearImage}
                              className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600"
                            >
                              <i className="ri-close-line"></i>
                            </button>
                          </div>
                        )}

                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Subir imagen desde archivo
                            </label>
                            <div className="relative">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageFileSelect}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                id="tournament-image-upload"
                              />
                              <div className="flex items-center justify-center w-full h-12 px-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer">
                                <div className="flex items-center space-x-2 text-gray-600">
                                  <i className="ri-upload-cloud-2-line text-xl"></i>
                                  <span className="font-medium">
                                    {imageFile ? imageFile.name : 'Seleccionar archivo de imagen'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                              Formatos soportados: JPG, PNG, WebP • Tamaño máximo: 5MB
                            </p>
                          </div>

                        </div>
                      </div>
                    </div>

                    {/* Descripción */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Descripción del Torneo *
                      </label>
                      <textarea
                        value={tournamentForm.description}
                        onChange={(e) => setTournamentForm(prev => ({ ...prev, description: e.target.value }))}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Describe el torneo, incluye información importante para los participantes..."
                        required
                      />
                    </div>

                    {/* Categorías */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-3">Categorías del Torneo *</label>
                      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                          {availableCategories.map(category => (
                            <label 
                              key={category} 
                              className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${tournamentForm.categories.includes(category) ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300'}`}
                            >
                              <input
                                type="checkbox"
                                checked={tournamentForm.categories.includes(category)}
                                onChange={() => toggleCategory(category)}
                                className="sr-only"
                              />
                              <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center ${tournamentForm.categories.includes(category) ? 'border-blue-500 bg-blue-500 ' : 'border-gray-300'}`}>
                                {tournamentForm.categories.includes(category) && (
                                  <i className="ri-check-line text-white text-xs"></i>
                                )}
                              </div>
                              <span className="text-sm font-medium">{category}</span>
                            </label>
                          ))}
                        </div>
                        
                        <div className="mt-4 flex items-center justify-between">
                          <div className="text-sm text-gray-600">
                            {tournamentForm.categories.length > 0 ? (
                              <span className="flex items-center">
                                <i className="ri-check-line text-green-600 mr-1"></i>
                                {tournamentForm.categories.length} categoría{tournamentForm.categories.length !== 1 ? 's' : ''} seleccionada{tournamentForm.categories.length !== 1 ? 's' : ''}
                              </span>
                            ) : (
                              <span className="flex items-center text-red-600">
                                <i className="ri-error-warning-line mr-1"></i>
                                Selecciona al menos una categoría
                              </span>
                            )}
                          </div>
                          
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setTournamentForm(prev => ({ ...prev, categories: [] }))}
                              className="text-xs text-gray-500 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                            >
                              <i className="ri-close-line mr-1"></i>
                              Limpiar
                            </button>
                            <button
                              type="button"
                              onClick={() => setTournamentForm(prev => ({ ...prev, categories: [...availableCategories] }))}
                              className="text-xs text-gray-500 hover:text-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                            >
                              <i className="ri-check-double-line mr-1"></i>
                              Todas
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Premios */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Premios
                      </label>
                      <textarea
                        value={tournamentForm.prizes}
                        onChange={(e) => setTournamentForm(prev => ({ ...prev, prizes: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Describe los premios del torneo..."
                      />
                    </div>
                  </div>

                  {/* Botones de acción */}
                  <div className="flex justify-end gap-4 pt-6 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={closeTournamentModal}
                      disabled={loading}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || uploadingImage || tournamentForm.categories.length === 0}
                    >
                      {loading || uploadingImage ? (
                        <>
                          <i className="ri-loader-4-line mr-2"></i>
                          {uploadingImage ? 'Subiendo imagen...' : 'Guardando...'}
                        </>
                      ) : (
                        <>
                          <i className="ri-save-line mr-2"></i>
                          {editingTournament ? 'Actualizar Torneo' : 'Crear Torneo'}
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Modal de edición de sedes */}
        {showVenueModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl max-h-[90vh] overflow-y-auto w-full">
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingVenue ? 'Editar Sede' : 'Nueva Sede'}
                  </h2>
                  <button
                    onClick={closeVenueModal}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <i className="ri-close-line text-2xl"></i>
                  </button>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-800 p-3 rounded-lg border border-red-200 mb-6">
                    <div className="flex items-center">
                      <i className="ri-error-warning-line mr-2"></i>
                      {error}
                    </div>
                  </div>
                )}

                <form onSubmit={handleVenueSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Información básica */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nombre de la Sede *
                        </label>
                        <input
                          type="text"
                          value={venueForm.name}
                          onChange={(e) => setVenueForm(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Ej: Academia Pádel Diamante"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Dirección *
                        </label>
                        <textarea
                          value={venueForm.address}
                          onChange={(e) => setVenueForm(prev => ({ ...prev, address: e.target.value }))}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Dirección completa de la sede..."
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Ciudad
                          </label>
                          <input
                            type="text"
                            value={venueForm.city}
                            onChange={(e) => setVenueForm(prev => ({ ...prev, city: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Acapulco"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Estado
                          </label>
                          <input
                            type="text"
                            value={venueForm.state}
                            onChange={(e) => setVenueForm(prev => ({ ...prev, state: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Guerrero"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Número de Canchas
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="20"
                          value={venueForm.courts_count}
                          onChange={(e) => setVenueForm(prev => ({ ...prev, courts_count: parseInt(e.target.value) || 1 }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {/* Imágenes de la sede */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Imágenes de la Sede
                        </label>
                        
                        {/* Vista previa de imágenes */}
                        {venueImagePreviews.length > 0 && (
                          <div className="mb-4 grid grid-cols-2 gap-2">
                            {venueImagePreviews.map((preview, index) => (
                              <div key={index} className="relative">
                                <img 
                                  src={preview} 
                                  alt={`Vista previa ${index + 1}`} 
                                  className="w-full h-32 object-cover rounded-lg object-top"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeVenueImage(index)}
                                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 text-xs"
                                >
                                  <i className="ri-close-line"></i>
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Subir imágenes desde archivo
                            </label>
                            <div className="relative">
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleVenueImagesSelect}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                id="venue-images-upload"
                              />
                              <div className="flex items-center justify-center w-full h-12 px-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer">
                                <div className="flex items-center space-x-2 text-gray-600">
                                  <i className="ri-upload-cloud-2-line text-xl"></i>
                                  <span className="font-medium">
                                    Seleccionar imágenes ({venueImagePreviews.length}/5)
                                  </span>
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                              Formatos soportados: JPG, PNG, WebP • Máximo 5 imágenes • Tamaño máximo: 5MB cada una
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Descripción */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Descripción de la Sede
                      </label>
                      <textarea
                        value={venueForm.description}
                        onChange={(e) => setVenueForm(prev => ({ ...prev, description: e.target.value }))}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Describe las instalaciones, servicios y características de la sede..."
                      />
                    </div>
                  </div>

                  {/* Botones de acción */}
                  <div className="flex justify-end gap-4 pt-6 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={closeVenueModal}
                      disabled={loading}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || uploadingImage}
                    >
                      {loading || uploadingImage ? (
                        <>
                          <i className="ri-loader-4-line mr-2"></i>
                          {uploadingImage ? 'Subiendo imágenes...' : 'Guardando...'}
                        </>
                      ) : (
                        <>
                          <i className="ri-save-line mr-2"></i>
                          {editingVenue ? 'Actualizar Sede' : 'Crear Sede'}
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Modal de edición de noticias */}
        {showNewsModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl max-h-[90vh] overflow-y-auto w-full">
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingNews ? 'Editar Noticia' : 'Nueva Noticia'}
                  </h2>
                  <button
                    onClick={closeNewsModal}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <i className="ri-close-line text-2xl"></i>
                  </button>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-800 p-3 rounded-lg border border-red-200 mb-6">
                    <div className="flex items-center">
                      <i className="ri-error-warning-line mr-2"></i>
                      {error}
                    </div>
                  </div>
                )}

                <form onSubmit={handleNewsSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Información básica */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Título de la Noticia *
                        </label>
                        <input
                          type="text"
                          value={newsForm.title}
                          onChange={(e) => setNewsForm(prev => ({ ...prev, title: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Título llamativo para la noticia..."
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Categoría
                          </label>
                          <div className="relative">
                            <select
                              value={newsForm.category}
                              onChange={(e) => setNewsForm(prev => ({ ...prev, category: e.target.value }))}
                              className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                            >
                              {newsCategories.map(category => (
                                <option key={category} value={category}>
                                  {category}
                                </option>
                              ))}
                            </select>
                            <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Autor
                          </label>
                          <input
                            type="text"
                            value={newsForm.author}
                            onChange={(e) => setNewsForm(prev => ({ ...prev, author: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Nombre del autor"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Torneo Relacionado
                          </label>
                          <div className="relative">
                            <select
                              value={newsForm.tournament_id}
                              onChange={(e) => setNewsForm(prev => ({ ...prev, tournament_id: e.target.value }))}
                              className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                            >
                              <option value="">Sin torneo relacionado</option>
                              {tournaments.map(tournament => (
                                <option key={tournament.id} value={tournament.id}>
                                  {tournament.name}
                                </option>
                              ))}
                            </select>
                            <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Sede Relacionada
                          </label>
                          <div className="relative">
                            <select
                              value={newsForm.venue_id}
                              onChange={(e) => setNewsForm(prev => ({ ...prev, venue_id: e.target.value }))}
                              className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                            >
                              <option value="">Sin sede relacionada</option>
                              {venues.map(venue => (
                                <option key={venue.id} value={venue.id}>
                                  {venue.name}
                                </option>
                              ))}
                            </select>
                            <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={newsForm.published}
                            onChange={(e) => setNewsForm(prev => ({ ...prev, published: e.target.checked }))}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">Publicar inmediatamente</span>
                        </label>
                      </div>
                    </div>

                    {/* Imágenes de la noticia */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Imágenes de la Noticia
                        </label>
                        
                        {/* Vista previa de imágenes */}
                        {newsImagePreviews.length > 0 && (
                          <div className="mb-4 grid grid-cols-2 gap-2">
                            {newsImagePreviews.map((preview, index) => (
                              <div key={index} className="relative">
                                <img 
                                  src={preview} 
                                  alt={`Vista previa ${index + 1}`} 
                                  className="w-full h-32 object-cover rounded-lg object-top"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeNewsImage(index)}
                                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 text-xs"
                                >
                                  <i className="ri-close-line"></i>
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Subir imágenes desde archivo
                            </label>
                            <div className="relative">
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleNewsImagesSelect}
                                className="absolute inset-0 w-full h-20 opacity-0 cursor-pointer"
                                id="news-images-upload"
                              />
                              <div className="flex items-center justify-center w-100 h-12 px-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer">
                                <div className="flex items-center space-x-2 text-gray-600">
                                  <i className="ri-upload-cloud-2-line text-xl"></i>
                                  <span className="font-medium">
                                    Seleccionar imágenes ({newsImagePreviews.length}/5)
                                  </span>
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                              Formatos soportados: JPG, PNG, WebP • Máximo 5 imágenes • Tamaño máximo: 5MB cada una
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Contenido de la noticia */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contenido de la Noticia *
                      </label>
                      <textarea
                        value={newsForm.story}
                        onChange={(e) => setNewsForm(prev => ({ ...prev, story: e.target.value }))}
                        rows={8}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Escribe el contenido completo de la noticia..."
                        required
                      />
                    </div>
                  </div>

                  {/* Botones de acción */}
                  <div className="flex justify-end gap-4 pt-6 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={closeNewsModal}
                      disabled={loading}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || uploadingImage}
                    >
                      {loading || uploadingImage ? (
                        <>
                          <i className="ri-loader-4-line mr-2"></i>
                          {uploadingImage ? 'Subiendo imágenes...' : 'Guardando...'}
                        </>
                      ) : (
                        <>
                          <i className="ri-save-line mr-2"></i>
                          {editingNews ? 'Actualizar Noticia' : 'Crear Noticia'}
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Modal de edición de patrocinadores */}
        {showSponsorModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl max-h-[90vh] overflow-y-auto w-full">
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingSponsor ? 'Editar Patrocinador' : 'Nuevo Patrocinador'}
                  </h2>
                  <button
                    onClick={closeSponsorModal}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <i className="ri-close-line text-2xl"></i>
                  </button>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-800 p-3 rounded-lg border border-red-200 mb-6">
                    <div className="flex items-center">
                      <i className="ri-error-warning-line mr-2"></i>
                      {error}
                    </div>
                  </div>
                )}

                <form onSubmit={handleSponsorSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Información básica */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nombre del Patrocinador *
                        </label>
                        <input
                          type="text"
                          value={sponsorForm.name}
                          onChange={(e) => setSponsorForm(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Ej: Wilson, Head, Bullpadel..."
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Sitio Web
                        </label>
                        <input
                          type="url"
                          value={sponsorForm.website_url}
                          onChange={(e) => setSponsorForm(prev => ({ ...prev, website_url: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="https://www.ejemplo.com"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Orden de Visualización
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={sponsorForm.display_order}
                            onChange={(e) => setSponsorForm(prev => ({ ...prev, display_order: parseInt(e.target.value) || 0 }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        <div className="flex items-center">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={sponsorForm.active}
                              onChange={(e) => setSponsorForm(prev => ({ ...prev, active: e.target.checked }))}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">Patrocinador activo</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Logo del patrocinador */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Logo del Patrocinador
                        </label>
                        
                        {imagePreview && (
                          <div className="mb-4 relative bg-gray-50 rounded-lg overflow-hidden border-2 border-gray-200">
                            <div className="flex items-center justify-center h-48 p-4">
                              <img 
                                src={imagePreview} 
                                alt="Vista previa del logo" 
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={clearImage}
                              className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600"
                            >
                              <i className="ri-close-line"></i>
                            </button>
                          </div>
                        )}

                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Subir logo desde archivo
                            </label>
                            <div className="relative">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageFileSelect}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                id="sponsor-logo-upload"
                              />
                              <div className="flex items-center justify-center w-full h-12 px-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer">
                                <div className="flex items-center space-x-2 text-gray-600">
                                  <i className="ri-upload-cloud-2-line text-xl"></i>
                                  <span className="font-medium">
                                    {imageFile ? imageFile.name : 'Seleccionar logo'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                              Formatos soportados: JPG, PNG, WebP • Tamaño máximo: 5MB
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Descripción */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Descripción del Patrocinador
                      </label>
                      <textarea
                        value={sponsorForm.description}
                        onChange={(e) => setSponsorForm(prev => ({ ...prev, description: e.target.value }))}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Describe la marca, productos y su relación con el pádel..."
                      />
                    </div>
                  </div>

                  {/* Botones de acción */}
                  <div className="flex justify-end gap-4 pt-6 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={closeSponsorModal}
                      disabled={loading}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || uploadingImage}
                    >
                      {loading || uploadingImage ? (
                        <>
                          <i className="ri-loader-4-line mr-2"></i>
                          {uploadingImage ? 'Subiendo logo...' : 'Guardando...'}
                        </>
                      ) : (
                        <>
                          <i className="ri-save-line mr-2"></i>
                          {editingSponsor ? 'Actualizar Patrocinador' : 'Crear Patrocinador'}
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
