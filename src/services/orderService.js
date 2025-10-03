import api from './api';

class OrderService {
  // Mapping des statuts backend vers frontend
  mapStatus(backendStatus) {
    const statusMap = {
      'EN_ATTENTE': 'PENDING',
      'CONFIRME': 'CONFIRMED', 
      'EN_PREPARATION': 'PROCESSING',
      'PRET_A_LIVRER': 'READY',
      'LIVRE': 'DELIVERED',
      'ANNULE': 'CANCELLED'
    };
    return statusMap[backendStatus] || 'PENDING';
  }

  // Mapping des statuts frontend vers backend
  mapStatusToBackend(frontendStatus) {
    const statusMap = {
      'PENDING': 'EN_ATTENTE',
      'CONFIRMED': 'CONFIRME',
      'PROCESSING': 'EN_PREPARATION',
      'READY': 'PRET_A_LIVRER',
      'DELIVERED': 'LIVRE',
      'CANCELLED': 'ANNULE'
    };
    return statusMap[frontendStatus] || 'EN_ATTENTE';
  }

  // Obtenir toutes les commandes (Admin)
  async getAllOrders(params = {}) {
    try {
      const response = await api.get('/orders/all', { params });
      // Les commandes peuvent être paginées, extrayons le contenu
      const orders = response.data.data.content || response.data.data || [];
      
      // Mapper les données du backend vers le format attendu par le frontend
      return orders.map(order => ({
        ...order,
        id: order.id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        // Mapping pour compatibilité avec l'ancien format
        total: order.totalAmount,
        customer: {
          firstName: order.deliveryFirstName,
          lastName: order.deliveryLastName,
          email: order.deliveryEmail,
          phone: order.deliveryPhoneNumber
        },
        customerName: `${order.deliveryFirstName} ${order.deliveryLastName}`,
        status: this.mapStatus(order.status),
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        shippingAddress: {
          address: order.deliveryAddress,
          city: order.deliveryCity,
          postalCode: order.deliveryPostalCode,
          country: order.deliveryCountry
        },
        items: order.orderItems || []
      }));
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des commandes');
    }
  }

  // Récupérer les commandes d'un utilisateur connecté ou anonyme
  async getUserOrders(isAuthenticated = false) {
    if (isAuthenticated) {
      try {
        const response = await api.get('/orders/my-orders');
        const orders = response.data.data.content || response.data.data || [];
        
        // Mapper les données pour uniformiser le format
        return orders.map(order => ({
          ...order,
          status: this.mapStatus(order.status)
        }));
      } catch (error) {
        // Si l'utilisateur authentifié n'arrive pas à récupérer ses commandes,
        // essayer de récupérer les commandes anonymes en fallback
        return this.getAnonymousOrders();
      }
    } else {
      return this.getAnonymousOrders();
    }
  }

  // Méthode séparée pour récupérer les commandes anonymes
  async getAnonymousOrders() {
    // Pour les utilisateurs anonymes, récupérer depuis localStorage
    try {
      const anonymousOrders = JSON.parse(localStorage.getItem('anonymousOrders') || '[]');
      const ordersDetails = [];
      
      for (const orderNumber of anonymousOrders) {
        try {
          const order = await this.getOrderByNumber(orderNumber);
          ordersDetails.push({
            ...order,
            status: this.mapStatus(order.status)
          });
        } catch (error) {
          console.warn(`Impossible de récupérer la commande ${orderNumber}:`, error.message);
        }
      }
      
      // Trier par date de création (plus récent en premier)
      return ordersDetails.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
      console.error('Erreur lors de la récupération des commandes anonymes:', error);
      return [];
    }
  }

  // Récupérer une commande par son numéro (pour les utilisateurs anonymes)
  async getOrderByNumber(orderNumber) {
    try {
      const response = await api.get(`/orders/by-number/${orderNumber}`);
      return response.data.data; // Extraire les données du wrapper ApiResponse
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Commande non trouvée');
    }
  }

  // Créer une nouvelle commande
  async createOrder(orderData) {
    try {
      const response = await api.post('/orders', orderData);
      return response.data.data; // Extraire les données du wrapper ApiResponse
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la création de la commande');
    }
  }

  // Mettre à jour le statut d'une commande (Admin)
  async updateOrderStatus(orderId, status) {
    try {
      // Convertir le statut frontend vers le format backend
      const backendStatus = this.mapStatusToBackend(status);
      const response = await api.put(`/orders/${orderId}/status`, { status: backendStatus });
      return response.data.data; // Extraire les données du wrapper ApiResponse
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du statut');
    }
  }

  // Annuler une commande
  async cancelOrder(orderId) {
    try {
      const response = await api.put(`/orders/${orderId}/cancel`);
      return response.data.data; // Extraire les données du wrapper ApiResponse
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'annulation de la commande');
    }
  }

  // Obtenir une commande par ID
  async getOrderById(orderId) {
    try {
      const response = await api.get(`/orders/${orderId}`);
      const order = response.data.data;
      return {
        ...order,
        status: this.mapStatus(order.status)
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération de la commande');
    }
  }

  // Modifier une commande
  async updateOrder(orderId, updateData) {
    try {
      const response = await api.put(`/orders/${orderId}`, updateData);
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la modification de la commande');
    }
  }

  // Obtenir les statistiques des commandes (Admin)
  async getOrderStats() {
    try {
      const response = await api.get('/orders/stats');
      return response.data.data; // Extraire les données du wrapper ApiResponse
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des statistiques');
    }
  }
}

const orderService = new OrderService();
export default orderService;