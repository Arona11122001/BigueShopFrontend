import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Package, Truck, Mail, ArrowRight, MapPin, CreditCard, Phone, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const OrderConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { orderNumber, total, orderData } = location.state || {};

  useEffect(() => {
    // Rediriger si pas de données de commande
    if (!orderNumber) {
      navigate('/', { replace: true });
      return;
    }

    // Sauvegarder la commande pour les utilisateurs anonymes
    if (!isAuthenticated && orderNumber) {
      const anonymousOrders = JSON.parse(localStorage.getItem('anonymousOrders') || '[]');
      
      // Vérifier si la commande n'est pas déjà sauvegardée
      const exists = anonymousOrders.some(order => order.orderNumber === orderNumber);
      
      if (!exists) {
        anonymousOrders.push({
          orderNumber: orderNumber,
          total: total,
          createdAt: new Date().toISOString()
        });
        
        localStorage.setItem('anonymousOrders', JSON.stringify(anonymousOrders));
      }
    }
  }, [orderNumber, navigate, isAuthenticated, total]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* Confirmation principale */}
        <div className="bg-white rounded-lg shadow-sm p-8 text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Commande confirmée !
          </h1>
          
          <p className="text-lg text-gray-600 mb-6">
            Merci pour votre commande. Votre paiement a été traité avec succès.
          </p>

          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              <div>
                <span className="text-sm text-gray-600">Numéro de commande</span>
                <p className="font-semibold text-gray-900 text-lg">#{orderNumber}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Total payé</span>
                <p className="font-semibold text-primary-600 text-lg">{total?.toLocaleString() || 0} FCFA</p>
              </div>
            </div>
          </div>

          <p className="text-gray-600 mb-4">
            Vous recevrez un email de confirmation avec les détails de votre commande et les informations de suivi.
          </p>

          {/* Détails de livraison et paiement */}
          {orderData && (
            <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
              <h3 className="font-semibold text-gray-900 mb-3">Résumé de votre commande</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Mode de paiement:</span>
                  <p className="font-medium">
                    {orderData.paymentMethod === 'ESPECES' ? 'Paiement à la livraison' : 'Carte bancaire'}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Livraison à:</span>
                  <p className="font-medium">
                    {orderData.deliveryFirstName} {orderData.deliveryLastName}
                  </p>
                  <p className="text-gray-600">{orderData.deliveryAddress}</p>
                  <p className="text-gray-600">{orderData.deliveryCity}, {orderData.deliveryCountry}</p>
                </div>
              </div>
              
              {orderData.paymentMethod === 'ESPECES' && (
                <div className="mt-4 p-3 bg-amber-100 rounded-lg">
                  <div className="flex items-center gap-2 text-amber-800">
                    <CreditCard className="w-4 h-4" />
                    <span className="font-medium">Important:</span>
                  </div>
                  <p className="text-amber-700 text-sm mt-1">
                    Préparez {total?.toLocaleString() || 0} FCFA en espèces pour le paiement à la livraison.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/products"
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              Continuer mes achats
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/my-orders"
              className="border border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Suivre ma commande
            </Link>
          </div>
        </div>

        {/* Étapes suivantes */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Que se passe-t-il maintenant ?
          </h2>

          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Confirmation par email
                </h3>
                <p className="text-gray-600 text-sm">
                  Vous recevrez un email de confirmation avec tous les détails de votre commande dans les prochaines minutes.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Package className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Préparation de commande
                </h3>
                <p className="text-gray-600 text-sm">
                  Nos artisans commencent immédiatement la préparation de votre commande. Cela peut prendre 24-48h.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Truck className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Expédition et livraison
                </h3>
                <p className="text-gray-600 text-sm">
                  Votre commande sera expédiée dans les 2-3 jours ouvrables. Vous recevrez un numéro de suivi par email.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Informations de contact */}
        <div className="bg-primary-50 rounded-lg p-6 mt-8">
          <h3 className="font-semibold text-gray-900 mb-2">
            Besoin d'aide ?
          </h3>
          <p className="text-gray-600 text-sm mb-4">
            Notre équipe de support client est disponible pour répondre à toutes vos questions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a 
              href="mailto:support@bigueshop.com"
              className="text-primary-600 hover:text-primary-700 font-medium text-sm"
            >
              support@bigueshop.com
            </a>
            <a 
              href="tel:+221123456789"
              className="text-primary-600 hover:text-primary-700 font-medium text-sm"
            >
              +221 12 345 67 89
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;