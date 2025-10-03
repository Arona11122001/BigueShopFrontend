import axios from 'axios';

// Configuration de base pour l'API - utiliser une fonction pour obtenir l'URL dynamiquement
const getApiBaseUrl = () => {
  return window._env_?.REACT_APP_API_URL || process.env.REACT_APP_API_URL || '/api';
};

// Création de l'instance Axios avec baseURL dynamique
const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour définir la baseURL dynamiquement et ajouter le token JWT
api.interceptors.request.use(
  (config) => {
    // Définir la baseURL dynamiquement
    if (!config.baseURL) {
      config.baseURL = getApiBaseUrl();
    }
    
    // Routes publiques spécifiques (qui ne nécessitent pas d'authentification)
    const publicRoutes = [
      '/orders/by-number/', // Pour les commandes anonymes
      '/products?', // GET /products avec paramètres (liste publique)
      '/categories?' // GET /categories avec paramètres (liste publique)
    ];
    
    // Routes protégées spécifiques (qui nécessitent obligatoirement l'authentification)
    const protectedRoutes = [
      '/products/all', // Admin: tous les produits
      '/categories/all', // Admin: toutes les catégories
      '/orders/my-orders', // Commandes utilisateur
      '/orders/all', // Admin: toutes les commandes
      '/stats/dashboard' // Admin: statistiques dashboard
    ];
    
    // D'abord vérifier si c'est une route explicitement protégée
    const isProtectedRoute = protectedRoutes.some(route => config.url === route || config.url.startsWith(route + '?'));
    
    // Ensuite vérifier si c'est une route publique (seulement si pas protégée)
    let isPublicRoute = false;
    if (!isProtectedRoute && config.method?.toLowerCase() === 'get') {
      isPublicRoute = publicRoutes.some(route => {
        if (route.endsWith('?')) {
          // Route avec paramètres de query optionnels
          const baseRoute = route.slice(0, -1);
          return config.url === baseRoute || config.url.startsWith(baseRoute + '?');
        } else if (route.endsWith('/')) {
          // Route avec paramètres dans le path
          return config.url.includes(route);
        }
        return config.url === route;
      });
    }
    
    const token = localStorage.getItem('token');
    if (token && (isProtectedRoute || !isPublicRoute)) {
      console.log('Adding auth token to request:', config.url);
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.log('Public route, no token added:', config.url);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les réponses et erreurs
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.log('API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url
    });
    
    if (error.response?.status === 401) {
      console.log('Token expired or invalid, redirecting to login');
      // Token expiré ou invalide
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;