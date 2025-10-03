import React, { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, 
  Package, 
  ShoppingCart, 
  Users, 
  DollarSign,
  Eye,
  Filter
} from 'lucide-react';
import statsService from '../../services/statsService';

// Couleurs pour les catégories
const categoryColors = ['#f97316', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#06b6d4', '#8b5cf6'];

// Fonction utilitaire pour formatter les dates
const formatDate = (dateString) => {
  try {
    // Support pour différents formats de date
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Date invalide';
    }
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch (error) {
    console.error('Erreur lors du formatage de la date:', error);
    return 'Date invalide';
  }
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    recentOrders: []
  });
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);






  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Chargement des données du dashboard...');
      
      // Charger les statistiques depuis l'API backend
      const dashboardStats = await statsService.getDashboardStats();

      console.log('📊 Données reçues du backend:', dashboardStats);

      // Utiliser les vraies statistiques du backend
      setStats({
        totalOrders: dashboardStats.totalOrders,
        totalRevenue: dashboardStats.totalRevenue,
        totalProducts: dashboardStats.totalProducts,
        recentOrders: dashboardStats.recentOrders || []
      });

      console.log('✅ Stats mises à jour dans le state');

      // Transformer les données de catégorie avec les couleurs
      if (dashboardStats.categoryProductCounts && dashboardStats.categoryProductCounts.length > 0) {
        const totalProducts = dashboardStats.categoryProductCounts.reduce((sum, cat) => sum + cat.productCount, 0);
        const transformedCategories = dashboardStats.categoryProductCounts.map((cat, index) => ({
          name: cat.categoryName,
          count: cat.productCount,
          value: totalProducts > 0 ? Math.round((cat.productCount / totalProducts) * 100) : 0,
          color: categoryColors[index % categoryColors.length]
        }));
        setCategoryData(transformedCategories);
        console.log('📈 Données de catégorie transformées:', transformedCategories);
      } else {
        console.log('⚠️ Aucune donnée de catégorie reçue');
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des données:', error);
      // En cas d'erreur, utiliser des données de fallback
      setStats({
        totalOrders: 0,
        totalRevenue: 0,
        totalProducts: 0,
        recentOrders: []
      });
      setCategoryData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      pending: 'En attente',
      confirmed: 'Confirmée',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée'
    };
    return texts[status] || status;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-600">Vue d'ensemble de votre boutique</p>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Commandes totales</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
              <p className="text-sm text-gray-500 mt-1">
                Toutes les commandes
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Chiffre d'affaires</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalRevenue.toLocaleString()} FCFA</p>
              <p className="text-sm text-gray-500 mt-1">
                Commandes livrées
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Produits</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
              <p className="text-sm text-gray-500 mt-1">
                Produits disponibles
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Statistiques visuelles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Commandes récentes */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Commandes récentes</h3>
          <div className="space-y-4">
            {stats.recentOrders.length > 0 ? (
              stats.recentOrders.map((order, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                      <p className="text-sm text-gray-600">{order.customerName || 'Client anonyme'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{order.totalAmount?.toLocaleString()} FCFA</p>
                    <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-8">
                <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>Aucune commande récente</p>
              </div>
            )}
          </div>
        </div>

        {/* Répartition par catégorie (version simple) */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Répartition par catégorie</h3>
          <div className="space-y-4">
            {categoryData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm font-medium text-gray-900">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-gray-200 rounded-full">
                    <div 
                      className="h-2 rounded-full"
                      style={{ 
                        backgroundColor: item.color,
                        width: `${item.value}%`
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-700 w-8">{item.value}%</span>
                </div>
              </div>
            ))}
          </div>
          
          {/* Résumé total */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-gray-900">Total des catégories</span>
              <span className="font-semibold text-primary-600">100%</span>
            </div>
          </div>
        </div>
      </div>

     
    </div>
  );
};

export default AdminDashboard;