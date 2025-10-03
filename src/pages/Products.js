import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, Grid, List, ChevronDown, Heart, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import productService from '../services/productService';
import categoryService from '../services/categoryService';

const Products = () => {
  const { addToCart, isInCart, getItemCount } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('featured');

  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [addingToCart, setAddingToCart] = useState({});

  // Données de démonstration
  const demoProducts = [
    {
      id: 1,
      name: "Dashiki Traditionnel Bleu",
      price: 45.99,
      originalPrice: 65.99,
      image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      rating: 4.8,
      reviews: 124,
      category: "men",
      isNew: true,
      discount: 30,
      colors: ['blue', 'red', 'green'],
      sizes: ['S', 'M', 'L', 'XL']
    },
    {
      id: 2,
      name: "Robe Wax Élégante Rouge",
      price: 89.99,
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      rating: 4.9,
      reviews: 89,
      category: "women",
      isBestseller: true,
      colors: ['red', 'yellow', 'orange'],
      sizes: ['XS', 'S', 'M', 'L']
    },
    {
      id: 3,
      name: "Ensemble Boubou Homme",
      price: 125.00,
      image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      rating: 4.7,
      reviews: 67,
      category: "men",
      colors: ['white', 'cream', 'beige'],
      sizes: ['M', 'L', 'XL', 'XXL']
    },
    {
      id: 4,
      name: "Bijoux Traditionnels Or",
      price: 32.50,
      originalPrice: 45.00,
      image: "https://images.unsplash.com/photo-1506629905607-62b39f7a0b29?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      rating: 4.6,
      reviews: 156,
      category: "accessories",
      discount: 28,
      colors: ['gold', 'silver', 'bronze'],
      sizes: ['One Size']
    },
    {
      id: 5,
      name: "Caftan Femme Élégant",
      price: 95.00,
      image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      rating: 4.5,
      reviews: 203,
      category: "women",
      colors: ['purple', 'blue', 'green'],
      sizes: ['S', 'M', 'L']
    },
    {
      id: 6,
      name: "Chemise Wax Homme",
      price: 55.00,
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      rating: 4.4,
      reviews: 78,
      category: "men",
      colors: ['multicolor'],
      sizes: ['S', 'M', 'L', 'XL']
    }
  ];

  const demoCategories = [
    { id: 'all', name: 'Tous les produits', count: 150 },
    { id: 'women', name: 'Femme', count: 65 },
    { id: 'men', name: 'Homme', count: 45 },
    { id: 'accessories', name: 'Accessoires', count: 28 },
    { id: 'jewelry', name: 'Bijoux', count: 12 }
  ];

  // Charger les données depuis le backend
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Charger catégories et produits en parallèle
        console.log('Début du chargement des données...');
        console.log('Paramètres:', { selectedCategory, searchTerm, sortBy });
        
        const [categoriesData, productsData] = await Promise.all([
          categoryService.getActiveCategories(),
          productService.getAllProducts({})
        ]);
        
        console.log('Chargement terminé avec succès');
        
        // Préparer les catégories avec l'option "Tous les produits"
        const allCategories = [
          { id: 'all', name: 'Tous les produits', count: productsData.totalElements || productsData.length },
          ...categoriesData.map(cat => ({ 
            ...cat, 
            count: cat.productCount || 0 
          }))
        ];
        
        console.log('Catégories chargées:', categoriesData);
        console.log('Produits chargés:', productsData);
        console.log('Produits content:', productsData.content);
        
        setCategories(allCategories);
        setProducts(productsData.content || []);
        setTotalProducts(productsData.totalElements || 0);
        
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        console.error('Error details:', error.message);
        console.error('Stack trace:', error.stack);
        
        // En cas d'erreur, utiliser les données de démonstration temporairement
        console.log('Utilisation des données de démonstration...');
        setProducts(demoProducts || []);
        setCategories(demoCategories || [{ id: 'all', name: 'Tous les produits', count: 0 }]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [selectedCategory, searchTerm, sortBy]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredProducts = products.filter(product => {
    const matchesSearch = !searchTerm || product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || !selectedCategory ||
                           product.categoryId === parseInt(selectedCategory);
    
    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
        return b.id - a.id;
      default:
        return 0;
    }
  });

  // Fonction pour vérifier si un produit est déjà dans le panier
  const isProductInCart = (product) => {
    return isInCart(product.id, product.color, product.size);
  };

  // Fonction pour gérer l'ajout au panier avec protection contre les clics multiples
  const handleAddToCart = async (product) => {
    const productKey = `${product.id}-${product.color || ''}-${product.size || ''}`;
    
    // Éviter les clics multiples
    if (addingToCart[productKey]) {
      return;
    }

    // Vérifier le stock disponible
    if (product.stock <= 0) {
      alert('Ce produit n\'est plus en stock');
      return;
    }
    
    try {
      setAddingToCart(prev => ({ ...prev, [productKey]: true }));
      
      // Vérifier le stock en temps réel avant l'ajout
      try {
        const updatedProduct = await productService.getProductById(product.id);
        if (updatedProduct.stock <= 0) {
          alert('Ce produit n\'est plus en stock');
          return;
        }
        // Vérifier si l'ajout d'une unité ne dépasse pas le stock
        const currentCartQuantity = getItemCount(product.id, product.color, product.size);
        if (currentCartQuantity >= updatedProduct.stock) {
          alert(`Stock insuffisant. Seulement ${updatedProduct.stock} article(s) disponible(s).`);
          return;
        }
      } catch (stockError) {
        console.warn('Impossible de vérifier le stock en temps réel:', stockError);
      }
      
      await addToCart(product, 1, product.color, product.size);
    } catch (error) {
      console.error('Erreur lors de l\'ajout au panier:', error);
      alert('Erreur lors de l\'ajout au panier. Veuillez réessayer.');
    } finally {
      setAddingToCart(prev => ({ ...prev, [productKey]: false }));
    }
  };

  const ProductCard = ({ product, isListView = false }) => (
    <div className={`group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden ${isListView ? 'flex' : ''}`}>
      {/* Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        {product.featured && (
          <span className="bg-primary-600 text-white px-2 py-1 rounded-full text-xs font-medium">
            En vedette
          </span>
        )}
        {product.stock === 0 && (
          <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
            Rupture
          </span>
        )}
      </div>

      {/* Actions rapides */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button className="p-2 bg-white rounded-full shadow-md hover:bg-primary-50 transition-colors">
          <Heart className="w-4 h-4 text-gray-600 hover:text-primary-600" />
        </button>
      </div>

      {/* Image */}
      <div className={`${isListView ? 'w-48 h-48' : 'aspect-square'} overflow-hidden bg-gray-100`}>
        <img 
          src={product.imageUrl ? `http://localhost:8080${product.imageUrl}` : 'https://via.placeholder.com/400x400?text=No+Image'} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x400?text=No+Image';
          }}
        />
      </div>

      {/* Contenu */}
      <div className={`p-4 ${isListView ? 'flex-1' : ''}`}>
        {/* Catégorie */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {product.categoryName || 'Non définie'}
          </span>
          {product.stock > 0 && (
            <span className="text-xs text-green-600">
              {product.stock} en stock
            </span>
          )}
        </div>

        {/* Nom */}
        <Link 
          to={`/products/${product.id}`}
          className="font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-primary-600 transition-colors block"
        >
          {product.name}
        </Link>

        {/* Détails produit */}
        {(product.color || product.size || product.material) && (
          <div className="flex flex-wrap gap-2 mb-3">
            {product.color && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                {product.color}
              </span>
            )}
            {product.size && (
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                Taille: {product.size}
              </span>
            )}
            {product.material && (
              <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                {product.material}
              </span>
            )}
          </div>
        )}

        {/* Prix */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg font-bold text-primary-600">
            {product.price?.toLocaleString()} FCFA
          </span>
        </div>

        {/* Boutons */}
        <div className="flex gap-2">
          {product.stock > 0 ? (
            isProductInCart(product) ? (
              <button 
                disabled
                className="flex-1 bg-green-500 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <ShoppingCart className="w-4 h-4" />
                Dans le panier
              </button>
            ) : (
              <button 
                onClick={() => handleAddToCart(product)}
                disabled={addingToCart[`${product.id}-${product.color || ''}-${product.size || ''}`]}
                className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200"
              >
                <ShoppingCart className="w-4 h-4" />
                {addingToCart[`${product.id}-${product.color || ''}-${product.size || ''}`] ? 'Ajout...' : 'Ajouter'}
              </button>
            )
          ) : (
            <button 
              disabled
              className="flex-1 bg-gray-400 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 cursor-not-allowed"
            >
              Épuisé
            </button>
          )}
          <Link
            to={`/products/${product.id}`}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-3 rounded-lg transition-colors flex items-center justify-center"
          >
            Voir
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header de la page */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Nos Produits</h1>
          <p className="text-gray-600">Découvrez notre collection de vêtements africains authentiques</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filtres */}
          <div className={`lg:w-64 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtres</h3>
              
              {/* Recherche */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rechercher
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Nom du produit..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Catégories */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Catégorie
                </label>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <label key={category.id} className="flex items-center">
                      <input
                        type="radio"
                        name="category"
                        value={category.id}
                        checked={selectedCategory === category.id}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        {category.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="flex-1">
            {/* Barre d'outils */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <Filter className="w-4 h-4" />
                    Filtres
                  </button>
                  <span className="text-sm text-gray-600">
                    {sortedProducts.length} produits trouvés
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  {/* Tri */}
                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="featured">Mis en avant</option>
                      <option value="newest">Plus récent</option>
                      <option value="price-low">Prix croissant</option>
                      <option value="price-high">Prix décroissant</option>
                      <option value="rating">Mieux notés</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>

                  {/* Mode d'affichage */}
                  <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'bg-white text-gray-400 hover:text-gray-600'}`}
                    >
                      <Grid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'bg-white text-gray-400 hover:text-gray-600'}`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Grille de produits */}
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {sortedProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  isListView={viewMode === 'list'} 
                />
              ))}
            </div>

            {/* État de chargement */}
            {loading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                <p className="text-gray-600">Chargement des produits...</p>
              </div>
            )}

            {/* Message si aucun produit */}
            {!loading && sortedProducts.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Aucun produit trouvé
                </h3>
                <p className="text-gray-600">
                  Essayez de modifier vos filtres de recherche
                </p>
              </div>
            )}

            {/* Pagination (simulée) */}
            {sortedProducts.length > 0 && (
              <div className="flex justify-center mt-12">
                <div className="flex space-x-2">
                  <button className="px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                    Précédent
                  </button>
                  {[1, 2, 3].map((page) => (
                    <button
                      key={page}
                      className={`px-3 py-2 rounded-lg ${
                        page === 1
                          ? 'bg-primary-600 text-white'
                          : 'bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button className="px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                    Suivant
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;