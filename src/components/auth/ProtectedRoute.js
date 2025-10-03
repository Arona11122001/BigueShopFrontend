import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  // Afficher un loader pendant la vérification
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Vérification de l'authentification...</p>
        </div>
      </div>
    );
  }

  // Rediriger vers la page de connexion si non authentifié
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Rediriger vers la page d'accueil si l'utilisateur n'est pas admin et que la route nécessite des privilèges admin
  if (adminOnly && !isAdmin()) {
    console.log('Utilisateur non admin tentant d\'accéder à une route admin');
    console.log('User:', JSON.parse(localStorage.getItem('user')));
    console.log('isAdmin():', isAdmin());
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;