import api from './api';

class ProductService {
  // Récupérer tous les produits
  async getAllProducts(params = {}) {
    try {
      // endpoint simple pour tous les produits actifs
      const response = await api.get('/products', { 
        params: { 
          page: 0, 
          size: 100, // Récupérer beaucoup de produits
          sortBy: 'name',
          sortDir: 'asc'
        } 
      });
      const data = response.data.data;
      
      // Gérer à la fois la structure paginée et la liste simple
      const products = data.content || data || [];
      
      // Transformer les données pour compatibilité frontend
      return {
        content: products.map(product => ({
          ...product,
          isActive: product.active,
          categoryName: product.category?.name || 'Non définie',
          categoryId: product.category?.id
        })),
        totalElements: data.totalElements || products.length,
        totalPages: data.totalPages || 1,
        size: data.size || products.length,
        number: data.number || 0
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des produits');
    }
  }

  // Récupérer tous les produits (Admin) avec catégories
  async getAllProductsAdmin() {
    try {
      const response = await api.get('/products/all');
      
      // La réponse peut être paginée ou directe
      const rawData = response.data.data;
      
      // Gérer le cas où les données sont paginées (avec content) ou directes (tableau)
      let products = [];
      if (rawData && rawData.content && Array.isArray(rawData.content)) {
        // Données paginées
        products = rawData.content;
      } else if (Array.isArray(rawData)) {
        // Données directes
        products = rawData;
      } else {
        console.error('Structure de données inattendue:', rawData);
        products = [];
      }
      
      // Mapper les données du backend vers le format attendu par le frontend
      const mappedProducts = products.map(product => ({
        ...product,
        // Mapping pour compatibilité avec l'ancien format
        isActive: product.active,
        categoryName: product.category?.name || 'Non définie',
        categoryId: product.category?.id || null, // Important : null au lieu d'undefined
        tags: product.tags || []
      }));
      
      console.log(`${mappedProducts.length} produits chargés avec succès`);
      return mappedProducts;
    } catch (error) {
      console.error('Erreur lors du chargement des produits:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des produits admin');
    }
  }

  // Récupérer un produit par ID
  async getProductById(id) {
    try {
      const response = await api.get(`/products/${id}`);
      const product = response.data.data;
      
      // Transformer pour le frontend
      return {
        ...product,
        isActive: product.active,
        categoryName: product.category?.name || 'Non définie',
        categoryId: product.category?.id
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Produit non trouvé');
    }
  }

  // Rechercher des produits
  async searchProducts(query, filters = {}) {
    try {
      const response = await api.get('/products/search', {
        params: {
          q: query,
          ...filters
        }
      });
      const data = response.data.data;
      const products = data.content || data || [];
      
      return {
        content: products.map(product => ({
          ...product,
          isActive: product.active,
          categoryName: product.category?.name || 'Non définie',
          categoryId: product.category?.id
        })),
        totalElements: data.totalElements || products.length,
        totalPages: data.totalPages || 1,
        size: data.size || products.length,
        number: data.number || 0
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la recherche');
    }
  }

  // Créer un nouveau produit
  async createProduct(productData) {
    try {
      // Transformation des données pour le backend
      const dataForBackend = {
        ...productData,
        active: productData.isActive
      };
      delete dataForBackend.isActive;
      
      console.log('Données envoyées au backend pour createProduct:', dataForBackend);
      
      const response = await api.post('/products', dataForBackend);
      const product = response.data.data;
      
      // Transformer pour le frontend
      return {
        ...product,
        isActive: product.active
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la création du produit');
    }
  }

  // Mettre à jour un produit
  async updateProduct(id, productData) {
    try {
      // Transformation des données pour le backend
      const dataForBackend = {
        ...productData,
        active: productData.isActive
      };
      delete dataForBackend.isActive;
      

      
      const response = await api.put(`/products/${id}`, dataForBackend);
      const product = response.data.data;
      
      // Transformer pour le frontend
      return {
        ...product,
        isActive: product.active
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du produit');
    }
  }

  // Supprimer un produit
  async deleteProduct(id) {
    try {
      const response = await api.delete(`/products/${id}`);
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du produit');
    }
  }

  // Mettre à jour le stock d'un produit
  async updateStock(id, quantity) {
    try {
      const response = await api.put(`/products/${id}/stock`, { quantity });
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du stock');
    }
  }

  // Activer/désactiver un produit
  async toggleProductStatus(id, active) {
    try {
      const response = await api.put(`/products/${id}/status`, { active });
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du statut');
    }
  }

  // Obtenir les produits en vedette
  async getFeaturedProducts() {
    try {
      const response = await api.get('/products/featured');
      const products = response.data.data || [];
      
      return products.map(product => ({
        ...product,
        isActive: product.active,
        categoryName: product.category?.name || 'Non définie',
        categoryId: product.category?.id
      }));
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des produits vedettes');
    }
  }

  // Obtenir les produits par catégorie
  async getProductsByCategory(categoryId, params = {}) {
    try {
      const response = await api.get(`/products/category/${categoryId}`, { params });
      const data = response.data.data;
      const products = data.content || data || [];
      
      return {
        content: products.map(product => ({
          ...product,
          isActive: product.active,
          categoryName: product.category?.name || 'Non définie',
          categoryId: product.category?.id
        })),
        totalElements: data.totalElements || products.length,
        totalPages: data.totalPages || 1,
        size: data.size || products.length,
        number: data.number || 0
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des produits de la catégorie');
    }
  }
}

const productService = new ProductService();
export default productService;