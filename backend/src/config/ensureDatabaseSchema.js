export async function ensureDatabaseSchema(pool) {
  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      phone VARCHAR(30),
      role ENUM('customer','owner','staff','delivery','admin') NOT NULL DEFAULT 'customer',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS laundry_shops (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      owner_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(160) NOT NULL,
      description TEXT,
      address VARCHAR(255) NOT NULL,
      city VARCHAR(100) NOT NULL,
      latitude DECIMAL(10,7) NULL,
      longitude DECIMAL(10,7) NULL,
      phone VARCHAR(30),
      rating DECIMAL(3,2) NOT NULL DEFAULT 0,
      is_approved BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES users(id),
      INDEX (city),
      INDEX (is_approved)
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS services (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      shop_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(120) NOT NULL,
      description TEXT,
      price_per_kg DECIMAL(10,2) NOT NULL,
      estimated_hours INT NOT NULL DEFAULT 24,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (shop_id) REFERENCES laundry_shops(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS bookings (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      customer_id BIGINT UNSIGNED NOT NULL,
      shop_id BIGINT UNSIGNED NOT NULL,
      token VARCHAR(40) NOT NULL UNIQUE,
      status ENUM('placed','confirmed','picked_up','washing','ready','out_for_delivery','delivered','cancelled') NOT NULL DEFAULT 'placed',
      quantity_kg DECIMAL(8,2) NOT NULL,
      total_amount DECIMAL(10,2) NOT NULL,
      pickup_address VARCHAR(255) NOT NULL,
      pickup_date DATE NOT NULL,
      pickup_slot VARCHAR(60) NOT NULL,
      notes TEXT,
      payment_method ENUM('cod') NOT NULL DEFAULT 'cod',
      payment_status ENUM('pending','paid') NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES users(id),
      FOREIGN KEY (shop_id) REFERENCES laundry_shops(id),
      INDEX (customer_id),
      INDEX (shop_id),
      INDEX (status)
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS booking_items (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      booking_id BIGINT UNSIGNED NOT NULL,
      service_id BIGINT UNSIGNED NOT NULL,
      service_name VARCHAR(120) NOT NULL,
      price_per_kg DECIMAL(10,2) NOT NULL,
      quantity_kg DECIMAL(8,2) NOT NULL,
      line_total DECIMAL(10,2) NOT NULL,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
      FOREIGN KEY (service_id) REFERENCES services(id)
    ) ENGINE=InnoDB`,
    `CREATE TABLE IF NOT EXISTS notifications (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      title VARCHAR(160) NOT NULL,
      message TEXT NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX (user_id, created_at)
    ) ENGINE=InnoDB`,
  ];

  for (const statement of statements) {
    await pool.query(statement);
  }
}
