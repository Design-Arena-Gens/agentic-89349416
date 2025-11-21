import React, { useState, useEffect, useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, TextInput } from 'react-native';
import { productsAPI, offersAPI } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';

export default function HomeScreen({ navigation }: any) {
  const [categories, setCategories] = useState([]);
  const [mostOrdered, setMostOrdered] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [offers, setOffers] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useContext(AuthContext);
  const { cart } = useContext(CartContext);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [categoriesRes, mostOrderedRes, recommendedRes, offersRes] = await Promise.all([
        productsAPI.getCategories(),
        productsAPI.getMostOrdered(),
        productsAPI.getRecommended(),
        offersAPI.getOffers()
      ]);

      setCategories(categoriesRes.data);
      setMostOrdered(mostOrderedRes.data);
      setRecommended(recommendedRes.data);
      setOffers(offersRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>🍽️ حلو ومالح</Text>
          <Text style={styles.welcome}>مرحباً {user?.name || 'عزيزي العميل'}</Text>
        </View>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.cartIcon}>🛒</Text>
          {cart.length > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cart.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Delivery Time */}
      <View style={styles.deliveryBanner}>
        <Text style={styles.deliveryIcon}>🚚</Text>
        <Text style={styles.deliveryText}>وقت التوصيل: 25-35 دقيقة</Text>
      </View>

      {/* Live Offers */}
      {offers.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎉 العروض الحية</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {offers.map((offer: any) => (
              <View key={offer.id} style={styles.offerCard}>
                <Text style={styles.offerIcon}>{offer.image}</Text>
                <Text style={styles.offerTitle}>{offer.title_ar}</Text>
                <Text style={styles.offerDescription}>{offer.description_ar}</Text>
                <View style={styles.offerBadge}>
                  <Text style={styles.offerBadgeText}>
                    {offer.discount_percent > 0 ? `${offer.discount_percent}% خصم` : 'عرض خاص'}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>التصنيفات</Text>
        <View style={styles.categoriesGrid}>
          {categories.map((category: any) => (
            <TouchableOpacity
              key={category.id}
              style={styles.categoryCard}
              onPress={() => navigation.navigate('Category', { category })}
            >
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={styles.categoryName}>{category.name_ar}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Most Ordered */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔥 الأكثر طلباً</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {mostOrdered.map((product: any) => (
            <TouchableOpacity
              key={product.id}
              style={styles.productCard}
              onPress={() => navigation.navigate('ProductDetail', { product })}
            >
              <Text style={styles.productIcon}>{product.image}</Text>
              <Text style={styles.productName}>{product.name_ar}</Text>
              <Text style={styles.productPrice}>{product.price.toFixed(2)} ر.س</Text>
              <View style={styles.productRating}>
                <Text style={styles.ratingText}>⭐ {product.rating}</Text>
                <Text style={styles.orderCount}>({product.order_count} طلب)</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Recommended */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>✨ مقترح لك</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {recommended.map((product: any) => (
            <TouchableOpacity
              key={product.id}
              style={styles.productCard}
              onPress={() => navigation.navigate('ProductDetail', { product })}
            >
              <Text style={styles.productIcon}>{product.image}</Text>
              <Text style={styles.productName}>{product.name_ar}</Text>
              <Text style={styles.productPrice}>{product.price.toFixed(2)} ر.س</Text>
              <View style={styles.productRating}>
                <Text style={styles.ratingText}>⭐ {product.rating}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35'
  },
  welcome: {
    fontSize: 14,
    color: '#666',
    marginTop: 5
  },
  cartButton: {
    position: 'relative'
  },
  cartIcon: {
    fontSize: 32
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF6B35',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 15,
    marginHorizontal: 20,
    marginTop: 15,
    borderRadius: 12
  },
  deliveryIcon: {
    fontSize: 24,
    marginRight: 10
  },
  deliveryText: {
    fontSize: 16,
    color: '#2E7D32',
    fontWeight: '600'
  },
  section: {
    marginTop: 25,
    paddingHorizontal: 20
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'right'
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  categoryCard: {
    width: '30%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  categoryIcon: {
    fontSize: 40,
    marginBottom: 8
  },
  categoryName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    textAlign: 'center'
  },
  productCard: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  productIcon: {
    fontSize: 60,
    textAlign: 'center',
    marginBottom: 10
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
    marginBottom: 5
  },
  productPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B35',
    textAlign: 'right',
    marginBottom: 5
  },
  productRating: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  ratingText: {
    fontSize: 14,
    color: '#666'
  },
  orderCount: {
    fontSize: 12,
    color: '#999'
  },
  offerCard: {
    width: 280,
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 20,
    marginRight: 15,
    borderWidth: 2,
    borderColor: '#FFB74D'
  },
  offerIcon: {
    fontSize: 40,
    marginBottom: 10
  },
  offerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 5,
    textAlign: 'right'
  },
  offerDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    textAlign: 'right'
  },
  offerBadge: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start'
  },
  offerBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  bottomPadding: {
    height: 30
  }
});
