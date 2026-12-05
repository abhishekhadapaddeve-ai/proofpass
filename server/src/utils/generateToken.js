import jwt from 'jsonwebtoken';
export default (user) => jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: '15m', issuer: 'proofpass' });
