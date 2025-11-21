const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database(path.join(__dirname, 'restaurant.db'), (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Database connected successfully');
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      phone TEXT UNIQUE,
      password TEXT,
      name TEXT,
      profile_image TEXT,
      google_id TEXT,
      two_factor_enabled INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Addresses table
    db.run(`CREATE TABLE IF NOT EXISTS addresses (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      label TEXT,
      address_line TEXT,
      city TEXT,
      postal_code TEXT,
      delivery_instructions TEXT,
      is_default INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`);

    // OTP table
    db.run(`CREATE TABLE IF NOT EXISTS otp_codes (
      id TEXT PRIMARY KEY,
      phone TEXT,
      code TEXT,
      expires_at DATETIME,
      verified INTEGER DEFAULT 0
    )`);

    // Categories table
    db.run(`CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name_en TEXT,
      name_ar TEXT,
      icon TEXT,
      order_index INTEGER
    )`);

    // Products table
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      category_id TEXT,
      name_en TEXT,
      name_ar TEXT,
      description_en TEXT,
      description_ar TEXT,
      price REAL,
      image TEXT,
      is_featured INTEGER DEFAULT 0,
      order_count INTEGER DEFAULT 0,
      rating REAL DEFAULT 4.5,
      available INTEGER DEFAULT 1,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    )`);

    // Orders table
    db.run(`CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      address_id TEXT,
      items TEXT,
      total_price REAL,
      status TEXT,
      delivery_time TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (address_id) REFERENCES addresses(id)
    )`);

    // Favorites table
    db.run(`CREATE TABLE IF NOT EXISTS favorites (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      order_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (order_id) REFERENCES orders(id)
    )`);

    // Offers table
    db.run(`CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY,
      title_en TEXT,
      title_ar TEXT,
      description_en TEXT,
      description_ar TEXT,
      discount_percent REAL,
      valid_until DATETIME,
      image TEXT
    )`);

    // Initialize demo data
    initializeDemoData();
  });
}

function initializeDemoData() {
  // Check if categories exist
  db.get('SELECT COUNT(*) as count FROM categories', [], (err, row) => {
    if (err) {
      console.error(err);
      return;
    }

    if (row.count === 0) {
      const categories = [
        { id: 'cat1', name_en: 'Meals', name_ar: 'وجبات', icon: '🍽️', order_index: 1 },
        { id: 'cat2', name_en: 'Drinks', name_ar: 'مشروبات', icon: '🥤', order_index: 2 },
        { id: 'cat3', name_en: 'Desserts', name_ar: 'حلويات', icon: '🍰', order_index: 3 },
        { id: 'cat4', name_en: 'Sandwiches', name_ar: 'سندويشات', icon: '🥪', order_index: 4 },
        { id: 'cat5', name_en: 'Coffee', name_ar: 'قهوة', icon: '☕', order_index: 5 },
        { id: 'cat6', name_en: 'Breakfast', name_ar: 'فطور', icon: '🍳', order_index: 6 }
      ];

      const stmt = db.prepare('INSERT INTO categories (id, name_en, name_ar, icon, order_index) VALUES (?, ?, ?, ?, ?)');
      categories.forEach(cat => {
        stmt.run(cat.id, cat.name_en, cat.name_ar, cat.icon, cat.order_index);
      });
      stmt.finalize();

      // Add products
      const products = [
        { id: 'p1', category_id: 'cat1', name_en: 'Grilled Chicken', name_ar: 'دجاج مشوي', description_en: 'Tender grilled chicken with special sauce', description_ar: 'دجاج مشوي طري مع صلصة خاصة', price: 45.00, image: '🍗', is_featured: 1, order_count: 245 },
        { id: 'p2', category_id: 'cat1', name_en: 'Beef Shawarma', name_ar: 'شاورما لحم', description_en: 'Premium beef shawarma plate', description_ar: 'صحن شاورما لحم فاخر', price: 38.00, image: '🥙', is_featured: 1, order_count: 189 },
        { id: 'p3', category_id: 'cat2', name_en: 'Fresh Orange Juice', name_ar: 'عصير برتقال طازج', description_en: 'Freshly squeezed orange juice', description_ar: 'عصير برتقال طازج معصور', price: 15.00, image: '🍊', is_featured: 0, order_count: 312 },
        { id: 'p4', category_id: 'cat2', name_en: 'Iced Latte', name_ar: 'لاتيه مثلج', description_en: 'Cold espresso with milk', description_ar: 'اسبريسو بارد مع حليب', price: 18.00, image: '🧋', is_featured: 0, order_count: 156 },
        { id: 'p5', category_id: 'cat3', name_en: 'Chocolate Cake', name_ar: 'كيك شوكولاتة', description_en: 'Rich chocolate cake slice', description_ar: 'قطعة كيك شوكولاتة غنية', price: 25.00, image: '🍰', is_featured: 1, order_count: 198 },
        { id: 'p6', category_id: 'cat3', name_en: 'Cheesecake', name_ar: 'تشيز كيك', description_en: 'Creamy cheesecake with berries', description_ar: 'تشيز كيك كريمي مع التوت', price: 28.00, image: '🍰', is_featured: 0, order_count: 167 },
        { id: 'p7', category_id: 'cat4', name_en: 'Chicken Club', name_ar: 'كلوب دجاج', description_en: 'Triple decker chicken sandwich', description_ar: 'ساندويش دجاج ثلاثي الطبقات', price: 32.00, image: '🥪', is_featured: 0, order_count: 143 },
        { id: 'p8', category_id: 'cat4', name_en: 'Cheese Burger', name_ar: 'برجر جبن', description_en: 'Classic cheeseburger with fries', description_ar: 'برجر جبن كلاسيكي مع بطاطس', price: 35.00, image: '🍔', is_featured: 1, order_count: 276 },
        { id: 'p9', category_id: 'cat5', name_en: 'Espresso', name_ar: 'اسبريسو', description_en: 'Double shot espresso', description_ar: 'اسبريسو مزدوج', price: 12.00, image: '☕', is_featured: 0, order_count: 289 },
        { id: 'p10', category_id: 'cat5', name_en: 'Cappuccino', name_ar: 'كابتشينو', description_en: 'Classic cappuccino', description_ar: 'كابتشينو كلاسيكي', price: 16.00, image: '☕', is_featured: 0, order_count: 234 },
        { id: 'p11', category_id: 'cat6', name_en: 'Full Breakfast', name_ar: 'فطور كامل', description_en: 'Eggs, toast, beans and sausage', description_ar: 'بيض، توست، فاصوليا وسجق', price: 42.00, image: '🍳', is_featured: 1, order_count: 201 },
        { id: 'p12', category_id: 'cat6', name_en: 'Pancakes', name_ar: 'بان كيك', description_en: 'Fluffy pancakes with syrup', description_ar: 'بان كيك طري مع شراب', price: 28.00, image: '🥞', is_featured: 0, order_count: 178 }
      ];

      const pstmt = db.prepare('INSERT INTO products (id, category_id, name_en, name_ar, description_en, description_ar, price, image, is_featured, order_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
      products.forEach(p => {
        pstmt.run(p.id, p.category_id, p.name_en, p.name_ar, p.description_en, p.description_ar, p.price, p.image, p.is_featured, p.order_count);
      });
      pstmt.finalize();

      // Add offers
      const offers = [
        { id: 'off1', title_en: '50% OFF First Order', title_ar: 'خصم 50٪ على الطلب الأول', description_en: 'Get 50% discount on your first order', description_ar: 'احصل على خصم 50٪ على طلبك الأول', discount_percent: 50, valid_until: '2025-12-31', image: '🎉' },
        { id: 'off2', title_en: 'Free Delivery', title_ar: 'توصيل مجاني', description_en: 'Free delivery on orders above 100 SAR', description_ar: 'توصيل مجاني للطلبات فوق 100 ريال', discount_percent: 0, valid_until: '2025-12-31', image: '🚚' },
        { id: 'off3', title_en: 'Buy 1 Get 1 Free', title_ar: 'اشتري واحد واحصل على الثاني مجاناً', description_en: 'On selected desserts', description_ar: 'على الحلويات المختارة', discount_percent: 50, valid_until: '2025-12-31', image: '🍰' }
      ];

      const ostmt = db.prepare('INSERT INTO offers (id, title_en, title_ar, description_en, description_ar, discount_percent, valid_until, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
      offers.forEach(o => {
        ostmt.run(o.id, o.title_en, o.title_ar, o.description_en, o.description_ar, o.discount_percent, o.valid_until, o.image);
      });
      ostmt.finalize();

      console.log('Demo data initialized');
    }
  });
}

module.exports = db;
