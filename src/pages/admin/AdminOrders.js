import React, { useState, useEffect } from 'react';
import { Search, Eye, Package, Truck, CheckCircle, XCircle, Clock, Filter, Download } from 'lucide-react';
import orderService from '../../services/orderService';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Données simulées pour les commandes
  const mockOrders = [
    {
      id: 'CMD-001',
      orderNumber: 'BG-2024-001',
      customer: {
        firstName: 'Aminata',
        lastName: 'Diallo',
        email: 'aminata.diallo@email.com',
        phone: '+221 77 123 45 67'
      },
      status: 'pending',
      totalAmount: 45000,
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
      shippingAddress: {
        street: '15 Rue de la République',
        city: 'Dakar',
        postalCode: '10000',
        country: 'Sénégal'
      },
      items: [
        {
          id: 1,
          productName: 'Robe Wax Traditionnelle',
          price: 25000,
          quantity: 1,
          imageUrl: '/api/placeholder/60/60'
        },
        {
          id: 2,
          productName: 'Collier en Perles',
          price: 20000,
          quantity: 1,
          imageUrl: '/api/placeholder/60/60'
        }
      ]
    },
    {
      id: 'CMD-002',
      orderNumber: 'BG-2024-002',
      customer: {
        firstName: 'Mamadou',
        lastName: 'Sow',
        email: 'mamadou.sow@email.com',
        phone: '+221 76 987 65 43'
      },
      status: 'confirmed',
      totalAmount: 67500,
      createdAt: '2024-01-15T09:15:00Z',
      updatedAt: '2024-01-15T11:20:00Z',
      shippingAddress: {
        street: '23 Avenue Cheikh Anta Diop',
        city: 'Thiès',
        postalCode: '21000',
        country: 'Sénégal'
      },
      items: [
        {
          id: 3,
          productName: 'Boubou Brodé',
          price: 45000,
          quantity: 1,
          imageUrl: '/api/placeholder/60/60'
        },
        {
          id: 4,
          productName: 'Babouches Cuir',
          price: 22500,
          quantity: 1,
          imageUrl: '/api/placeholder/60/60'
        }
      ]
    },
    {
      id: 'CMD-003',
      orderNumber: 'BG-2024-003',
      customer: {
        firstName: 'Fatou',
        lastName: 'Ndiaye',
        email: 'fatou.ndiaye@email.com',
        phone: '+221 78 456 78 90'
      },
      status: 'shipped',
      totalAmount: 23000,
      createdAt: '2024-01-14T16:45:00Z',
      updatedAt: '2024-01-15T08:30:00Z',
      shippingAddress: {
        street: '7 Rue Félix Faure',
        city: 'Saint-Louis',
        postalCode: '30000',
        country: 'Sénégal'
      },
      items: [
        {
          id: 5,
          productName: 'Sac à Main Cuir',
          price: 23000,
          quantity: 1,
          imageUrl: '/api/placeholder/60/60'
        }
      ]
    },
    {
      id: 'CMD-004',
      orderNumber: 'BG-2024-004',
      customer: {
        firstName: 'Cheikh',
        lastName: 'Ba',
        email: 'cheikh.ba@email.com',
        phone: '+221 77 234 56 78'
      },
      status: 'delivered',
      totalAmount: 89000,
      createdAt: '2024-01-14T14:20:00Z',
      updatedAt: '2024-01-15T12:00:00Z',
      shippingAddress: {
        street: '45 Boulevard du Centenaire',
        city: 'Kaolack',
        postalCode: '22000',
        country: 'Sénégal'
      },
      items: [
        {
          id: 6,
          productName: 'Ensemble Complet Wax',
          price: 65000,
          quantity: 1,
          imageUrl: '/api/placeholder/60/60'
        },
        {
          id: 7,
          productName: 'Bracelet Artisanal',
          price: 24000,
          quantity: 1,
          imageUrl: '/api/placeholder/60/60'
        }
      ]
    },
    {
      id: 'CMD-005',
      orderNumber: 'BG-2024-005',
      customer: {
        firstName: 'Awa',
        lastName: 'Sarr',
        email: 'awa.sarr@email.com',
        phone: '+221 76 345 67 89'
      },
      status: 'cancelled',
      totalAmount: 34500,
      createdAt: '2024-01-13T11:10:00Z',
      updatedAt: '2024-01-14T09:15:00Z',
      shippingAddress: {
        street: '12 Rue Joris',
        city: 'Ziguinchor',
        postalCode: '27000',
        country: 'Sénégal'
      },
      items: [
        {
          id: 8,
          productName: 'Écharpe Tissée',
          price: 15000,
          quantity: 1,
          imageUrl: '/api/placeholder/60/60'
        },
        {
          id: 9,
          productName: 'Sandales Traditionnelles',
          price: 19500,
          quantity: 1,
          imageUrl: '/api/placeholder/60/60'
        }
      ]
    }
  ];

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getAllOrders();
      setOrders(data);
    } catch (error) {
      console.error('Erreur lors du chargement des commandes:', error);
      // En cas d'erreur, utiliser les données simulées pour l'instant
      setOrders(mockOrders);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${order.customer.firstName} ${order.customer.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    const matchesDate = () => {
      if (dateFilter === 'all') return true;
      const orderDate = new Date(order.createdAt);
      const now = new Date();
      
      switch (dateFilter) {
        case 'today':
          return orderDate.toDateString() === now.toDateString();
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return orderDate >= weekAgo;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return orderDate >= monthAgo;
        default:
          return true;
      }
    };
    
    return matchesSearch && matchesStatus && matchesDate();
  });

  const getStatusColor = (status) => {
    const colors = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'CONFIRMED': 'bg-blue-100 text-blue-800',
      'PROCESSING': 'bg-orange-100 text-orange-800',
      'READY': 'bg-indigo-100 text-indigo-800',
      'DELIVERED': 'bg-green-100 text-green-800',
      'CANCELLED': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      'PENDING': 'En attente',
      'CONFIRMED': 'Confirmée',
      'PROCESSING': 'En préparation',
      'READY': 'Prêt à livrer',
      'DELIVERED': 'Livrée',
      'CANCELLED': 'Annulée'
    };
    return texts[status] || status;
  };

  const getStatusIcon = (status) => {
    const icons = {
      'PENDING': Clock,
      'CONFIRMED': CheckCircle,
      'PROCESSING': Package,
      'READY': Truck,
      'DELIVERED': CheckCircle,
      'CANCELLED': XCircle
    };
    return icons[status] || Clock;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      // Recharger les données pour avoir la version à jour du backend
      loadOrders();
      alert('Statut mis à jour avec succès');
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      alert('Erreur lors de la mise à jour du statut de la commande: ' + error.message);
    }
  };

  const showOrderDetails = (order) => {
    setSelectedOrder(order);
    setShowDetailModal(true);
  };

  const exportOrders = () => {
    // Simulation de l'export
    const csvContent = [
      ['Numéro', 'Client', 'Email', 'Statut', 'Total', 'Date'].join(','),
      ...filteredOrders.map(order => [
        order.orderNumber,
        `${order.customer.firstName} ${order.customer.lastName}`,
        order.customer.email,
        getStatusText(order.status),
        `${order.totalAmount} FCFA`,
        new Date(order.createdAt).toLocaleDateString('fr-FR')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commandes-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des commandes</h1>
          <p className="text-gray-600">{orders.length} commandes au total</p>
        </div>
        <button
          onClick={exportOrders}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download className="w-5 h-5" />
          Exporter CSV
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white p-6 rounded-xl border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher une commande..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">Tous les statuts</option>
            <option value="PENDING">En attente</option>
            <option value="CONFIRMED">Confirmées</option>
            <option value="PROCESSING">En préparation</option>
            <option value="READY">Prêtes à livrer</option>
            <option value="DELIVERED">Livrées</option>
            <option value="CANCELLED">Annulées</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">Toutes les dates</option>
            <option value="today">Aujourd'hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
          </select>

          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            Plus de filtres
          </button>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { status: 'PENDING', label: 'En attente', color: 'yellow' },
          { status: 'CONFIRMED', label: 'Confirmées', color: 'blue' },
          { status: 'PROCESSING', label: 'En préparation', color: 'orange' },
          { status: 'READY', label: 'Prêtes à livrer', color: 'indigo' },
          { status: 'DELIVERED', label: 'Livrées', color: 'green' },
          { status: 'CANCELLED', label: 'Annulées', color: 'red' }
        ].map(({ status, label, color }) => {
          const count = orders.filter(order => order.status === status).length;
          const Icon = getStatusIcon(status);
          
          return (
            <div key={status} className="bg-white p-4 rounded-xl border border-gray-200">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-${color}-100`}>
                  <Icon className={`w-5 h-5 text-${color}-600`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                  <p className="text-sm text-gray-600">{label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Liste des commandes */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Commande
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {order.orderNumber}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.items.length} article{order.items.length > 1 ? 's' : ''}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {order.customer.firstName} {order.customer.lastName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.customer.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className={`text-xs font-medium rounded-full px-2.5 py-0.5 border-0 focus:ring-2 focus:ring-primary-500 ${getStatusColor(order.status)}`}
                    >
                      <option value="PENDING">En attente</option>
                      <option value="CONFIRMED">Confirmée</option>
                      <option value="DELIVERED">Livrée</option>
                      <option value="CANCELLED">Annulée</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900">
                      {order.totalAmount.toLocaleString()} FCFA
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleTimeString('fr-FR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => showOrderDetails(order)}
                      className="text-primary-600 hover:text-primary-900 p-1 hover:bg-primary-50 rounded transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <Package className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune commande trouvée</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                ? 'Essayez de modifier vos filtres de recherche.'
                : 'Les commandes apparaîtront ici une fois créées.'}
            </p>
          </div>
        )}
      </div>

      {/* Modal de détails de commande */}
      {showDetailModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Commande {selectedOrder.orderNumber}
                </h2>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Informations client */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Informations client</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Nom complet</p>
                      <p className="text-sm text-gray-900">
                        {selectedOrder.customer.firstName} {selectedOrder.customer.lastName}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Email</p>
                      <p className="text-sm text-gray-900">{selectedOrder.customer.email}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Téléphone</p>
                      <p className="text-sm text-gray-900">{selectedOrder.customer.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Statut</p>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedOrder.status)}`}>
                        {getStatusText(selectedOrder.status)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Adresse de livraison */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Adresse de livraison</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-900">
                    {selectedOrder.shippingAddress.street}<br />
                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}<br />
                    {selectedOrder.shippingAddress.country}
                  </p>
                </div>
              </div>

              {/* Articles commandés */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Articles commandés</h3>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className={`p-4 flex items-center gap-4 ${index > 0 ? 'border-t border-gray-200' : ''}`}>
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.productName}</p>
                        <p className="text-sm text-gray-600">Quantité: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {(item.price * item.quantity).toLocaleString()} FCFA
                        </p>
                        <p className="text-sm text-gray-600">
                          {item.price.toLocaleString()} FCFA / unité
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Résumé de la commande */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Résumé</h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Sous-total</span>
                    <span className="text-sm text-gray-900">
                      {selectedOrder.totalAmount.toLocaleString()} FCFA
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Livraison</span>
                    <span className="text-sm text-gray-900">Gratuite</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-900">Total</span>
                      <span className="font-bold text-gray-900">
                        {selectedOrder.totalAmount.toLocaleString()} FCFA
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dates importantes */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Historique</h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Commande créée</span>
                    <span className="text-gray-900">
                      {new Date(selectedOrder.createdAt).toLocaleString('fr-FR')}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Dernière mise à jour</span>
                    <span className="text-gray-900">
                      {new Date(selectedOrder.updatedAt).toLocaleString('fr-FR')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;