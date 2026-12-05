import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export default async function auth(req,res,next){try{const token=(req.get('authorization')||'').replace(/^Bearer\s+/i,'');if(!token) return res.status(401).json({message:'Authentication required'});const p=jwt.verify(token,process.env.JWT_SECRET,{issuer:'proofpass'});const user=await User.findById(p.sub);if(!user||user.status!=='active')return res.status(401).json({message:'Invalid or inactive account'});req.user=user;next()}catch{return res.status(401).json({message:'Invalid or expired access token'})}}
