import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
import productService from '../services/productService';
import { useCart } from '../context/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const productData = await productService.getProductById(id);
        setProduct(productData);
      } catch (error) {
        console.error('Erreur lors du chargement du produit:', error);
        setError('Erreur lors du chargement du produit');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadProduct();
    }
  }, [id]);

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= (product?.stock || 1)) {
      setQuantity(newQuantity);
    }
  };

  // Fonction pour vérifier si un produit est déjà dans le panier
  const isProductInCart = () => {
    return isInCart(product?.id);
  };

  const handleAddToCart = async () => {
    if (addingToCart) {
      return; // Éviter les clics multiples
    }



    // Vérifier le stock disponible
    if (product.stock <= 0) {
      alert('Ce produit n\'est plus en stock');
      return;
    }

    if (quantity > product.stock) {
      alert(`Stock insuffisant. Maximum disponible: ${product.stock}`);
      return;
    }

    try {
      setAddingToCart(true);
      
      // Vérifier le stock en temps réel avant l'ajout
      try {
        const updatedProduct = await productService.getProductById(product.id);
        if (updatedProduct.stock < quantity) {
          alert(`Stock insuffisant. Stock disponible: ${updatedProduct.stock}`);
          setProduct(updatedProduct); // Mettre à jour le produit affiché
          return;
        }
      } catch (stockError) {
        console.warn('Impossible de vérifier le stock en temps réel:', stockError);
      }

      await addToCart(product, quantity);
      alert(`${product.name} ajouté au panier (Quantité: ${quantity})`);
    } catch (error) {
      console.error('Erreur lors de l\'ajout au panier:', error);
      alert('Erreur lors de l\'ajout au panier. Veuillez réessayer.');
    } finally {
      setAddingToCart(false);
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

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Produit non trouvé</h1>
            <p className="text-gray-600 mb-6">{error || 'Le produit demandé n\'existe pas.'}</p>
            <button
              onClick={() => navigate('/products')}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Retour aux produits
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Bouton retour */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <button
          onClick={() => navigate('/products')}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Retour aux produits
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image du produit */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-lg overflow-hidden shadow-sm">
              <img 
                src={product.imageUrl ? `http://localhost:8080${product.imageUrl}` : 'https://via.placeholder.com/600x600?text=No+Image'} 
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/600x600?text=No+Image';
                }}
              />
            </div>
          </div>

          {/* Informations produit */}
          <div className="space-y-6">
            {/* Titre et prix */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
              
              <div className="flex items-center gap-4 mb-6">
                <span className="text-3xl font-bold text-primary-600">
                  {product.price?.toLocaleString()} FCFA
                </span>
                {product.featured && (
                  <span className="bg-primary-100 text-primary-600 px-3 py-1 rounded-full text-sm font-medium">
                    En vedette
                  </span>
                )}
              </div>

              {/* Stock */}
              <div className="flex items-center gap-2 mb-6">
                <div className={`w-3 h-3 rounded-full ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {product.stock > 0 ? `En stock (${product.stock} disponibles)` : 'Rupture de stock'}
                </span>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Informations supplémentaires */}
            <div className="space-y-2">
              {product.categoryName && (
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 mr-2">Catégorie:</span>
                  <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm">
                    {product.categoryName}
                  </span>
                </div>
              )}
              
              {product.color && (
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 mr-2">Couleur:</span>
                  <span className="text-sm text-gray-800">{product.color}</span>
                </div>
              )}
              
              {product.size && (
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 mr-2">Taille:</span>
                  <span className="text-sm text-gray-800">{product.size}</span>
                </div>
              )}
              
              {product.material && (
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 mr-2">Matériau:</span>
                  <span className="text-sm text-gray-800">{product.material}</span>
                </div>
              )}
            </div>

            {/* Quantité et ajout au panier */}
            <div className="border-t pt-6">
              {/* Sélecteur de quantité */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-medium text-gray-700">Quantité:</span>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 min-w-[3rem] text-center">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= (product.stock || 1)}
                    className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Bouton d'ajout au panier */}
              {product.stock > 0 ? (
                isProductInCart() ? (
                  <button
                    disabled
                    className="w-full bg-green-500 text-white py-3 px-6 rounded-lg font-medium cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingCartIcon className="h-5 w-5" />
                    Dans le panier
                  </button>
                ) : (
                  <button
                    onClick={handleAddToCart}
                    disabled={addingToCart}
                    className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingCartIcon className="h-5 w-5" />
                    {addingToCart ? 'Ajout en cours...' : 'Ajouter au panier'}
                  </button>
                )
              ) : (
                <button
                  disabled
                  className="w-full bg-gray-400 text-white py-3 px-6 rounded-lg font-medium cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingCartIcon className="h-5 w-5" />
                  Rupture de stock
                </button>
              )}
            </div>
          </div>
        </div>


      </div>
    </div>
  );
};

export default ProductDetail;