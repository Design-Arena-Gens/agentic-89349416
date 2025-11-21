import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert, TextInput, Modal } from 'react-native';
import { userAPI } from '../../services/api';

export default function AddressesScreen({ navigation }: any) {
  const [addresses, setAddresses] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState<any>(null);
  const [formData, setFormData] = useState({
    label: '',
    address_line: '',
    city: '',
    postal_code: '',
    delivery_instructions: '',
    is_default: false
  });

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      const response = await userAPI.getAddresses();
      setAddresses(response.data);
    } catch (error) {
      console.error('Failed to load addresses:', error);
    }
  };

  const handleSaveAddress = async () => {
    if (!formData.label || !formData.address_line || !formData.city) {
      Alert.alert('خطأ', 'الرجاء ملء جميع الحقول المطلوبة');
      return;
    }

    try {
      if (editingAddress) {
        await userAPI.updateAddress(editingAddress.id, formData);
      } else {
        await userAPI.addAddress(formData);
      }

      setModalVisible(false);
      setEditingAddress(null);
      setFormData({
        label: '',
        address_line: '',
        city: '',
        postal_code: '',
        delivery_instructions: '',
        is_default: false
      });
      loadAddresses();
    } catch (error) {
      Alert.alert('خطأ', 'فشل حفظ العنوان');
    }
  };

  const handleEditAddress = (address: any) => {
    setEditingAddress(address);
    setFormData(address);
    setModalVisible(true);
  };

  const handleDeleteAddress = (id: string) => {
    Alert.alert('حذف العنوان', 'هل أنت متأكد من حذف هذا العنوان؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          try {
            await userAPI.deleteAddress(id);
            loadAddresses();
          } catch (error) {
            Alert.alert('خطأ', 'فشل حذف العنوان');
          }
        }
      }
    ]);
  };

  const renderAddress = ({ item }: any) => (
    <View style={styles.addressCard}>
      <View style={styles.addressHeader}>
        <Text style={styles.addressLabel}>{item.label}</Text>
        {item.is_default === 1 && (
          <View style={styles.defaultBadge}>
            <Text style={styles.defaultBadgeText}>افتراضي</Text>
          </View>
        )}
      </View>

      <Text style={styles.addressText}>{item.address_line}</Text>
      <Text style={styles.addressText}>{item.city} {item.postal_code}</Text>
      {item.delivery_instructions && (
        <Text style={styles.addressInstructions}>
          📝 {item.delivery_instructions}
        </Text>
      )}

      <View style={styles.addressActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEditAddress(item)}
        >
          <Text style={styles.editButtonText}>✏️ تعديل</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteAddress(item.id)}
        >
          <Text style={styles.deleteButtonText}>🗑️ حذف</Text>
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
        <Text style={styles.headerTitle}>عناويني</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Addresses List */}
      {addresses.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📍</Text>
          <Text style={styles.emptyText}>لا توجد عناوين محفوظة</Text>
          <Text style={styles.emptySubtext}>أضف عنوان للتوصيل</Text>
        </View>
      ) : (
        <FlatList
          data={addresses}
          renderItem={renderAddress}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={styles.addressesList}
        />
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          setEditingAddress(null);
          setFormData({
            label: '',
            address_line: '',
            city: '',
            postal_code: '',
            delivery_instructions: '',
            is_default: false
          });
          setModalVisible(true);
        }}
      >
        <Text style={styles.addButtonText}>+ إضافة عنوان جديد</Text>
      </TouchableOpacity>

      {/* Address Form Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingAddress ? 'تعديل العنوان' : 'إضافة عنوان جديد'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="اسم العنوان (مثل: المنزل، العمل)"
              value={formData.label}
              onChangeText={(text) => setFormData({ ...formData, label: text })}
              placeholderTextColor="#999"
            />

            <TextInput
              style={styles.input}
              placeholder="العنوان التفصيلي *"
              value={formData.address_line}
              onChangeText={(text) => setFormData({ ...formData, address_line: text })}
              placeholderTextColor="#999"
              multiline
            />

            <TextInput
              style={styles.input}
              placeholder="المدينة *"
              value={formData.city}
              onChangeText={(text) => setFormData({ ...formData, city: text })}
              placeholderTextColor="#999"
            />

            <TextInput
              style={styles.input}
              placeholder="الرمز البريدي"
              value={formData.postal_code}
              onChangeText={(text) => setFormData({ ...formData, postal_code: text })}
              keyboardType="number-pad"
              placeholderTextColor="#999"
            />

            <TextInput
              style={styles.input}
              placeholder="تعليمات التوصيل (اختياري)"
              value={formData.delivery_instructions}
              onChangeText={(text) => setFormData({ ...formData, delivery_instructions: text })}
              placeholderTextColor="#999"
              multiline
            />

            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setFormData({ ...formData, is_default: !formData.is_default })}
            >
              <View style={[styles.checkbox, formData.is_default && styles.checkboxChecked]}>
                {formData.is_default && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>جعل هذا العنوان افتراضي</Text>
            </TouchableOpacity>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleSaveAddress}
              >
                <Text style={styles.modalButtonTextPrimary}>حفظ</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>إلغاء</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  addressesList: {
    padding: 20
  },
  addressCard: {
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
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  addressLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333'
  },
  defaultBadge: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  defaultBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  addressText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
    textAlign: 'right'
  },
  addressInstructions: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
    fontStyle: 'italic',
    textAlign: 'right'
  },
  addressActions: {
    flexDirection: 'row',
    marginTop: 15,
    justifyContent: 'flex-end'
  },
  editButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginLeft: 10
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  deleteButton: {
    backgroundColor: '#f44336',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  addButton: {
    backgroundColor: '#FF6B35',
    margin: 20,
    borderRadius: 12,
    padding: 18,
    alignItems: 'center'
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 25,
    width: '90%',
    maxHeight: '80%'
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'right'
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
    textAlign: 'right'
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FF6B35',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  checkboxChecked: {
    backgroundColor: '#FF6B35'
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333'
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  modalButton: {
    flex: 1,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginHorizontal: 5
  },
  modalButtonPrimary: {
    backgroundColor: '#FF6B35'
  },
  modalButtonSecondary: {
    backgroundColor: '#f0f0f0'
  },
  modalButtonTextPrimary: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  modalButtonTextSecondary: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold'
  }
});
