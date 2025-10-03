import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartPage = () => {
  const { 
    items, 
    totalItems, 
    totalPrice, 
    updateQuantity, 
    removeFromCart, 
    clearCart 
  } = useCart();

  const [selectedZone, setSelectedZone] = React.useState(1);

  // Définition des zones de livraison
  const deliveryZones = [
    { id: 1, name: 'Zone 1 - Centre ville', cost: 2000 },
    { id: 2, name: 'Zone 2 - Proche banlieue', cost: 2500 },
    { id: 3, name: 'Zone 3 - Banlieue', cost: 3000 },
    { id: 4, name: 'Zone 4 - Périphérie', cost: 3500 },
    { id: 5, name: 'Zone 5 - Région éloignée', cost: 4000 },
    { id: 6, name: 'Zone 6 - Région très éloignée', cost: 4500 }
  ];

  const handleQuantityChange = (item, newQuantity) => {
    updateQuantity(item.id, newQuantity, item.selectedColor, item.selectedSize);
  };

  const handleRemoveItem = (item) => {
    removeFromCart(item.id, item.selectedColor, item.selectedSize);
  };

  // Nouveau calcul sans TVA et avec frais de livraison par zones
  const currentZone = deliveryZones.find(zone => zone.id === selectedZone);
  const shippingCost = currentZone ? currentZone.cost : 2000;
  const finalTotal = totalPrice + shippingCost;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Link 
              to="/products"
              className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Continuer mes achats
            </Link>
            <div className="h-6 w-px bg-gray-300"></div>
            <h1 className="text-2xl font-bold text-gray-900">
              Panier ({totalItems} article{totalItems > 1 ? 's' : ''})
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {items.length === 0 ? (
          // Panier vide
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Votre panier est vide
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Découvrez notre collection de vêtements africains authentiques et ajoutez vos articles préférés à votre panier.
            </p>
            <Link
              to="/products"
              className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors inline-block"
            >
              Découvrir nos produits
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Liste des articles */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Articles dans votre panier
                  </h2>
                  <button
                    onClick={clearCart}
                    className="text-red-600 hover:text-red-700 text-sm font-medium py-2 px-4 hover:bg-red-50 rounded transition-colors"
                  >
                    Vider le panier
                  </button>
                </div>

                <div className="space-y-6">
                  {items.map((item) => (
                    <div key={`${item.id}-${item.selectedColor}-${item.selectedSize}`} className="flex gap-6 pb-6 border-b border-gray-200 last:border-b-0 last:pb-0">
                      {/* Image */}
                      <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img 
                          src={item.image} 
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Détails */}
                      <div className="flex-1 min-w-0">
                        <Link 
                          to={`/products/${item.id}`}
                          className="font-semibold text-gray-900 hover:text-primary-600 transition-colors block mb-2"
                        >
                          {item.name}
                        </Link>
                        
                        {/* Variantes */}
                        <div className="flex gap-4 text-sm text-gray-600 mb-4">
                          {item.selectedColor && (
                            <span>Couleur: {item.selectedColor}</span>
                          )}
                          {item.selectedSize && (
                            <span>Taille: {item.selectedSize}</span>
                          )}
                        </div>

                        {/* Prix et contrôles */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            {/* Contrôles de quantité */}
                            <div className="flex items-center border border-gray-300 rounded-lg">
                              <button
                                onClick={() => handleQuantityChange(item, item.quantity - 1)}
                                className="p-2 hover:bg-gray-50 transition-colors"
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="px-4 py-2 text-sm min-w-[60px] text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => handleQuantityChange(item, item.quantity + 1)}
                                className="p-2 hover:bg-gray-50 transition-colors"
                                disabled={item.quantity >= item.maxQuantity}
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                            
                            {/* Prix unitaire */}
                            <div className="text-sm text-gray-600">
                              {item.price.toFixed(2)}€ / unité
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            {/* Prix total */}
                            <span className="text-lg font-semibold text-primary-600">
                              {(item.price * item.quantity).toFixed(2)}€
                            </span>
                            
                            {/* Bouton supprimer */}
                            <button
                              onClick={() => handleRemoveItem(item)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Supprimer cet article"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Résumé de commande */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">
                  Résumé de commande
                </h3>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Sous-total ({totalItems} articles)</span>
                    <span>{totalPrice.toLocaleString()} FCFA</span>
                  </div>
                  
                  {/* Sélection de zone de livraison */}
                  <div className="border-t pt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Zone de livraison
                    </label>
                    <select
                      value={selectedZone}
                      onChange={(e) => setSelectedZone(parseInt(e.target.value))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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

                  <div className="border-t pt-4">
                    <div className="flex justify-between text-lg font-semibold text-gray-900">
                      <span>Total</span>
                      <span className="text-primary-600">{finalTotal.toLocaleString()} FCFA</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 px-4 rounded-lg font-semibold text-center block transition-colors mb-4"
                >
                  Procéder au paiement
                </Link>

                <Link
                  to="/products"
                  className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 px-4 rounded-lg font-medium text-center block transition-colors"
                >
                  Continuer mes achats
                </Link>

                {/* Informations de livraison */}
                <div className="mt-6 pt-6 border-t border-gray-200 text-sm text-gray-600 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Livraison sous 48h</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Retour gratuit sous 30 jours</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Paiement 100% sécurisé</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;