
import { useState, useEffect } from 'react';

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

/** Shape of the API response */
interface SponsorsResponse {
  success: boolean;
  data?: Sponsor[];
  message?: string;
}

/** Patrocinios component – displays the list of sponsors */
export default function Patrocinios() {
  // ---------- State ----------
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // ---------- Effects ----------
  useEffect(() => {
    fetchSponsors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Data fetching ----------
  const fetchSponsors = async () => {
    setLoading(true);
    setError(''); // reset previous error

    try {
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-sponsors?public=true`,
        {
          headers: {
            apikey: import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY,
          },
        }
      );

      // Ensure we got a 2xx response
      if (!response.ok) {
        const msg = `Error del servidor (${response.status})`;
        setError(msg);
        return;
      }

      const result: SponsorsResponse = await response.json();

      if (result.success) {
        setSponsors(result.data ?? []);
      } else {
        // Backend returned success: false
        setError(result.message ?? 'Error al cargar los patrocinios');
      }
    } catch (err) {
      // Network or parsing errors
      console.error('Error fetching sponsors:', err);
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  // ---------- Render ----------
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-center py-12">
            <i className="ri-loader-4-line text-2xl text-blue-600 animate-spin mr-3"></i>
            <span className="text-gray-600">Cargando patrocinios...</span>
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
              Error al cargar los patrocinios
            </h3>
            <p className="text-gray-500 mb-6">{error}</p>
            <button
              onClick={fetchSponsors}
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
            Patrocinadores
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Conoce a las marcas que confían en CUNA y apoyan el desarrollo del pádel
            en Acapulco. Empresas comprometidas con la excelencia deportiva.
          </p>
        </div>

        {sponsors.length === 0 ? (
          <div className="text-center py-16">
            <i className="ri-award-line text-6xl text-gray-300 mb-6"></i>
            <h3 className="text-2xl font-semibold text-gray-600 mb-4">
              Próximamente nuevos patrocinadores
            </h3>
            <p className="text-gray-500 max-w-md mx-auto mb-8">
              Estamos trabajando para incorporar las mejores marcas del mundo del
              pádel como patrocinadores oficiales de CUNA 2025.
            </p>
            <div className="bg-blue-50 rounded-xl p-6 max-w-lg mx-auto">
              <h4 className="font-semibold text-blue-900 mb-2">
                ¿Tu marca quiere patrocinar CUNA?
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
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-8 mb-16 text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                Marcas que Confían en CUNA
              </h2>
              <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
                Nuestros patrocinadores comparten nuestra pasión por el pádel y nos
                ayudan a crear los mejores torneos de Acapulco.
              </p>
              <div className="flex items-center justify-center space-x-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">{sponsors.length}</div>
                  <div className="text-blue-100 text-sm">Patrocinadores</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">2025</div>
                  <div className="text-blue-100 text-sm">Temporada</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">100%</div>
                  <div className="text-blue-100 text-sm">Compromiso</div>
                </div>
              </div>
            </div>

            {/* Grid de patrocinadores */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {sponsors.map((sponsor) => (
                <div
                  key={sponsor.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  {sponsor.logo_url && (
                    <div className="relative bg-gray-50 flex items-center justify-center h-64 border-2 border-gray-200 rounded-lg overflow-hidden">
                      <img
                        src={sponsor.logo_url}
                        alt={sponsor.name}
                        className="max-w-full max-h-full object-contain p-6"
                      />
                    </div>
                  )}

                  <div className="p-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">
                      {sponsor.name}
                    </h3>

                    {sponsor.description && (
                      <p className="text-gray-600 text-base mb-6 line-clamp-4">
                        {sponsor.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                      {sponsor.website_url ? (
                        <a
                          href={sponsor.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap"
                        >
                          <i className="ri-external-link-line mr-2"></i>
                          Visitar sitio web
                        </a>
                      ) : (
                        <div className="bg-gray-100 text-gray-500 px-6 py-3 rounded-lg font-medium">
                          Patrocinador oficial
                        </div>
                      )}

                      <div className="flex items-center text-green-600">
                        <i className="ri-check-line mr-2"></i>
                        <span className="font-medium">
                          {sponsor.active ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Beneficios para patrocinadores */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-16">
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
                Beneficios para Nuestros Patrocinadores
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="ri-eye-line text-blue-600 text-2xl"></i>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Visibilidad</h3>
                  <p className="text-gray-600 text-sm">
                    Exposición de marca en todos los torneos y eventos del circuito
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="ri-group-line text-green-600 text-2xl"></i>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Audiencia</h3>
                  <p className="text-gray-600 text-sm">
                    Acceso a una comunidad activa de jugadores de pádel
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="ri-trophy-line text-yellow-600 text-2xl"></i>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Prestigio</h3>
                  <p className="text-gray-600 text-sm">
                    Asociación con el circuito más prestigioso de Acapulco
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="ri-handshake-line text-purple-600 text-2xl"></i>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Networking</h3>
                  <p className="text-gray-600 text-sm">
                    Oportunidades de networking con otros patrocinadores
                  </p>
                </div>
              </div>
            </div>

            {/* Estadísticas del circuito */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-16">
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
                El Alcance de CUNA en Números
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-1">500+</div>
                  <div className="text-sm text-gray-600">Jugadores Registrados</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-1">12</div>
                  <div className="text-sm text-gray-600">Torneos Anuales</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600 mb-1">6</div>
                  <div className="text-sm text-gray-600">Sedes Afiliadas</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-1">10K+</div>
                  <div className="text-sm text-gray-600">Espectadores</div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            ¿Tu marca quiere ser patrocinador oficial?
          </h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Únete a las marcas líderes que confían en CUNA y forma parte del circuito
            de pádel más prestigioso de Acapulco.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="inline-flex items-center bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap">
              <i className="ri-phone-line mr-2"></i>
              Contactar CUNA
            </button>
            <button className="inline-flex items-center border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors whitespace-nowrap">
              <i className="ri-download-line mr-2"></i>
              Descargar propuesta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
