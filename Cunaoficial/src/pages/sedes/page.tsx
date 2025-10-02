
import { useState, useEffect } from 'react';

interface Venue {
  id: string;
  name: string;
  address: string;
  description: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export default function Sedes() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVenues();
  }, []);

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
      } else {
        setError('Error al cargar las sedes');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-center py-12">
            <i className="ri-loader-4-line text-2xl text-blue-600 animate-spin mr-3"></i>
            <span className="text-gray-600">Cargando sedes...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-12">
            <i className="ri-error-warning-line text-6xl text-red-400 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Error al cargar las sedes
            </h3>
            <p className="text-gray-500 mb-6">{error}</p>
            <button 
              onClick={fetchVenues}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Intentar nuevamente
            </button>
          </div>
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
            Sedes
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Conoce todos los clubes y academias que forman parte del circuito CUNA. Instalaciones de primer nivel para vivir la mejor experiencia de pádel.
          </p>
        </div>

        {venues.length === 0 ? (
          <div className="text-center py-16">
            <i className="ri-building-line text-6xl text-gray-300 mb-6"></i>
            <h3 className="text-2xl font-semibold text-gray-600 mb-4">
              Próximamente nuevas sedes
            </h3>
            <p className="text-gray-500 max-w-md mx-auto mb-8">
              Estamos trabajando para incorporar las mejores instalaciones de pádel de Acapulco al circuito CUNA 2025.
            </p>
            <div className="bg-blue-50 rounded-xl p-6 max-w-lg mx-auto">
              <h4 className="font-semibold text-blue-900 mb-2">
                ¿Tu club quiere ser parte de CUNA?
              </h4>
              <p className="text-blue-700 text-sm mb-4">
                Únete al circuito de torneos más prestigioso de Acapulco
              </p>
              <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap">
                <i className="ri-phone-line mr-2"></i>
                Contactar CUNA
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Grid de sedes */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {venues.map(venue => (
                <div key={venue.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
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

                    {venue.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {venue.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap">
                        <i className="ri-information-line mr-1"></i>
                        Ver detalles
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Estadísticas */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-16">
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
                Nuestro Circuito en Números
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i className="ri-building-line text-blue-600 text-2xl"></i>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">{venues.length}</div>
                  <div className="text-sm text-gray-600">Sedes Afiliadas</div>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i className="ri-layout-grid-line text-green-600 text-2xl"></i>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">24+</div>
                  <div className="text-sm text-gray-600">Canchas Disponibles</div>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i className="ri-map-pin-line text-yellow-600 text-2xl"></i>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">6</div>
                  <div className="text-sm text-gray-600">Zonas de Acapulco</div>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i className="ri-star-line text-purple-600 text-2xl"></i>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">5★</div>
                  <div className="text-sm text-gray-600">Calidad Promedio</div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            ¿Tu club quiere ser parte de CUNA?
          </h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Únete al circuito de torneos más prestigioso de Acapulco y ofrece a tus socios la mejor experiencia competitiva.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="inline-flex items-center bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap">
              <i className="ri-phone-line mr-2"></i>
              Contactar CUNA
            </button>
            <button className="inline-flex items-center border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors whitespace-nowrap">
              <i className="ri-information-line mr-2"></i>
              Más información
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
