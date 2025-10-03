import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, ShoppingBag, Trash2, ArrowLeft, Shield } from 'lucide-react';
import { useCart } from '../context/CartContext';
import productService from '../services/productService';

const Cart = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { 
    items, 
    totalItems, 
    totalPrice, 
    updateQuantity, 
    removeFromCart, 
    clearCart
  } = useCart();

  const [isClearing, setIsClearing] = useState(false);
  const [stockErrors, setStockErrors] = useState([]);
  const [isCheckingStock, setIsCheckingStock] = useState(false);

  // Mettre à jour le stock quand le panier s'ouvre


  const handleIncrement = (item) => {
    updateQuantity(item.id, item.quantity + 1, item.selectedColor, item.selectedSize);
    // Réinitialiser les erreurs quand l'utilisateur modifie les quantités
    if (stockErrors.length > 0) {
      setStockErrors([]);
    }
  };

  const handleDecrement = (item) => {
    if (item.quantity > 1) {
      updateQuantity(item.id, item.quantity - 1, item.selectedColor, item.selectedSize);
      // Réinitialiser les erreurs quand l'utilisateur modifie les quantités
      if (stockErrors.length > 0) {
        setStockErrors([]);
      }
    }
  };

  const handleRemoveItem = (item) => {
    removeFromCart(item.id, item.selectedColor, item.selectedSize);
    // Réinitialiser les erreurs quand l'utilisateur supprime un produit
    if (stockErrors.length > 0) {
      setStockErrors([]);
    }
  };

  const handleClearCart = async () => {
    setIsClearing(true);
    // Petite animation
    setTimeout(() => {
      clearCart();
      setIsClearing(false);
    }, 300);
  };

  // Fonction pour vérifier le stock avant de procéder au paiement
  const handleProceedToPayment = async () => {
    setIsCheckingStock(true);
    setStockErrors([]);
    
    const errors = [];
    
    for (const item of items) {
      try {
        const currentProduct = await productService.getProductById(item.id);
        if (currentProduct.stock < item.quantity) {
          errors.push({
            productName: item.name,
            requestedQuantity: item.quantity,
            availableStock: currentProduct.stock
          });
        }
      } catch (error) {
        errors.push({
          productName: item.name,
          error: `Impossible de vérifier le stock`
        });
      }
    }
    
    setIsCheckingStock(false);
    
    if (errors.length > 0) {
      setStockErrors(errors);
    } else {
      // Aucune erreur, procéder au checkout
      onClose();
      navigate('/checkout');
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity"
        onClick={onClose}
      />
      
      {/* Panel du panier */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Panier ({totalItems})
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Contenu */}
          <div className="flex-1 overflow-y-auto">
            {items.length === 0 ? (
              // Panier vide
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <ShoppingBag className="w-16 h-16 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Votre panier est vide
                </h3>
                <p className="text-gray-500 mb-6">
                  Découvrez nos produits et ajoutez-les à votre panier
                </p>
                <Link
                  to="/products"
                  onClick={onClose}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Continuer mes achats
                </Link>
              </div>
            ) : (
              // Items du panier
              <div className="p-4 space-y-4">
                {items.map((item, index) => (
                  <div key={`${item.id}-${item.selectedColor}-${item.selectedSize}`} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                    {/* Image */}
                    <div className="w-20 h-20 bg-white rounded-lg overflow-hidden flex-shrink-0">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Détails */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 truncate mb-1">
                        {item.name}
                      </h4>
                      
                      {/* Variantes */}
                      <div className="flex gap-2 text-sm text-gray-600 mb-2">
                        {item.selectedColor && (
                          <span>Couleur: {item.selectedColor}</span>
                        )}
                        {item.selectedSize && (
                          <span>• Taille: {item.selectedSize}</span>
                        )}
                      </div>

                      {/* Prix et contrôles */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {/* Contrôles de quantité */}
                          <div className="flex items-center border border-gray-300 rounded">
                            <button
                              onClick={() => handleDecrement(item)}
                              className="p-1 hover:bg-gray-100 transition-colors"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 py-1 text-sm min-w-[30px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleIncrement(item)}
                              className="p-1 hover:bg-gray-100 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          
                          {/* Prix */}
                          <span className="font-semibold text-primary-600">
                            {(item.price * item.quantity).toLocaleString()} FCFA
                          </span>
                        </div>

                        {/* Bouton supprimer */}
                        <button
                          onClick={() => handleRemoveItem(item)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Bouton vider le panier */}
                {items.length > 0 && (
                  <button
                    onClick={handleClearCart}
                    disabled={isClearing}
                    className="w-full text-red-600 hover:text-red-700 text-sm font-medium py-2 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                  >
                    {isClearing ? 'Suppression...' : 'Vider le panier'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Footer avec total et checkout */}
          {items.length > 0 && (
            <div className="border-t border-gray-200 p-4 space-y-4">
              {/* Total */}
              <div className="flex items-center justify-between text-lg font-semibold">
                <span>Total</span>
                <span className="text-primary-600">{totalPrice.toLocaleString()} FCFA</span>
              </div>

              {/* Affichage des erreurs de stock */}
              {stockErrors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-red-600" />
                    <h4 className="text-sm font-medium text-red-800">Problèmes de stock détectés</h4>
                  </div>
                  <div className="space-y-1">
                    {stockErrors.map((error, index) => (
                      <div key={index} className="text-xs text-red-700">
                        <span className="font-medium">{error.productName}</span>
                        {error.error ? (
                          <span>: {error.error}</span>
                        ) : (
                          <span>: Stock disponible {error.availableStock}, quantité demandée {error.requestedQuantity}</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-red-600 mt-2">
                    Veuillez ajuster les quantités avant de continuer.
                  </p>
                </div>
              )}

              {/* Boutons */}
              <div className="space-y-2">
                <button
                  onClick={handleProceedToPayment}
                  disabled={isCheckingStock}
                  className={`w-full py-3 px-4 rounded-lg font-semibold text-center transition-colors ${
                    stockErrors.length > 0 
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-primary-600 hover:bg-primary-700 text-white'
                  } disabled:opacity-50`}
                >
                  {isCheckingStock 
                    ? 'Vérification du stock...' 
                    : stockErrors.length > 0 
                      ? 'Vérifier à nouveau le stock'
                      : 'Procéder au paiement'
                  }
                </button>
                <Link
                  to="/products"
                  onClick={onClose}
                  className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 px-4 rounded-lg font-medium text-center block transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Continuer mes achats
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Cart;