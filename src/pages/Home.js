import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import categoryService from '../services/categoryService';
import productService from '../services/productService';
import { ShoppingBag, Star, Truck, Shield } from 'lucide-react';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Charger les catégories et produits en parallèle
        const [categoriesData, productsData] = await Promise.all([
          categoryService.getActiveCategories(),
          productService.getFeaturedProducts()
        ]);
        
        setCategories(categoriesData.slice(0, 4)); // Limiter à 4 catégories pour l'affichage
        setFeaturedProducts(productsData.slice(0, 8)); // Limiter à 8 produits
        
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        // En cas d'erreur, on garde les données de démonstration
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Bienvenue chez BiguéShop
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              Découvrez nos créations artisanales uniques
            </p>
            {isAuthenticated ? (
              <p className="text-lg mb-8">
                Bonjour {user?.firstName} ! Prêt à découvrir nos dernières créations ?
              </p>
            ) : (
              <p className="text-lg mb-8">
                Rejoignez notre communauté et explorez l'univers de la mode africaine
              </p>
            )}
            <div className="space-x-4">
              <Link
                to="/products"
                className="bg-white text-primary-600 hover:bg-primary-50 px-8 py-3 rounded-lg font-semibold transition-colors inline-flex items-center"
              >
                <ShoppingBag className="w-5 h-5 mr-2" />
                Explorer nos produits
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-3 rounded-lg font-semibold transition-colors"
                >
                  Créer un compte
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Pourquoi choisir BiguéShop ?
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Nous nous engageons à vous offrir la meilleure expérience d'achat 
              avec des produits de qualité et un service exceptionnel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Qualité Premium</h3>
              <p className="text-gray-600">
                Chaque pièce est confectionnée avec soin par nos artisans expérimentés 
                en utilisant des matériaux de première qualité.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Livraison Rapide</h3>
              <p className="text-gray-600">
                Livraison gratuite dans tout le Sénégal sous 48h et expédition 
                internationale disponible.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Satisfaction Garantie</h3>
              <p className="text-gray-600">
                Retours gratuits sous 30 jours et service client réactif 
                pour vous accompagner.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      {categories.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Nos Catégories
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Découvrez notre sélection de vêtements africains authentiques par catégorie
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {categories.map((category) => (
                <Link 
                  key={category.id}
                  to={`/products?category=${category.id}`}
                  className="group relative overflow-hidden rounded-xl aspect-square bg-gray-100 hover:shadow-lg transition-all duration-300"
                >
                  {category.imageUrl && (
                    <img 
                      src={category.imageUrl} 
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-black bg-opacity-40 group-hover:bg-opacity-50 transition-all duration-300" />
                  <div className="absolute inset-0 flex flex-col justify-end p-4">
                    <h3 className="text-white font-semibold text-lg mb-1">
                      {category.name}
                    </h3>
                    <p className="text-white text-sm opacity-90">
                      {category.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products Section */}
      {featuredProducts.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Produits Vedettes
                </h2>
                <p className="text-gray-600">
                  Nos meilleures ventes et nouveautés
                </p>
              </div>
              <Link 
                to="/products"
                className="text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-2"
              >
                Voir tout
                <span>→</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  <div className="aspect-square overflow-hidden">
                    <img 
                      src={product.imageUrl || product.images?.[0] || 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-primary-600">
                        {product.price?.toFixed(2)}€
                      </span>
                      {product.rating && (
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="ml-1 text-sm text-gray-600">
                            {product.rating}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Loading State */}
      {loading && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600">Chargement des produits...</p>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Prêt à commencer votre shopping ?
          </h2>
          <p className="text-primary-100 text-lg mb-8">
            Découvrez notre collection complète et trouvez votre style unique
          </p>
          <Link
            to="/products"
            className="bg-white text-primary-600 hover:bg-primary-50 px-8 py-3 rounded-lg font-semibold transition-colors inline-block"
          >
            Voir tous les produits
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;