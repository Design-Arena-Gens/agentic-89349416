import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { userAPI, ordersAPI } from '../../services/api';
import { CartContext } from '../../context/CartContext';

export default function CheckoutScreen({ route, navigation }: any) {
  const { totalPrice } = route.params;
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { cart, clearCart } = useContext(CartContext);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      const response = await userAPI.getAddresses();
      setAddresses(response.data);

      const defaultAddress = response.data.find((addr: any) => addr.is_default === 1);
      if (defaultAddress) {
        setSelectedAddress(defaultAddress);
      } else if (response.data.length > 0) {
        setSelectedAddress(response.data[0]);
      }
    } catch (error) {
      console.error('Failed to load addresses:', error);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      Alert.alert('خطأ', 'الرجاء اختيار عنوان التوصيل');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        address_id: selectedAddress.id,
        items: cart.map((item: any) => ({
          product_id: item.id,
          name_ar: item.name_ar,
          quantity: item.quantity,
          price: item.price
        })),
        total_price: totalPrice,
        delivery_time: '25-35 دقيقة'
      };

      const response = await ordersAPI.createOrder(orderData);

      clearCart();

      Alert.alert('تم الطلب بنجاح! 🎉', `رقم الطلب: ${response.data.orderId.substring(0, 8)}`, [
        {
          text: 'عرض الطلب',
          onPress: () => navigation.navigate('Orders')
        }
      ]);

      navigation.navigate('HomeTab');
    } catch (error) {
      Alert.alert('خطأ', 'فشل إتمام الطلب. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إتمام الطلب</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 عنوان التوصيل</Text>

          {addresses.length === 0 ? (
            <View style={styles.noAddressCard}>
              <Text style={styles.noAddressText}>لا توجد عناوين محفوظة</Text>
              <TouchableOpacity
                style={styles.addAddressButton}
                onPress={() => navigation.navigate('Addresses')}
              >
                <Text style={styles.addAddressButtonText}>+ إضافة عنوان</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {addresses.map((address: any) => (
                <TouchableOpacity
                  key={address.id}
                  style={[
                    styles.addressCard,
                    selectedAddress?.id === address.id && styles.addressCardSelected
                  ]}
                  onPress={() => setSelectedAddress(address)}
                >
                  <View style={styles.addressRadio}>
                    {selectedAddress?.id === address.id && (
                      <View style={styles.addressRadioSelected} />
                    )}
                  </View>

                  <View style={styles.addressInfo}>
                    <Text style={styles.addressLabel}>{address.label}</Text>
                    <Text style={styles.addressText}>{address.address_line}</Text>
                    <Text style={styles.addressText}>{address.city}</Text>
                  </View>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={styles.changeAddressButton}
                onPress={() => navigation.navigate('Addresses')}
              >
                <Text style={styles.changeAddressButtonText}>إدارة العناوين</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📦 ملخص الطلب</Text>

          <View style={styles.summaryCard}>
            {cart.map((item: any) => (
              <View key={item.id} style={styles.summaryItem}>
                <Text style={styles.summaryItemQuantity}>{item.quantity}x</Text>
                <Text style={styles.summaryItemName}>{item.name_ar}</Text>
                <Text style={styles.summaryItemPrice}>
                  {(item.price * item.quantity).toFixed(2)} ر.س
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💳 طريقة الدفع</Text>

          <View style={styles.paymentCard}>
            <Text style={styles.paymentIcon}>💵</Text>
            <Text style={styles.paymentText}>الدفع عند الاستلام</Text>
          </View>
        </View>

        {/* Delivery Time */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🕐 وقت التوصيل المتوقع</Text>

          <View style={styles.timeCard}>
            <Text style={styles.timeText}>25-35 دقيقة</Text>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>الإجمالي:</Text>
          <Text style={styles.totalValue}>{totalPrice.toFixed(2)} ر.س</Text>
        </View>

        <TouchableOpacity
          style={[styles.placeOrderButton, loading && styles.placeOrderButtonDisabled]}
          onPress={handlePlaceOrder}
          disabled={loading || addresses.length === 0}
        >
          <Text style={styles.placeOrderButtonText}>
            {loading ? 'جاري التأكيد...' : 'تأكيد الطلب 🚀'}
          </Text>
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
  content: {
    flex: 1
  },
  section: {
    padding: 20
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'right'
  },
  noAddressCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center'
  },
  noAddressText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15
  },
  addAddressButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10
  },
  addAddressButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  addressCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0'
  },
  addressCardSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FFF3E0'
  },
  addressRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FF6B35',
    marginRight: 15,
    justifyContent: 'center',
    alignItems: 'center'
  },
  addressRadioSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF6B35'
  },
  addressInfo: {
    flex: 1
  },
  addressLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    textAlign: 'right'
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right'
  },
  changeAddressButton: {
    marginTop: 10,
    alignItems: 'center'
  },
  changeAddressButtonText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: '600'
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },
  summaryItemQuantity: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginRight: 10,
    width: 40
  },
  summaryItemName: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    textAlign: 'right'
  },
  summaryItemPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666'
  },
  paymentCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center'
  },
  paymentIcon: {
    fontSize: 32,
    marginRight: 15
  },
  paymentText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '600'
  },
  timeCard: {
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center'
  },
  timeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32'
  },
  footer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0'
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333'
  },
  totalValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6B35'
  },
  placeOrderButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center'
  },
  placeOrderButtonDisabled: {
    backgroundColor: '#ccc'
  },
  placeOrderButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold'
  }
});
