import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';
import { Package, Clock, CheckCircle, XCircle, Truck, Eye, Download, Edit } from 'lucide-react';

const MyOrders = () => {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fonction pour obtenir l'icône selon le statut
  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'CONFIRMED':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'SHIPPED':
        return <Truck className="w-5 h-5 text-blue-600" />;
      case 'DELIVERED':
        return <Package className="w-5 h-5 text-green-700" />;
      case 'CANCELLED':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  // Fonction pour obtenir le texte du statut en français
  const getStatusText = (status) => {
    switch (status) {
      case 'PENDING':
        return 'En attente';
      case 'CONFIRMED':
        return 'Confirmée';
      case 'SHIPPED':
        return 'Expédiée';
      case 'DELIVERED':
        return 'Livrée';
      case 'CANCELLED':
        return 'Annulée';
      default:
        return 'Inconnu';
    }
  };

  // Fonction pour obtenir la couleur du badge selon le statut
  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800';
      case 'SHIPPED':
        return 'bg-blue-100 text-blue-800';
      case 'DELIVERED':
        return 'bg-green-200 text-green-900';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const downloadInvoice = async (order) => {
    try {
      // Générer une facture HTML simple et la convertir en téléchargement
      const invoiceContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Facture ${order.orderNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .order-info, .customer-info { margin-bottom: 20px; }
            .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .items-table th, .items-table td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            .items-table th { background-color: #f4f4f4; }
            .total { text-align: right; font-weight: bold; font-size: 18px; margin-top: 20px; }
            .company-info { margin-bottom: 30px; }
          </style>
        </head>
        <body>
          <div class="company-info">
            <h1>BigueShop</h1>
            <p>Commerce en ligne</p>
            <p>Email: contact@bigueshop.com</p>
          </div>
          
          <div class="header">
            <h2>FACTURE</h2>
            <p>N° ${order.orderNumber}</p>
            <p>Date: ${new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
          </div>

          <div class="customer-info">
            <h3>Informations client</h3>
            <p><strong>Nom:</strong> ${order.deliveryFirstName} ${order.deliveryLastName}</p>
            <p><strong>Adresse:</strong> ${order.deliveryAddress}</p>
            <p><strong>Ville:</strong> ${order.deliveryCity} ${order.deliveryPostalCode}</p>
            <p><strong>Pays:</strong> ${order.deliveryCountry}</p>
          </div>

          <div class="order-info">
            <h3>Détails de la commande</h3>
            <p><strong>Statut:</strong> ${getStatusText(order.status)}</p>
            <p><strong>Mode de paiement:</strong> ${order.paymentMethod === 'ESPECES' ? 'Paiement à la livraison' : 'Carte bancaire'}</p>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Prix unitaire</th>
                <th>Quantité</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.orderItems?.map(item => `
                <tr>
                  <td>
                    ${item.productName}
                    ${item.selectedColor ? `<br><small>Couleur: ${item.selectedColor}</small>` : ''}
                    ${item.selectedSize ? `<br><small>Taille: ${item.selectedSize}</small>` : ''}
                  </td>
                  <td>${item.price.toLocaleString()} FCFA</td>
                  <td>${item.quantity}</td>
                  <td>${(item.price * item.quantity).toLocaleString()} FCFA</td>
                </tr>
              `).join('') || ''}
            </tbody>
          </table>

          <div class="total">
            <p>Total: ${order.totalAmount?.toLocaleString() || 'N/A'} FCFA</p>
          </div>

          <div style="margin-top: 40px; text-align: center; color: #666;">
            <p>Merci pour votre commande !</p>
          </div>
        </body>
        </html>
      `;

      // Créer un blob avec le contenu HTML
      const blob = new Blob([invoiceContent], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      
      // Créer un lien de téléchargement
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `facture-${order.orderNumber}.html`;
      document.body.appendChild(a);
      a.click();
      
      // Nettoyer
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      alert('Erreur lors du téléchargement de la facture');
    }
  };

  // Charger les commandes au montage du composant
  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        
        // Utiliser le service mis à jour qui gère automatiquement les deux types d'utilisateurs
        const userOrders = await orderService.getUserOrders(isAuthenticated);
        
        setOrders(userOrders);
      } catch (error) {
        console.error('Erreur lors du chargement des commandes:', error);
        setError('Erreur lors du chargement des commandes');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [isAuthenticated, user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Erreur</h1>
            <p className="text-gray-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Mes commandes</h1>
          <p className="text-gray-600">
            Suivez l'état de vos commandes et leur progression
          </p>
        </div>

        {/* Liste des commandes */}
        {orders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Aucune commande</h2>
            <p className="text-gray-600 mb-6">Vous n'avez encore effectué aucune commande.</p>
            <a
              href="/products"
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Découvrir nos produits
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                {/* En-tête de la commande */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      Commande #{order.orderNumber}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Passée le {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-3 sm:mt-0">
                    {getStatusIcon(order.status)}
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                    {order.status === 'DELIVERED' && (
                      <button
                        onClick={() => downloadInvoice(order)}
                        className="ml-2 px-3 py-1 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-1"
                        title="Télécharger la facture"
                      >
                        <Download className="w-4 h-4" />
                        Facture
                      </button>
                    )}
                  </div>
                </div>

                {/* Détails de la commande */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4 border-t border-gray-100">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Total</p>
                    <p className="text-lg font-semibold text-primary-600">
                      {order.totalAmount?.toLocaleString() || 'N/A'} FCFA
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-gray-900">Mode de paiement</p>
                    <p className="text-sm text-gray-600">
                      {order.paymentMethod === 'ESPECES' ? 'Paiement à la livraison' : 'Carte bancaire'}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-900">Articles</p>
                    <p className="text-sm text-gray-600">
                      {order.orderItems?.length || 0} article(s)
                    </p>
                  </div>
                </div>

                {/* Adresse de livraison */}
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm font-medium text-gray-900 mb-2">Adresse de livraison</p>
                  <p className="text-sm text-gray-600">
                    {order.deliveryFirstName} {order.deliveryLastName}<br />
                    {order.deliveryAddress}<br />
                    {order.deliveryCity}, {order.deliveryPostalCode}<br />
                    {order.deliveryCountry}
                  </p>
                </div>

                {/* Articles de la commande */}
                {order.orderItems && order.orderItems.length > 0 && (
                  <div className="border-t border-gray-100 pt-4 mt-4">
                    <p className="text-sm font-medium text-gray-900 mb-3">Articles commandés</p>
                    <div className="space-y-2">
                      {order.orderItems.map((item, index) => (
                        <div key={index} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                            {(item.selectedColor || item.selectedSize) && (
                              <p className="text-xs text-gray-600">
                                {item.selectedColor && `Couleur: ${item.selectedColor}`}
                                {item.selectedColor && item.selectedSize && ' • '}
                                {item.selectedSize && `Taille: ${item.selectedSize}`}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">Qté: {item.quantity}</p>
                            <p className="text-sm font-medium text-gray-900">
                              {(item.price * item.quantity).toLocaleString()} FCFA
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="border-t border-gray-100 pt-4 mt-4 flex justify-between">
                  <div>
                    {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                      <button
                        onClick={() => window.location.href = `/edit-order/${order.id}`}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium mr-4"
                      >
                        <Edit className="w-4 h-4" />
                        Modifier la commande
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    Voir les détails
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;