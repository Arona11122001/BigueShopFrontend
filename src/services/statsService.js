import api from './api';

const statsService = {
  // Obtenir les statistiques du dashboard
  getDashboardStats: async () => {
    try {
      console.log('🚀 Appel API stats/dashboard...');
      console.log('Token dans localStorage:', localStorage.getItem('token'));
      
      const response = await api.get('/stats/dashboard');
      console.log('✅ Réponse API stats/dashboard:', response.data);
      
      return response.data.data;
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des statistiques:', error.response?.data || error.message);
      throw error;
    }
  },

  // Obtenir les statistiques des produits
  getProductStats: async () => {
    try {
      const response = await api.get('/stats/products');
      return response.data.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques produits:', error);
      throw error;
    }
  },

  // Obtenir les statistiques des catégories
  getCategoryStats: async () => {
    try {
      const response = await api.get('/stats/categories');
      return response.data.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques catégories:', error);
      throw error;
    }
  }
};

export default statsService;