import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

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
  image_position?: string;
}

export default function Calendario() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [filterStatus, setFilterStatus] = useState('todos');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTournaments();
  }, []);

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
    } finally {
      setLoading(false);
    }
  };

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

  const statusConfig = {
    activo: { color: 'bg-green-500', text: '🟢 En Curso', textColor: 'text-green-800' },
    proximo: { color: 'bg-yellow-500', text: '🟡 Próximamente', textColor: 'text-yellow-800' },
    finalizado: { color: 'bg-red-500', text: '🔴 Finalizado', textColor: 'text-red-800' }
  };

  // Filtrar torneos basándose en el estado real calculado por fechas
  const filteredTournaments = filterStatus === 'todos' 
    ? tournaments 
    : tournaments.filter(tournament => {
        const realStatus = getRealStatus(tournament.date_start, tournament.date_end);
        return realStatus === filterStatus;
      });

  // Contar torneos por estado real
  const getStatusCounts = () => {
    const counts = { activo: 0, proximo: 0, finalizado: 0 };
    tournaments.forEach(tournament => {
      const realStatus = getRealStatus(tournament.date_start, tournament.date_end);
      counts[realStatus as keyof typeof counts]++;
    });
    return counts;
  };

  const statusCounts = getStatusCounts();

  const openModal = (tournament: Tournament) => {
    setSelectedTournament(tournament);
  };

  const closeModal = () => {
    setSelectedTournament(null);
  };

  const formatDateRange = (startDate: string, endDate: string) => {
    const start = createMexicoDate(startDate);
    const end = createMexicoDate(endDate);
    
    const startFormatted = start.toLocaleDateString('es-MX', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const endFormatted = end.toLocaleDateString('es-MX', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    
    return `${startFormatted} - ${endFormatted}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <i className="ri-loader-4-line text-4xl text-blue-600 animate-spin mb-4"></i>
          <p className="text-gray-600">Cargando calendario de torneos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Calendario de Torneos 2025-2026
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Descubre todos los torneos organizados por CUNA durante el año. Encuentra fechas, sedes y detalles de cada evento.
          </p>
        </div>

        {/* Filtros con contadores */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <button
            onClick={() => setFilterStatus('todos')}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 whitespace-nowrap ${
              filterStatus === 'todos'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 shadow-md'
            }`}
          >
            Todos los Torneos ({tournaments.length})
          </button>
          <button
            onClick={() => setFilterStatus('activo')}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 whitespace-nowrap ${
              filterStatus === 'activo'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-green-50 hover:text-green-600 shadow-md'
            }`}
          >
            🟢 En Curso ({statusCounts.activo})
          </button>
          <button
            onClick={() => setFilterStatus('proximo')}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 whitespace-nowrap ${
              filterStatus === 'proximo'
                ? 'bg-yellow-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-yellow-50 hover:text-yellow-600 shadow-md'
            }`}
          >
            🟡 Próximos ({statusCounts.proximo})
          </button>
          <button
            onClick={() => setFilterStatus('finalizado')}
            className={`px-6 py-3 rounded-full font-medium transition-all duration-200 whitespace-nowrap ${
              filterStatus === 'finalizado'
                ? 'bg-red-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-red-50 hover:text-red-600 shadow-md'
            }`}
          >
            🔴 Finalizados ({statusCounts.finalizado})
          </button>
        </div>

        {/* Grid de torneos */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTournaments.map(tournament => {
            const realStatus = getRealStatus(tournament.date_start, tournament.date_end);
            return (
              <div key={tournament.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="relative">
                  <img 
                    src={tournament.image_url}
                    alt={tournament.name}
                    className={`w-full h-96 object-cover ${tournament.image_position || 'object-top'}`}
                  />
                  <div className="absolute top-4 left-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${statusConfig[realStatus].color}`}>
                      {statusConfig[realStatus].text}
                    </span>
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                    {tournament.name}
                  </h3>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-gray-600">
                      <i className="ri-calendar-line mr-3 text-blue-600"></i>
                      <span className="text-sm">
                        {formatDateRange(tournament.date_start, tournament.date_end)}
                      </span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Categorías disponibles:</p>
                    <div className="flex flex-wrap gap-1">
                      {tournament.categories.slice(0, 4).map(category => (
                        <span key={category} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                          {category}
                        </span>
                      ))}
                      {tournament.categories.length > 4 && (
                        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-medium">
                          +{tournament.categories.length - 4} más
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {tournament.description}
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openModal(tournament)}
                      className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
                    >
                      <i className="ri-information-line mr-2"></i>
                      Más detalles
                    </button>
                    {(realStatus === 'activo' || realStatus === 'proximo') && (
                      <Link 
                        to="/registro"
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium whitespace-nowrap"
                      >
                        <i className="ri-user-add-line mr-1"></i>
                        Inscribirme
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mensaje si no hay torneos */}
        {filteredTournaments.length === 0 && (
          <div className="text-center py-12">
            <i className="ri-calendar-line text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No hay torneos en esta categoría
            </h3>
            <p className="text-gray-500">
              Selecciona otro filtro para ver más torneos
            </p>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            ¿Listo para competir?
          </h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            No te pierdas ningún torneo. Regístrate ahora y forma parte de la comunidad de pádel más activa de Acapulco.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/registro"
              className="inline-flex items-center bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap"
            >
              <i className="ri-trophy-line mr-2"></i>
              Registrarme ahora
            </Link>
            <Link 
              to="/sedes"
              className="inline-flex items-center border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors whitespace-nowrap"
            >
              <i className="ri-building-line mr-2"></i>
              Ver sedes
            </Link>
          </div>
        </div>
      </div>

      {/* Modal de detalles del torneo */}
      {selectedTournament && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="relative">
              <img 
                src={selectedTournament.image_url}
                alt={selectedTournament.name}
                className={`w-full h-96 object-cover ${selectedTournament.image_position || 'object-top'}`}
              />
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 bg-white/90 hover:bg-white text-gray-700 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
              <div className="absolute bottom-4 left-4">
                {(() => {
                  const realStatus = getRealStatus(selectedTournament.date_start, selectedTournament.date_end);
                  return (
                    <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${statusConfig[realStatus].color}`}>
                      {statusConfig[realStatus].text}
                    </span>
                  );
                })()}
              </div>
            </div>
            
            <div className="p-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-6">
                {selectedTournament.name}
              </h1>
              
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Información del Evento</h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <i className="ri-calendar-line text-blue-600 mr-3"></i>
                      <div>
                        <span className="font-medium">Fecha:</span>
                        <span className="ml-2">{formatDateRange(selectedTournament.date_start, selectedTournament.date_end)}</span>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <i className="ri-map-pin-line text-blue-600 mr-3"></i>
                      <div>
                        <span className="font-medium">Sede:</span>
                        <span className="ml-2">{selectedTournament.venue}</span>
                      </div>
                    </div>
                    {selectedTournament.prizes && (
                      <div className="flex items-start">
                        <i className="ri-trophy-line text-blue-600 mr-3 mt-1"></i>
                        <div>
                          <span className="font-medium">Premios:</span>
                          <p className="ml-2 text-gray-600">{selectedTournament.prizes}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Categorías Disponibles</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedTournament.categories.map(category => (
                      <div key={category} className="bg-blue-50 text-blue-800 px-3 py-2 rounded-lg text-center font-medium">
                        {category}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {selectedTournament.description && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Descripción</h3>
                  <p className="text-gray-700 leading-relaxed">
                    {selectedTournament.description}
                  </p>
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Adicional</h3>
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Horarios</h4>
                      <p className="text-gray-600 text-sm">Inicio: 8:00 AM</p>
                      <p className="text-gray-600 text-sm">Finales: 6:00 PM</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Reglamento</h4>
                      <p className="text-gray-600 text-sm">Formato eliminación directa</p>
                      <p className="text-gray-600 text-sm">Partidos a 3 sets</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-6 border-t border-gray-200">
                <button
                  onClick={closeModal}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cerrar
                </button>
                {(() => {
                  const realStatus = getRealStatus(selectedTournament.date_start, selectedTournament.date_end);
                  return (realStatus === 'activo' || realStatus === 'proximo') && (
                    <Link 
                      to="/registro"
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                      <i className="ri-user-add-line mr-2"></i>
                      Inscribirme en este torneo
                    </Link>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
