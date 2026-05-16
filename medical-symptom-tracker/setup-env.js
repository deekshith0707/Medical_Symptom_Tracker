const fs = require('fs');
const path = require('path');

const envContent = `# Database
DATABASE_URL="file:./dev.db"

# JWT Secret - Change this in production!
JWT_SECRET="your-super-secret-jwt-key-change-in-production-${Math.random().toString(36).substring(2, 15)}"

# Node Environment
NODE_ENV="development"
`;

const envPath = path.join(__dirname, '.env.local');
fs.writeFileSync(envPath, envContent);

console.log('✅ Environment file created successfully!');
console.log('📁 File created at:', envPath);
console.log('\n🚀 You can now run the application with: npm run dev');
