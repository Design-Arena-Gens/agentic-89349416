import React, { useContext, useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { userAPI } from '../../services/api';

export default function ProfileScreen({ navigation }: any) {
  const { user, logout } = useContext(AuthContext);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await userAPI.getProfile();
      setProfile(response.data);
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert('تسجيل الخروج', 'هل أنت متأكد من تسجيل الخروج؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'تسجيل الخروج',
        style: 'destructive',
        onPress: logout
      }
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'حذف الحساب',
      'هل أنت متأكد من حذف حسابك؟ لا يمكن التراجع عن هذا الإجراء.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              await userAPI.deleteAccount();
              logout();
            } catch (error) {
              Alert.alert('خطأ', 'فشل حذف الحساب');
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>حسابي</Text>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile?.name?.charAt(0)?.toUpperCase() || '👤'}
          </Text>
        </View>

        <Text style={styles.name}>{profile?.name || 'المستخدم'}</Text>
        {profile?.email && <Text style={styles.email}>{profile.email}</Text>}
        {profile?.phone && <Text style={styles.phone}>{profile.phone}</Text>}

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate('EditProfile', { profile })}
        >
          <Text style={styles.editButtonText}>تعديل الملف الشخصي ✏️</Text>
        </TouchableOpacity>
      </View>

      {/* Menu Items */}
      <View style={styles.menu}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Orders')}
        >
          <Text style={styles.menuIcon}>📦</Text>
          <Text style={styles.menuText}>طلباتي</Text>
          <Text style={styles.menuArrow}>←</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Addresses')}
        >
          <Text style={styles.menuIcon}>📍</Text>
          <Text style={styles.menuText}>عناويني</Text>
          <Text style={styles.menuArrow}>←</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Favorites')}
        >
          <Text style={styles.menuIcon}>❤️</Text>
          <Text style={styles.menuText}>المفضلة</Text>
          <Text style={styles.menuArrow}>←</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => Alert.alert('قريباً', 'الإشعارات قريباً')}
        >
          <Text style={styles.menuIcon}>🔔</Text>
          <Text style={styles.menuText}>الإشعارات</Text>
          <Text style={styles.menuArrow}>←</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => Alert.alert('قريباً', 'الإعدادات قريباً')}
        >
          <Text style={styles.menuIcon}>⚙️</Text>
          <Text style={styles.menuText}>الإعدادات</Text>
          <Text style={styles.menuArrow}>←</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => Alert.alert('الدعم', 'للدعم: support@sweetandsalty.com')}
        >
          <Text style={styles.menuIcon}>💬</Text>
          <Text style={styles.menuText}>الدعم</Text>
          <Text style={styles.menuArrow}>←</Text>
        </TouchableOpacity>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>تسجيل الخروج</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Text style={styles.deleteButtonText}>حذف الحساب</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>الإصدار 1.0.0</Text>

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
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center'
  },
  profileCard: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15
  },
  avatarText: {
    fontSize: 36,
    color: '#fff',
    fontWeight: 'bold'
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5
  },
  email: {
    fontSize: 16,
    color: '#666',
    marginBottom: 3
  },
  phone: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20
  },
  editButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingHorizontal: 30,
    paddingVertical: 12
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  menu: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  menuIcon: {
    fontSize: 24,
    marginRight: 15
  },
  menuText: {
    flex: 1,
    fontSize: 18,
    color: '#333',
    textAlign: 'right'
  },
  menuArrow: {
    fontSize: 20,
    color: '#ccc'
  },
  actions: {
    marginTop: 30,
    paddingHorizontal: 20
  },
  logoutButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#FF6B35'
  },
  logoutButtonText: {
    color: '#FF6B35',
    fontSize: 18,
    fontWeight: 'bold'
  },
  deleteButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f44336'
  },
  deleteButtonText: {
    color: '#f44336',
    fontSize: 16,
    fontWeight: 'bold'
  },
  version: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginTop: 20
  },
  bottomPadding: {
    height: 30
  }
});
