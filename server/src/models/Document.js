import mongoose from 'mongoose';
const schema=new mongoose.Schema({originalName:{type:String,required:true},storageName:{type:String,required:true,unique:true,select:false},mimeType:{type:String,required:true},size:{type:Number,required:true},sha256:{type:String,required:true},owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},status:{type:String,enum:['active','deleted'],default:'active'}},{timestamps:true});
export default mongoose.model('Document',schema);
