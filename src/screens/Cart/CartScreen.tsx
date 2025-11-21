import React, { useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { CartContext } from '../../context/CartContext';

export default function CartScreen({ navigation }: any) {
  const { cart, removeFromCart, updateCartQuantity } = useContext(CartContext);

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = totalPrice > 0 ? 10 : 0;
  const finalTotal = totalPrice + deliveryFee;

  const renderCartItem = ({ item }: any) => (
    <View style={styles.cartItem}>
      <Text style={styles.itemIcon}>{item.image}</Text>

      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name_ar}</Text>
        <Text style={styles.itemPrice}>{item.price.toFixed(2)} ر.س</Text>

        <View style={styles.quantitySelector}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => updateCartQuantity(item.id, item.quantity - 1)}
          >
            <Text style={styles.quantityButtonText}>-</Text>
          </TouchableOpacity>

          <Text style={styles.quantityValue}>{item.quantity}</Text>

          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => updateCartQuantity(item.id, item.quantity + 1)}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.itemRight}>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => removeFromCart(item.id)}
        >
          <Text style={styles.removeButtonText}>🗑️</Text>
        </TouchableOpacity>

        <Text style={styles.itemTotal}>
          {(item.price * item.quantity).toFixed(2)} ر.س
        </Text>
      </View>
    </View>
  );

  if (cart.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>السلة</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyText}>السلة فارغة</Text>
          <Text style={styles.emptySubtext}>أضف منتجات لتبدأ التسوق</Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('HomeTab')}
          >
            <Text style={styles.shopButtonText}>تسوق الآن</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>السلة ({cart.length})</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={cart}
        renderItem={renderCartItem}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.cartList}
      />

      <View style={styles.footer}>
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>المجموع الفرعي:</Text>
            <Text style={styles.summaryValue}>{totalPrice.toFixed(2)} ر.س</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>رسوم التوصيل:</Text>
            <Text style={styles.summaryValue}>{deliveryFee.toFixed(2)} ر.س</Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>الإجمالي:</Text>
            <Text style={styles.totalValue}>{finalTotal.toFixed(2)} ر.س</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={() => navigation.navigate('Checkout', { totalPrice: finalTotal })}
        >
          <Text style={styles.checkoutButtonText}>إتمام الطلب 🚀</Text>
        </TouchableOpacity>
      </View>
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30
  },
  shopButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingHorizontal: 40,
    paddingVertical: 15
  },
  shopButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  cartList: {
    padding: 20
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  itemIcon: {
    fontSize: 60,
    marginRight: 15
  },
  itemInfo: {
    flex: 1
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    textAlign: 'right'
  },
  itemPrice: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    textAlign: 'right'
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 3,
    alignSelf: 'flex-end'
  },
  quantityButton: {
    width: 30,
    height: 30,
    backgroundColor: '#FF6B35',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center'
  },
  quantityButtonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold'
  },
  quantityValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 15,
    minWidth: 20,
    textAlign: 'center'
  },
  itemRight: {
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  removeButton: {
    padding: 5
  },
  removeButtonText: {
    fontSize: 24
  },
  itemTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B35'
  },
  footer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0'
  },
  summary: {
    marginBottom: 20
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666'
  },
  summaryValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600'
  },
  totalRow: {
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginTop: 5
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333'
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35'
  },
  checkoutButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center'
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold'
  }
});
