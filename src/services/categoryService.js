import api from './api';

class CategoryService {
  // Récupérer toutes les catégories actives
  async getActiveCategories() {
    try {
      const response = await api.get('/categories');
      const categories = response.data.data || [];
      // Transformer les données pour compatibilité frontend
      return categories.map(category => ({
        ...category,
        isActive: category.active,
        productCount: 0 // TODO: À implémenter côté backend
      }));
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des catégories');
    }
  }

  // Récupérer toutes les catégories (Admin)
  async getAllCategories() {
    try {
      const response = await api.get('/categories/all');
      const categories = response.data.data || [];
      // Transformer les données pour compatibilité frontend
      return categories.map(category => ({
        ...category,
        isActive: category.active,
        productCount: 0 // TODO: À implémenter côté backend
      }));
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des catégories');
    }
  }

  // Récupérer une catégorie par ID
  async getCategoryById(id) {
    try {
      const response = await api.get(`/categories/${id}`);
      const category = response.data.data;
      // Transformer les données pour compatibilité frontend
      return {
        ...category,
        isActive: category.active
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Catégorie non trouvée');
    }
  }

  // Créer une catégorie (Admin)
  async createCategory(categoryData) {
    try {
      // Transformer les données pour le backend
      const backendData = {
        ...categoryData,
        active: categoryData.isActive
      };
      delete backendData.isActive;
      
      const response = await api.post('/categories', backendData);
      const category = response.data.data;
      
      // Transformer la réponse pour le frontend
      return {
        ...category,
        isActive: category.active
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la création de la catégorie');
    }
  }

  // Modifier une catégorie (Admin)
  async updateCategory(id, categoryData) {
    try {
      // Transformer les données pour le backend  
      const backendData = {
        ...categoryData,
        active: categoryData.isActive
      };
      delete backendData.isActive;
      
      const response = await api.put(`/categories/${id}`, backendData);
      const category = response.data.data;
      
      // Transformer la réponse pour le frontend
      return {
        ...category,
        isActive: category.active
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la modification de la catégorie');
    }
  }

  // Supprimer une catégorie (Admin)
  async deleteCategory(id) {
    try {
      const response = await api.delete(`/categories/${id}`);
      return response.data.data; // Extraire les données du wrapper ApiResponse
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression de la catégorie');
    }
  }

  // Activer/Désactiver une catégorie (Admin)
  async toggleCategoryStatus(id, activate = true) {
    try {
      const endpoint = activate ? 'activate' : 'deactivate';
      const response = await api.put(`/categories/${id}/${endpoint}`);
      return response.data.data; // Extraire les données du wrapper ApiResponse
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la modification du statut');
    }
  }
}

const categoryService = new CategoryService();
export default categoryService;