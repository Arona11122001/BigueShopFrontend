import React, { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

// Actions du panier
const CART_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  LOAD_CART: 'LOAD_CART'
};

// Reducer du panier
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM: {
      const { product, quantity, selectedColor, selectedSize } = action.payload;
      const existingItemIndex = state.items.findIndex(
        item => 
          item.id === product.id && 
          item.selectedColor === selectedColor && 
          item.selectedSize === selectedSize
      );

      if (existingItemIndex > -1) {
        // Item existe déjà, mettre à jour la quantité
        const updatedItems = [...state.items];
        updatedItems[existingItemIndex].quantity += quantity;
        return {
          ...state,
          items: updatedItems,
          totalItems: state.totalItems + quantity,
          totalPrice: state.totalPrice + (product.price * quantity)
        };
      } else {
        // Nouvel item
        const newItem = {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.images ? product.images[0] : product.image,
          selectedColor,
          selectedSize,
          quantity,
          maxQuantity: product.stock || 99
        };

        return {
          ...state,
          items: [...state.items, newItem],
          totalItems: state.totalItems + quantity,
          totalPrice: state.totalPrice + (product.price * quantity)
        };
      }
    }

    case CART_ACTIONS.REMOVE_ITEM: {
      const { itemId, selectedColor, selectedSize } = action.payload;
      const itemToRemove = state.items.find(
        item => 
          item.id === itemId && 
          item.selectedColor === selectedColor && 
          item.selectedSize === selectedSize
      );

      if (!itemToRemove) return state;

      const updatedItems = state.items.filter(
        item => 
          !(item.id === itemId && 
            item.selectedColor === selectedColor && 
            item.selectedSize === selectedSize)
      );

      return {
        ...state,
        items: updatedItems,
        totalItems: state.totalItems - itemToRemove.quantity,
        totalPrice: state.totalPrice - (itemToRemove.price * itemToRemove.quantity)
      };
    }

    case CART_ACTIONS.UPDATE_QUANTITY: {
      const { itemId, selectedColor, selectedSize, newQuantity } = action.payload;
      
      if (newQuantity <= 0) {
        return cartReducer(state, {
          type: CART_ACTIONS.REMOVE_ITEM,
          payload: { itemId, selectedColor, selectedSize }
        });
      }

      const itemIndex = state.items.findIndex(
        item => 
          item.id === itemId && 
          item.selectedColor === selectedColor && 
          item.selectedSize === selectedSize
      );

      if (itemIndex === -1) return state;

      const item = state.items[itemIndex];
      const quantityDiff = newQuantity - item.quantity;
      
      const updatedItems = [...state.items];
      updatedItems[itemIndex] = { ...item, quantity: newQuantity };

      return {
        ...state,
        items: updatedItems,
        totalItems: state.totalItems + quantityDiff,
        totalPrice: state.totalPrice + (item.price * quantityDiff)
      };
    }

    case CART_ACTIONS.CLEAR_CART:
      return {
        items: [],
        totalItems: 0,
        totalPrice: 0
      };

    case CART_ACTIONS.LOAD_CART:
      return action.payload;

    default:
      return state;
  }
};

// État initial du panier
const initialState = {
  items: [],
  totalItems: 0,
  totalPrice: 0
};

// Hook personnalisé pour utiliser le contexte du panier
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// Provider du panier
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Charger le panier depuis localStorage au démarrage
  useEffect(() => {
    const savedCart = localStorage.getItem('bigueshop-cart');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        dispatch({ type: CART_ACTIONS.LOAD_CART, payload: parsedCart });
      } catch (error) {
        console.error('Erreur lors du chargement du panier:', error);
      }
    }
  }, []);

  // Sauvegarder le panier dans localStorage à chaque changement
  useEffect(() => {
    localStorage.setItem('bigueshop-cart', JSON.stringify(state));
  }, [state]);

  // Actions du panier
  const addToCart = (product, quantity = 1, selectedColor = '', selectedSize = '') => {
    dispatch({
      type: CART_ACTIONS.ADD_ITEM,
      payload: { product, quantity, selectedColor, selectedSize }
    });
  };

  const removeFromCart = (itemId, selectedColor = '', selectedSize = '') => {
    dispatch({
      type: CART_ACTIONS.REMOVE_ITEM,
      payload: { itemId, selectedColor, selectedSize }
    });
  };

  const updateQuantity = (itemId, newQuantity, selectedColor = '', selectedSize = '') => {
    dispatch({
      type: CART_ACTIONS.UPDATE_QUANTITY,
      payload: { itemId, newQuantity, selectedColor, selectedSize }
    });
  };

  const clearCart = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
  };

  const getItemCount = (itemId, selectedColor = '', selectedSize = '') => {
    const item = state.items.find(
      item => 
        item.id === itemId && 
        item.selectedColor === selectedColor && 
        item.selectedSize === selectedSize
    );
    return item ? item.quantity : 0;
  };

  const isInCart = (itemId, selectedColor = '', selectedSize = '') => {
    return state.items.some(
      item => 
        item.id === itemId && 
        item.selectedColor === selectedColor && 
        item.selectedSize === selectedSize
    );
  };



  const value = {
    ...state,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getItemCount,
    isInCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;