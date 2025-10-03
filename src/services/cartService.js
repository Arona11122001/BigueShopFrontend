import api from './api';

const cartService = {
  // Récupérer le panier
  getCart: async (userId = null, sessionId = null) => {
    try {
      const params = new URLSearchParams();
      if (userId) params.append('userId', userId);
      if (sessionId) params.append('sessionId', sessionId);
      
      const response = await api.get(`/cart?${params.toString()}`);
      return response.data.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du panier:', error);
      throw error;
    }
  },

  // Ajouter un produit au panier
  addToCart: async (productId, quantity, size = null, color = null, userId = null, sessionId = null) => {
    try {
      const payload = {
        productId,
        quantity,
        selectedSize: size,
        selectedColor: color
      };
      
      if (userId) payload.userId = userId;
      if (sessionId) payload.sessionId = sessionId;
      
      const response = await api.post('/cart/add', payload);
      return response.data.data;
    } catch (error) {
      console.error('Erreur lors de l\'ajout au panier:', error);
      throw error;
    }
  },

  // Mettre à jour la quantité d'un item
  updateCartItem: async (cartItemId, quantity) => {
    try {
      const response = await api.put(`/cart/item/${cartItemId}`, { quantity });
      return response.data.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du panier:', error);
      throw error;
    }
  },

  // Supprimer un item du panier
  removeCartItem: async (cartItemId) => {
    try {
      const response = await api.delete(`/cart/item/${cartItemId}`);
      return response.data.data;
    } catch (error) {
      console.error('Erreur lors de la suppression du panier:', error);
      throw error;
    }
  },

  // Vider le panier
  clearCart: async (userId = null, sessionId = null) => {
    try {
      const params = new URLSearchParams();
      if (userId) params.append('userId', userId);
      if (sessionId) params.append('sessionId', sessionId);
      
      const response = await api.delete(`/cart/clear?${params.toString()}`);
      return response.data.data;
    } catch (error) {
      console.error('Erreur lors du vidage du panier:', error);
      throw error;
    }
  }
};

export default cartService;