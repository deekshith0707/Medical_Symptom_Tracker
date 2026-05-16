require('dotenv').config();
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

console.log('JWT_SECRET from env:', JWT_SECRET);

const payload = { userId: 'test', email: 'test@example.com', role: 'PATIENT' };
const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
console.log('Generated token:', token);

try {
  const verified = jwt.verify(token, JWT_SECRET);
  console.log('Verified payload:', verified);
} catch (error) {
  console.log('Verification error:', error.message);
}
