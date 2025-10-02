
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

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

export default function Noticias() {
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  const categories = ['Todas', 'Resultados', 'Próximos Torneos', 'Entrevistas', 'Novedades', 'General'];

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-news?public=true`, {
        headers: {
          'apikey': import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY
        }
      });

      const result = await response.json();
      if (result.success) {
        setNewsArticles(result.data || []);
      }
    } catch (err) {
      console.error('Error al cargar noticias:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const filteredArticles = selectedCategory === 'Todas' 
    ? newsArticles 
    : newsArticles.filter(article => article.category === selectedCategory);

  const handleReadMore = (article: NewsArticle) => {
    setSelectedArticle(article);
  };

  const closeModal = () => {
    setSelectedArticle(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getExcerpt = (story: string, maxLength: number = 150) => {
    if (story.length <= maxLength) return story;
    return story.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <i className="ri-loader-4-line text-4xl text-blue-600 animate-spin mb-4"></i>
            <p className="text-gray-600">Cargando noticias...</p>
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
            Noticias CUNA
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Mantente al día con las últimas noticias, resultados y novedades del mundo del pádel en Acapulco
          </p>
        </div>

        {/* Filtros de categoría */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 shadow-md'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Grid de noticias */}
        {filteredArticles.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredArticles.map(article => (
              <article key={article.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <div className="relative">
                  {article.images && article.images.length > 0 ? (
                    <img 
                      src={article.images[0]}
                      alt={article.title}
                      className="w-full h-96 object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-96 bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center">
                      <i className="ri-newspaper-line text-white text-6xl"></i>
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium">
                      {article.category}
                    </span>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center text-sm text-gray-500 mb-3">
                    <i className="ri-calendar-line mr-2"></i>
                    {formatDate(article.created_at)}
                    <span className="mx-2">•</span>
                    <i className="ri-user-line mr-1"></i>
                    {article.author}
                  </div>
                  
                  <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                    {article.title}
                  </h2>
                  
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {getExcerpt(article.story)}
                  </p>

                  {/* Información del torneo y sede */}
                  {(article.tournaments || article.venues) && (
                    <div className="mb-4 space-y-1">
                      {article.tournaments && (
                        <div className="flex items-center text-sm text-blue-600">
                          <i className="ri-trophy-line mr-2"></i>
                          {article.tournaments.name}
                        </div>
                      )}
                      {article.venues && (
                        <div className="flex items-center text-sm text-green-600">
                          <i className="ri-building-line mr-2"></i>
                          {article.venues.name}
                        </div>
                      )}
                    </div>
                  )}
                  
                  <button
                    onClick={() => handleReadMore(article)}
                    className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium transition-colors cursor-pointer"
                  >
                    Leer más
                    <i className="ri-arrow-right-line ml-1"></i>
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <i className="ri-newspaper-line text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {selectedCategory === 'Todas' ? 'No hay noticias disponibles' : `No hay artículos en la categoría "${selectedCategory}"`}
            </h3>
            <p className="text-gray-500">
              {selectedCategory === 'Todas' ? 'Próximamente tendremos noticias emocionantes para compartir' : 'Selecciona otra categoría para ver más noticias'}
            </p>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            ¿Quieres estar en las noticias?
          </h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Participa en nuestros torneos y podrías ser protagonista de nuestras próximas publicaciones
          </p>
          <Link 
            to="/registro"
            className="inline-flex items-center bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap"
          >
            <i className="ri-trophy-line mr-2"></i>
            Registrarme en un torneo
          </Link>
        </div>
      </div>

      {/* Modal para artículo completo */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="relative">
              {selectedArticle.images && selectedArticle.images.length > 0 ? (
                <div className="relative">
                  <img 
                    src={selectedArticle.images[0]}
                    alt={selectedArticle.title}
                    className="w-full h-96 object-cover object-top"
                  />
                  {selectedArticle.images.length > 1 && (
                    <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                      +{selectedArticle.images.length - 1} fotos
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-96 bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center">
                  <i className="ri-newspaper-line text-white text-8xl"></i>
                </div>
              )}
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 bg-white/90 hover:bg-white text-gray-700 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
              <div className="absolute bottom-4 left-4">
                <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                  {selectedArticle.category}
                </span>
              </div>
            </div>
            
            <div className="p-8">
              <div className="flex items-center text-sm text-gray-500 mb-4">
                <i className="ri-calendar-line mr-2"></i>
                {formatDate(selectedArticle.created_at)}
                <span className="mx-2">•</span>
                <i className="ri-user-line mr-1"></i>
                {selectedArticle.author}
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-6">
                {selectedArticle.title}
              </h1>

              {/* Información del torneo y sede */}
              {(selectedArticle.tournaments || selectedArticle.venues) && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  {selectedArticle.tournaments && (
                    <div className="flex items-center text-blue-600 mb-2">
                      <i className="ri-trophy-line mr-2"></i>
                      <span className="font-medium">Torneo: {selectedArticle.tournaments.name}</span>
                    </div>
                  )}
                  {selectedArticle.venues && (
                    <div className="flex items-center text-green-600">
                      <i className="ri-building-line mr-2"></i>
                      <span className="font-medium">Sede: {selectedArticle.venues.name}</span>
                    </div>
                  )}
                </div>
              )}
              
              <div className="prose prose-lg max-w-none text-gray-700">
                {selectedArticle.story.split('\n').map((paragraph, index) => (
                  <p key={index} className="mb-4">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Galería de imágenes adicionales */}
              {selectedArticle.images && selectedArticle.images.length > 1 && (
                <div className="mt-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Galería de fotos</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {selectedArticle.images.slice(1).map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`${selectedArticle.title} - Imagen ${index + 2}`}
                        className="w-full h-32 object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                      />
                    ))}
                  </div>
                </div>
              )}
              
              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <div className="flex space-x-4">
                    <button className="flex items-center text-gray-600 hover:text-blue-600 transition-colors">
                      <i className="ri-share-line mr-2"></i>
                      Compartir
                    </button>
                    <button className="flex items-center text-gray-600 hover:text-red-600 transition-colors">
                      <i className="ri-heart-line mr-2"></i>
                      Me gusta
                    </button>
                  </div>
                  <Link 
                    to="/registro"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    Registrarme
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
