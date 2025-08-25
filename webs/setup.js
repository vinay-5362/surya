const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './server/config.env' });

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    createDefaultAdmin();
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Create default admin user
async function createDefaultAdmin() {
  try {
    const Admin = require('./server/models/Admin');
    
    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: 'admin@careerportal.com' });
    
    if (existingAdmin) {
      console.log('Default admin user already exists');
      process.exit(0);
    }

    // Create default admin
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const admin = new Admin({
      name: 'System Administrator',
      email: 'admin@careerportal.com',
      password: hashedPassword,
      role: 'admin'
    });

    await admin.save();
    
    console.log('Default admin user created successfully!');
    console.log('Email: admin@careerportal.com');
    console.log('Password: admin123');
    console.log('\n⚠️  IMPORTANT: Change these credentials after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}
