require('dotenv').config();
const sequelize = require("../src/config/database");
const User = require("../src/models/user.model");
const Product = require("../src/models/product.model");

async function seedDatabase() {
  try {
    await sequelize.authenticate();
    console.log("Database connected");

    // Sync tables
    await sequelize.sync({ force: true });
    console.log("Tables synced");

    // Create sample users
    const users = await User.bulkCreate([
      {
        name: "John Doe",
        email: "john@example.com",
        password: "password123"
      },
      {
        name: "Jane Smith",
        email: "jane@example.com",
        password: "password123"
      },
      {
        name: "Bob Johnson",
        email: "bob@example.com",
        password: "password123"
      }
    ]);
    console.log(`✅ Created ${users.length} users`);

    // Create sample products
    const products = await Product.bulkCreate([
      {
        name: "Laptop",
        description: "High-performance laptop for professionals",
        price: 75000.00,
        stock: 15
      },
      {
        name: "Smartphone",
        description: "Latest 5G smartphone with amazing camera",
        price: 45000.00,
        stock: 30
      },
      {
        name: "Headphones",
        description: "Wireless noise-cancelling headphones",
        price: 8500.00,
        stock: 50
      },
      {
        name: "Smartwatch",
        description: "Fitness tracking smartwatch",
        price: 12000.00,
        stock: 25
      },
      {
        name: "Tablet",
        description: "10-inch tablet for work and entertainment",
        price: 35000.00,
        stock: 20
      }
    ]);
    console.log(`✅ Created ${products.length} products`);

    console.log("\n🎉 Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
