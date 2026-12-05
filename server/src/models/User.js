import mongoose from 'mongoose';
const schema = new mongoose.Schema({ fullName:{type:String,required:true,trim:true,maxlength:120}, email:{type:String,required:true,unique:true,lowercase:true,trim:true,index:true}, passwordHash:{type:String,required:true,select:false}, role:{type:String,enum:['issuer','holder','verifier'],required:true,index:true}, status:{type:String,enum:['active','suspended'],default:'active'}, refreshTokenHash:{type:String,select:false}, organization:{type:String,trim:true,maxlength:160} },{timestamps:true});
export default mongoose.model('User',schema);
