import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Truck, Shield, MapPin, User, Mail, Phone } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';
import cartService from '../services/cartService';
import productService from '../services/productService';

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  // Données du formulaire
  const [shippingData, setShippingData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Sénégal'
  });

  const [selectedZone, setSelectedZone] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery'); // Par défaut : paiement à la livraison
  
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: ''
  });

  const [billingData, setBillingData] = useState({
    sameAsShipping: true,
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Sénégal'
  });

  // Définition des zones de livraison
  const deliveryZones = [
    { id: 1, name: 'Zone 1 - Centre ville', cost: 2000 },
    { id: 2, name: 'Zone 2 - Proche banlieue', cost: 2500 },
    { id: 3, name: 'Zone 3 - Banlieue', cost: 3000 },
    { id: 4, name: 'Zone 4 - Périphérie', cost: 3500 },
    { id: 5, name: 'Zone 5 - Région éloignée', cost: 4000 },
    { id: 6, name: 'Zone 6 - Région très éloignée', cost: 4500 }
  ];

  // Nouveau calcul sans TVA et avec frais de livraison par zones
  const currentZone = deliveryZones.find(zone => zone.id === selectedZone);
  const shippingCost = currentZone ? currentZone.cost : 2000;
  const finalTotal = totalPrice + shippingCost; // Suppression de la TVA



  // Rediriger si le panier est vide
  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Votre panier est vide
          </h2>
          <p className="text-gray-600 mb-6">
            Ajoutez des articles à votre panier avant de procéder au paiement.
          </p>
          <Link
            to="/products"
            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Découvrir nos produits
          </Link>
        </div>
      </div>
    );
  }

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // Préparer les données de la commande selon le format attendu par le backend
      const orderData = {
        paymentMethod: paymentMethod === 'cash_on_delivery' ? 'ESPECES' : 'CARTE_BANCAIRE',
        deliveryFirstName: shippingData.firstName,
        deliveryLastName: shippingData.lastName,
        deliveryAddress: shippingData.address,
        deliveryCity: shippingData.city,
        deliveryPostalCode: shippingData.postalCode,
        deliveryCountry: shippingData.country,
        deliveryPhoneNumber: shippingData.phone,
        deliveryEmail: shippingData.email,
        customerNotes: `Commande créée depuis le site web. Mode de paiement: ${paymentMethod === 'cash_on_delivery' ? 'Paiement à la livraison' : 'Carte bancaire'}. Articles: ${items.length} produit(s) pour un total de ${totalPrice.toLocaleString()} FCFA. Zone de livraison: ${currentZone?.name}. Frais de livraison: ${shippingCost.toLocaleString()} FCFA.`,
        deliveryFee: shippingCost,
        deliveryZone: currentZone?.name,
        // Ajouter les items directement pour les utilisateurs anonymes
        items: items.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price,
          selectedSize: item.selectedSize || null,
          selectedColor: item.selectedColor || null
        }))
      };

      console.log('Création de la commande avec les données:', orderData);
      console.log('Items dans orderData:', orderData.items);
      console.log('Nombre d\'items:', orderData.items ? orderData.items.length : 0);
      console.log('JSON envoyé au backend:', JSON.stringify(orderData, null, 2));

      // Validation côté frontend : vérifier si tous les articles sont encore disponibles
      // (Cette vérification sera aussi faite côté backend)
      for (const item of items) {
        if (item.quantity > item.maxQuantity) {
          throw new Error(`La quantité demandée pour ${item.name} (${item.quantity}) dépasse le stock disponible (${item.maxQuantity}).`);
        }
      }

      // Créer la commande via l'API
      const createdOrder = await orderService.createOrder(orderData);
      console.log('Commande créée avec succès:', createdOrder);
      
      // Vider le panier
      clearCart();
      
      // Rediriger vers la page de confirmation avec le vrai numéro de commande
      navigate('/order-confirmation', { 
        state: { 
          orderNumber: createdOrder.orderNumber || `BG${Date.now()}`,
          total: finalTotal,
          orderData: createdOrder
        } 
      });

    } catch (error) {
      console.error('Erreur lors du paiement:', error);
      
      let errorMessage = 'Erreur lors du traitement du paiement. Veuillez réessayer.';
      
      // Gestion spécifique des erreurs de stock
      if (error.message && error.message.includes('Stock insuffisant')) {
        errorMessage = `${error.message}. Veuillez ajuster les quantités dans votre panier.`;
      } else if (error.message && error.message.includes('stock')) {
        errorMessage = 'Certains articles de votre panier ne sont plus disponibles en quantité suffisante. Veuillez vérifier votre panier.';
      }
      
      alert(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleInputChange = (section, field, value) => {
    if (section === 'shipping') {
      setShippingData(prev => ({ ...prev, [field]: value }));
    } else if (section === 'payment') {
      setPaymentData(prev => ({ ...prev, [field]: value }));
    } else if (section === 'billing') {
      setBillingData(prev => ({ ...prev, [field]: value }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Link 
              to="/cart"
              className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Retour au panier
            </Link>
            <div className="h-6 w-px bg-gray-300"></div>
            <h1 className="text-2xl font-bold text-gray-900">Finaliser la commande</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulaire de commande */}
          <div className="lg:col-span-2">
            {/* Indicateur d'étapes */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex items-center justify-between">
                <div className={`flex items-center ${step >= 1 ? 'text-primary-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>
                    1
                  </div>
                  <span className="ml-2 font-medium">Livraison</span>
                </div>
                <div className={`w-20 h-px ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
                <div className={`flex items-center ${step >= 2 ? 'text-primary-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>
                    2
                  </div>
                  <span className="ml-2 font-medium">Paiement</span>
                </div>
              </div>
            </div>



            {/* Étape 1: Informations de livraison */}
            {step === 1 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Truck className="w-6 h-6 text-primary-600" />
                  <h2 className="text-xl font-semibold text-gray-900">
                    Informations de livraison
                  </h2>
                </div>

                <form onSubmit={handleShippingSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Prénom *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingData.firstName}
                        onChange={(e) => handleInputChange('shipping', 'firstName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nom *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingData.lastName}
                        onChange={(e) => handleInputChange('shipping', 'lastName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={shippingData.email}
                        onChange={(e) => handleInputChange('shipping', 'email', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Téléphone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={shippingData.phone}
                        onChange={(e) => handleInputChange('shipping', 'phone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Adresse *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingData.address}
                      onChange={(e) => handleInputChange('shipping', 'address', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ville *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingData.city}
                        onChange={(e) => handleInputChange('shipping', 'city', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Code postal *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingData.postalCode}
                        onChange={(e) => handleInputChange('shipping', 'postalCode', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pays *
                      </label>
                      <select
                        value={shippingData.country}
                        onChange={(e) => handleInputChange('shipping', 'country', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="Sénégal">Sénégal</option>
                        <option value="Mali">Mali</option>
                        <option value="Burkina Faso">Burkina Faso</option>
                        <option value="Côte d'Ivoire">Côte d'Ivoire</option>
                        <option value="France">France</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors"
                  >
                    Continuer vers le paiement
                  </button>
                </form>
              </div>
            )}

            {/* Étape 2: Paiement */}
            {step === 2 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center gap-3 mb-6">
                  <CreditCard className="w-6 h-6 text-primary-600" />
                  <h2 className="text-xl font-semibold text-gray-900">
                    Informations de paiement
                  </h2>
                </div>

                <form onSubmit={handlePaymentSubmit} className="space-y-6">
                  {/* Sélection du mode de paiement */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Mode de paiement *
                    </label>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <input
                          type="radio"
                          id="cash_on_delivery"
                          name="paymentMethod"
                          value="cash_on_delivery"
                          checked={paymentMethod === 'cash_on_delivery'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                        />
                        <label htmlFor="cash_on_delivery" className="ml-3 text-sm text-gray-700">
                          <div className="flex items-center">
                            <Truck className="h-5 w-5 text-gray-500 mr-2" />
                            Paiement à la livraison (Recommandé)
                          </div>
                          <p className="text-xs text-gray-500 ml-7">Payez en espèces lors de la réception</p>
                        </label>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          type="radio"
                          id="credit_card"
                          name="paymentMethod"
                          value="credit_card"
                          checked={paymentMethod === 'credit_card'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                        />
                        <label htmlFor="credit_card" className="ml-3 text-sm text-gray-700">
                          <div className="flex items-center">
                            <CreditCard className="h-5 w-5 text-gray-500 mr-2" />
                            Carte bancaire
                          </div>
                          <p className="text-xs text-gray-500 ml-7">Visa, Mastercard, etc.</p>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Champs de carte bancaire (affichés seulement si carte sélectionnée) */}
                  {paymentMethod === 'credit_card' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Numéro de carte *
                        </label>
                    <input
                      type="text"
                      required
                      placeholder="1234 5678 9012 3456"
                      value={paymentData.cardNumber}
                      onChange={(e) => handleInputChange('payment', 'cardNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date d'expiration *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="MM/AA"
                        value={paymentData.expiryDate}
                        onChange={(e) => handleInputChange('payment', 'expiryDate', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        CVV *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="123"
                        value={paymentData.cvv}
                        onChange={(e) => handleInputChange('payment', 'cvv', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom sur la carte *
                    </label>
                    <input
                      type="text"
                      required
                      value={paymentData.cardName}
                      onChange={(e) => handleInputChange('payment', 'cardName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-green-600" />
                        <span className="text-sm text-gray-600">
                          Vos informations de paiement sont sécurisées et cryptées
                        </span>
                      </div>
                    </>
                  )}

                  {/* Informations de sécurité pour paiement à la livraison */}
                  {paymentMethod === 'cash_on_delivery' && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Truck className="w-5 h-5 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">
                          Paiement à la livraison
                        </span>
                      </div>
                      <p className="text-sm text-blue-700">
                        Vous payerez en espèces lors de la réception de votre commande. 
                        Assurez-vous d'avoir la somme exacte de {finalTotal.toLocaleString()} FCFA.
                      </p>
                    </div>
                  )}

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 px-4 rounded-lg font-medium transition-colors"
                    >
                      Retour
                    </button>
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white py-3 px-4 rounded-lg font-semibold transition-colors"
                    >
                      {isProcessing ? 'Traitement...' : `Payer ${finalTotal.toLocaleString()} FCFA`}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Résumé de commande */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">
                Résumé de commande
              </h3>

              {/* Articles */}
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={`${item.id}-${item.selectedColor}-${item.selectedSize}`} className="flex gap-3">
                    <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 text-sm line-clamp-2">
                        {item.name}
                      </h4>
                      <div className="text-xs text-gray-600">
                        {item.selectedColor} • {item.selectedSize}
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-gray-600">Qté: {item.quantity}</span>
                        <span className="font-medium text-primary-600">
                          {(item.price * item.quantity).toLocaleString()} FCFA
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totaux */}
              <div className="space-y-3 pt-6 border-t border-gray-200">
                <div className="flex justify-between text-gray-600">
                  <span>Sous-total</span>
                  <span>{totalPrice.toLocaleString()} FCFA</span>
                </div>
                
                {/* Sélection de zone de livraison */}
                <div className="pb-3 border-b border-gray-100">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zone de livraison
                  </label>
                  <select
                    value={selectedZone}
                    onChange={(e) => setSelectedZone(parseInt(e.target.value))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  >
                    {deliveryZones.map(zone => (
                      <option key={zone.id} value={zone.id}>
                        {zone.name} - {zone.cost.toLocaleString()} FCFA
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex justify-between text-gray-600">
                  <span>Frais de livraison</span>
                  <span>{shippingCost.toLocaleString()} FCFA</span>
                </div>

                <div className="flex justify-between text-lg font-semibold text-gray-900 pt-3 border-t border-gray-200">
                  <span>Total</span>
                  <span className="text-primary-600">{finalTotal.toLocaleString()} FCFA</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;