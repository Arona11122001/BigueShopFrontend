import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';
import { Trash2, Plus, Minus, ShoppingCart, ArrowLeft } from 'lucide-react';

const EditOrder = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [stockErrors, setStockErrors] = useState({});


  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        const orderData = await orderService.getOrderById(orderId);
        
        // Vérifier que l'utilisateur peut modifier cette commande
        if (orderData.status !== 'PENDING' && orderData.status !== 'CONFIRMED') {
          setError('Cette commande ne peut plus être modifiée');
          return;
        }
        
        setOrder(orderData);
      } catch (error) {
        console.error('Erreur lors du chargement de la commande:', error);
        setError('Commande introuvable');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const updateQuantity = (itemIndex, newQuantity) => {
    if (newQuantity < 1) return;
    
    const item = order.orderItems[itemIndex];
    const product = item.product;
    
    // Vérifier le stock disponible
    if (product && product.stock < newQuantity) {
      setStockErrors(prev => ({
        ...prev,
        [itemIndex]: `Stock insuffisant. Stock disponible: ${product.stock}`
      }));
      return;
    }
    
    // Supprimer l'erreur de stock si elle existait
    setStockErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[itemIndex];
      return newErrors;
    });
    
    const updatedOrder = { ...order };
    updatedOrder.orderItems[itemIndex].quantity = newQuantity;
    
    // Recalculer le total
    const subtotal = updatedOrder.orderItems.reduce((sum, item) => 
      sum + (item.price * item.quantity), 0
    );
    updatedOrder.totalAmount = subtotal + (updatedOrder.deliveryFee || 0);
    
    setOrder(updatedOrder);
  };

  const removeItem = (itemIndex) => {
    const updatedOrder = { ...order };
    updatedOrder.orderItems.splice(itemIndex, 1);
    
    // Supprimer l'erreur de stock pour cet article
    setStockErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[itemIndex];
      // Réindexer les erreurs pour les articles suivants
      const reindexedErrors = {};
      Object.keys(newErrors).forEach(key => {
        const index = parseInt(key);
        if (index > itemIndex) {
          reindexedErrors[index - 1] = newErrors[key];
        } else {
          reindexedErrors[key] = newErrors[key];
        }
      });
      return reindexedErrors;
    });
    
    // Recalculer le total
    const subtotal = updatedOrder.orderItems.reduce((sum, item) => 
      sum + (item.price * item.quantity), 0
    );
    updatedOrder.totalAmount = subtotal + (updatedOrder.deliveryFee || 0);
    
    setOrder(updatedOrder);
  };



  const saveChanges = async () => {
    try {
      // Vérifier qu'il n'y a pas d'erreurs de stock
      if (Object.keys(stockErrors).length > 0) {
        alert('Veuillez corriger les erreurs de stock avant de sauvegarder');
        return;
      }
      
      setSaving(true);
      
      // Transformer les données au format attendu par le backend
      const updateData = {
        orderItems: order.orderItems.map(item => ({
          productId: item.product?.id || item.productId,
          quantity: item.quantity,
          price: item.price,
          selectedSize: item.selectedSize || null,
          selectedColor: item.selectedColor || null
        })),
        totalAmount: order.totalAmount
      };
      
      console.log('Données envoyées au backend:', updateData);
      
      await orderService.updateOrder(orderId, updateData);
      
      navigate('/my-orders');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      alert('Erreur lors de la sauvegarde des modifications');
    } finally {
      setSaving(false);
    }
  };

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
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Erreur</h1>
            <p className="text-gray-600 mb-4">{error}</p>
            <button 
              onClick={() => navigate('/my-orders')}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg"
            >
              Retour à mes commandes
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* En-tête */}
        <div className="mb-8">
          <button 
            onClick={() => navigate('/my-orders')}
            className="flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à mes commandes
          </button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Modifier la commande #{order.orderNumber}
          </h1>
          <p className="text-gray-600">
            Vous pouvez modifier les quantités ou supprimer des articles
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {/* Articles de la commande */}
          <div className="space-y-4">
            {order.orderItems.map((item, index) => (
              <div key={index} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{item.productName}</h3>
                  {(item.selectedColor || item.selectedSize) && (
                    <p className="text-sm text-gray-600">
                      {item.selectedColor && `Couleur: ${item.selectedColor}`}
                      {item.selectedColor && item.selectedSize && ' • '}
                      {item.selectedSize && `Taille: ${item.selectedSize}`}
                    </p>
                  )}
                  <p className="text-sm text-gray-600">Prix unitaire: {item.price.toLocaleString()} FCFA</p>
                  {item.product && item.product.stock && (
                    <p className="text-xs text-gray-500">Stock disponible: {item.product.stock}</p>
                  )}
                  
                  {/* Message d'erreur de stock */}
                  {stockErrors[index] && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                      <p className="flex items-center gap-1">
                        <span className="font-medium">⚠️ {stockErrors[index]}</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Contrôles de quantité */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(index, item.quantity - 1)}
                    className="p-1 rounded-full hover:bg-gray-100"
                    disabled={item.quantity <= 1}
                  >
                    <Minus className="w-4 h-4 text-gray-600" />
                  </button>
                  <span className="w-8 text-center font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(index, item.quantity + 1)}
                    className="p-1 rounded-full hover:bg-gray-100"
                  >
                    <Plus className="w-4 h-4 text-gray-600" />
                  </button>
                </div>

                {/* Prix total de l'article */}
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {(item.price * item.quantity).toLocaleString()} FCFA
                  </p>
                </div>

                {/* Bouton supprimer */}
                <button
                  onClick={() => removeItem(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full"
                  disabled={order.orderItems.length <= 1}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>



          {/* Résumé des totaux */}
          <div className="border-t border-gray-200 mt-6 pt-6">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Sous-total</span>
                <span className="font-semibold">
                  {order.orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0).toLocaleString()} FCFA
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Frais de livraison</span>
                <span className="font-semibold">{(order.deliveryFee || 0).toLocaleString()} FCFA</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total</span>
                <span className="text-primary-600">{order.totalAmount.toLocaleString()} FCFA</span>
              </div>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex gap-4 mt-6">
            <button
              onClick={() => navigate('/my-orders')}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              onClick={saveChanges}
              disabled={saving || order.orderItems.length === 0 || Object.keys(stockErrors).length > 0}
              className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <ShoppingCart className="w-4 h-4" />
              )}
              {saving ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditOrder;