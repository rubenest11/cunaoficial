
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo y descripción */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <i className="ri-trophy-line text-white text-xl"></i>
              </div>
              <div>
                <h3 className="text-xl font-bold" style={{ fontFamily: '"Pacifico", serif' }}>CUNA</h3>
                <p className="text-sm text-gray-400">Clubes Unidos Nacidos en Acapulco</p>
              </div>
            </div>
            <p className="text-gray-400 mb-4">
              Organizamos torneos de pádel de alta calidad en Acapulco, uniendo clubes y fomentando el crecimiento de este deporte en nuestra región.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                <i className="ri-facebook-fill text-xl"></i>
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                <i className="ri-instagram-line text-xl"></i>
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                <i className="ri-whatsapp-line text-xl"></i>
              </a>
            </div>
          </div>

          {/* Enlaces rápidos */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Enlaces Rápidos</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-400 hover:text-white transition-colors">Inicio</Link></li>
              <li><Link to="/registro" className="text-gray-400 hover:text-white transition-colors">Registro</Link></li>
              <li><Link to="/calendario" className="text-gray-400 hover:text-white transition-colors">Calendario</Link></li>
              <li><Link to="/sedes" className="text-gray-400 hover:text-white transition-colors">Sedes</Link></li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contacto</h4>
            <div className="space-y-2 text-gray-400">
              <p className="flex items-center">
                <i className="ri-map-pin-line mr-2"></i>
                Acapulco, Guerrero
              </p>
              <p className="flex items-center">
                <i className="ri-phone-line mr-2"></i>
                +52 744 123 4567
              </p>
              <p className="flex items-center">
                <i className="ri-mail-line mr-2"></i>
                info@cuna-padel.com
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 CUNA - Clubes Unidos Nacidos en Acapulco. Todos los derechos reservados. | 
            <a href="https://readdy.ai/?origin=logo" className="text-blue-400 hover:text-blue-300 ml-1">Powered by Readdy</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
