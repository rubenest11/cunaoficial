
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/base/Button';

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
}

export default function Home() {
  const [nextTournament, setNextTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNextTournament();
  }, []);

  const fetchNextTournament = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-tournaments`, {
        headers: {
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });

      const result = await response.json();
      if (result.success && result.data.length > 0) {
        // Obtener el próximo torneo (activo o próximo)
        const upcomingTournaments = result.data.filter((t: Tournament) => 
          t.status === 'activo' || t.status === 'proximo'
        );
        
        if (upcomingTournaments.length > 0) {
          // Ordenar por fecha de inicio y tomar el primero
          upcomingTournaments.sort((a: Tournament, b: Tournament) => 
            new Date(a.date_start).getTime() - new Date(b.date_start).getTime()
          );
          setNextTournament(upcomingTournaments[0]);
        }
      }
    } catch (err) {
      console.error('Error al cargar próximo torneo:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const startFormatted = start.toLocaleDateString('es-ES');
    const endFormatted = end.toLocaleDateString('es-ES');
    
    return `${startFormatted} - ${endFormatted}`;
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

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section 
        className="relative h-screen flex items-center justify-center bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('https://static.readdy.ai/image/2d8922a617b4283fedb889b9400131db/976d8bd7119ff8d41894e8c139833290.jfif')`
        }}
      >
        <div className="text-center text-white max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            CUNA
          </h1>
          <h2 className="text-2xl md:text-3xl font-semibold mb-4">
            Clubes Unidos Nacidos en Acapulco
          </h2>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
            Unimos clubes, fomentamos el pádel y organizamos torneos competitivos de alta calidad en el paraíso de Acapulco
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/registro">
              <Button size="lg" className="w-full sm:w-auto">
                <i className="ri-trophy-line mr-2"></i>
                Regístrate en el próximo torneo
              </Button>
            </Link>
            <Link to="/calendario">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-white/10 border-white text-white hover:bg-white hover:text-gray-900">
                <i className="ri-calendar-line mr-2"></i>
                Ver calendario
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Próximo Evento */}
      <section className="py-16 bg-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Próximo Evento
            </h2>
            <p className="text-xl text-gray-600">
              No te pierdas el siguiente torneo del circuito CUNA
            </p>
          </div>
          
          {loading ? (
            <div className="text-center py-12">
              <i className="ri-loader-4-line text-4xl text-blue-600 animate-spin mb-4"></i>
              <p className="text-gray-600">Cargando próximo evento...</p>
            </div>
          ) : nextTournament ? (
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {nextTournament.name}
                  </h3>
                  <div className="space-y-3 text-gray-600">
                    <p className="flex items-center">
                      <i className="ri-calendar-line text-blue-600 mr-3"></i>
                      <span className="font-semibold">Fecha:</span>
                      <span className="ml-2">{formatDateRange(nextTournament.date_start, nextTournament.date_end)}</span>
                    </p>
                    <p className="flex items-center">
                      <i className="ri-medal-line text-blue-600 mr-3"></i>
                      <span className="font-semibold">Estado:</span>
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                        nextTournament.status === 'activo' ? 'bg-green-100 text-green-800' :
                        nextTournament.status === 'proximo' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {nextTournament.status === 'activo' ? '🟢 Activo' :
                         nextTournament.status === 'proximo' ? '🟡 Próximamente' : '🔴 Finalizado'}
                      </span>
                    </p>
                    {nextTournament.prizes && (
                      <p className="flex items-center">
                        <i className="ri-trophy-line text-blue-600 mr-3"></i>
                        <span className="font-semibold">Premios:</span>
                        <span className="ml-2">{nextTournament.prizes}</span>
                      </p>
                    )}
                  </div>
                  <div className="mt-6">
                    {(nextTournament.status === 'activo' || nextTournament.status === 'proximo') ? (
                      <Link to="/registro">
                        <Button size="lg">
                          <i className="ri-user-add-line mr-2"></i>
                          Inscribirme ahora
                        </Button>
                      </Link>
                    ) : (
                      <Link to="/calendario">
                        <Button variant="outline" size="lg">
                          <i className="ri-calendar-line mr-2"></i>
                          Ver todos los torneos
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
                <div className="relative">
                  <img 
                    src={nextTournament.image_url}
                    alt={nextTournament.name}
                    className="rounded-xl shadow-lg w-full h-96 object-cover object-top"
                  />
                  <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold text-white ${
                    nextTournament.status === 'activo' ? 'bg-green-500' :
                    nextTournament.status === 'proximo' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}>
                    {nextTournament.status === 'activo' ? '¡En Curso!' :
                     nextTournament.status === 'proximo' ? '¡Inscripciones Abiertas!' : 'Finalizado'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="ri-calendar-line text-6xl text-gray-300 mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                No hay torneos próximos
              </h3>
              <p className="text-gray-500 mb-6">
                Mantente atento a nuestras redes sociales para conocer los próximos eventos
              </p>
              <Link to="/calendario">
                <Button variant="outline">
                  <i className="ri-calendar-line mr-2"></i>
                  Ver calendario completo
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Sobre CUNA */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                ¿Qué es CUNA?
              </h2>
              <p className="text-lg text-gray-600 mb-6">
                CUNA (Clubes Unidos Nacidos en Acapulco) es una organización dedicada a promover y organizar torneos de pádel de alta calidad en la hermosa ciudad de Acapulco.
              </p>
              <p className="text-lg text-gray-600 mb-6">
                Nuestra misión es unir a los diferentes clubes y academias de la región, fomentando el crecimiento del pádel y creando una comunidad deportiva sólida y competitiva.
              </p>
              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                    <i className="ri-trophy-line text-blue-600 text-xl"></i>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Torneos de Calidad</h4>
                    <p className="text-sm text-gray-600">Eventos profesionales</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                    <i className="ri-group-line text-green-600 text-xl"></i>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Comunidad Unida</h4>
                    <p className="text-sm text-gray-600">Clubes conectados</p>
                  </div>
                </div>
              </div>
              <Link to="/sedes">
                <Button variant="outline">
                  <i className="ri-building-line mr-2"></i>
                  Conoce nuestras sedes
                </Button>
              </Link>
            </div>
            <div className="relative">
              <img 
                src="https://readdy.ai/api/search-image?query=CUNA%20padel%20organization%20community%2C%20diverse%20group%20of%20players%20from%20different%20clubs%20united%2C%20professional%20sports%20environment%20in%20Acapulco%2C%20tropical%20setting%20with%20multiple%20courts%2C%20players%20celebrating%20together%2C%20community%20spirit%20in%20sports&width=600&height=500&seq=about1&orientation=landscape"
                alt="Comunidad CUNA"
                className="rounded-2xl shadow-xl w-full h-96 object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categorías */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Categorías de Competencia
            </h2>
            <p className="text-xl text-gray-600">
              Participa en la categoría que mejor se adapte a tu nivel
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {['Octava', 'Séptima', 'Sexta', 'Quinta', 'Cuarta', 'Tercera', 'Segunda'].map((category, index) => (
              <div key={category} className="bg-white rounded-lg p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center text-white font-bold text-lg ${
                  index < 2 ? 'bg-yellow-500' : 
                  index < 4 ? 'bg-green-500' : 
                  index < 6 ? 'bg-blue-500' : 'bg-purple-500'
                }`}>
                  {index + 1}
                </div>
                <h3 className="font-semibold text-gray-900">{category}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            ¿Listo para competir?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Únete a la comunidad de pádel más activa de Acapulco y vive la emoción de la competencia
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/registro">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 w-full sm:w-auto">
                <i className="ri-user-add-line mr-2"></i>
                Registrarme
              </Button>
            </Link>
            <Link to="/noticias">
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-blue-600 w-full sm:w-auto">
                <i className="ri-newspaper-line mr-2"></i>
                Ver noticias
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
