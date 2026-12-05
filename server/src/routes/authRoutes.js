import {Router} from 'express';import {register,login,logout,me,refresh} from '../controllers/authController.js';import auth from '../middleware/authMiddleware.js';
const r=Router();r.post('/register',register);r.post('/login',login);r.post('/refresh',refresh);r.post('/logout',auth,logout);r.get('/me',auth,me);export default r;
