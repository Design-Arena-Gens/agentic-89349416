import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import { favoritesAPI, ordersAPI } from '../../services/api';

export default function FavoritesScreen({ navigation }: any) {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const response = await favoritesAPI.getFavorites();
      setFavorites(response.data);
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  };

  const handleRemoveFavorite = (id: string) => {
    Alert.alert('إزالة من المفضلة', 'هل تريد إزالة هذا الطلب من المفضلة؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'إزالة',
        onPress: async () => {
          try {
            await favoritesAPI.deleteFavorite(id);
            loadFavorites();
          } catch (error) {
            Alert.alert('خطأ', 'فشل إزالة الطلب من المفضلة');
          }
        }
      }
    ]);
  };

  const renderFavorite = ({ item }: any) => (
    <View style={styles.favoriteCard}>
      <View style={styles.favoriteHeader}>
        <Text style={styles.favoriteTitle}>طلب مفضل</Text>
        <TouchableOpacity onPress={() => handleRemoveFavorite(item.id)}>
          <Text style={styles.removeIcon}>💔</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.favoriteItems}>
        {item.items.map((orderItem: any, index: number) => (
          <Text key={index} style={styles.itemText}>
            • {orderItem.quantity}x {orderItem.name_ar || 'منتج'}
          </Text>
        ))}
      </View>

      <View style={styles.favoriteFooter}>
        <Text style={styles.favoriteTotal}>{item.total_price.toFixed(2)} ر.س</Text>
        <TouchableOpacity
          style={styles.reorderButton}
          onPress={() => Alert.alert('قريباً', 'إعادة الطلب قريباً')}
        >
          <Text style={styles.reorderButtonText}>إعادة الطلب 🔄</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>المفضلة</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Favorites List */}
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>❤️</Text>
          <Text style={styles.emptyText}>لا توجد طلبات مفضلة</Text>
          <Text style={styles.emptySubtext}>احفظ طلباتك المفضلة هنا</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderFavorite}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={styles.favoritesList}
        />
      )}
    </View>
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
  backButton: {
    fontSize: 28,
    color: '#FF6B35',
    fontWeight: 'bold'
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333'
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20
  },
  emptyText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666'
  },
  favoritesList: {
    padding: 20
  },
  favoriteCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  favoriteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  favoriteTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333'
  },
  removeIcon: {
    fontSize: 24
  },
  favoriteItems: {
    marginBottom: 15
  },
  itemText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
    textAlign: 'right'
  },
  favoriteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0'
  },
  favoriteTotal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B35'
  },
  reorderButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10
  },
  reorderButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold'
  }
});
