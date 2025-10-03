import api from './api';

class AuthService {
  // Connexion
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', credentials);
      const data = response.data.data;
      const token = data.token;
      const user = {
        id: data.id,
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role
      };
      
      // Stocker le token et les infos utilisateur
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return { token, user };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur de connexion');
    }
  }

  // Inscription
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      const data = response.data.data;
      const token = data.token;
      const user = {
        id: data.id,
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role
      };
      
      // Stocker le token et les infos utilisateur
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return { token, user };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur d\'inscription');
    }
  }

  // Déconnexion
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  // Vérifier si l'utilisateur est connecté
  isAuthenticated() {
    return !!localStorage.getItem('token');
  }

  // Récupérer l'utilisateur actuel
  getCurrentUser() {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) return null;
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Erreur lors du parsing des données utilisateur:', error);
      // Si les données sont corrompues, on les supprime
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      return null;
    }
  }

  // Récupérer le token
  getToken() {
    return localStorage.getItem('token');
  }

  // Vérifier si l'utilisateur est admin
  isAdmin() {
    const user = this.getCurrentUser();
    console.log('Checking admin status for user:', user);
    console.log('User role:', user?.role);
    const isAdminUser = user?.role === 'ADMIN';
    console.log('Is admin?', isAdminUser);
    return isAdminUser;
  }
}

const authService = new AuthService();
export default authService;