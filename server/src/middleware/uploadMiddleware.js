import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
const dir=path.resolve(process.env.UPLOAD_DIRECTORY||'./uploads');fs.mkdirSync(dir,{recursive:true});
const allowed=new Set(['.pdf','.jpg','.jpeg','.png']);
const upload=multer({storage:multer.diskStorage({destination:dir,filename:(req,file,cb)=>cb(null,crypto.randomUUID())}),limits:{fileSize:Number(process.env.MAX_FILE_SIZE||10485760),files:1},fileFilter:(req,file,cb)=>{const ext=path.extname(file.originalname).toLowerCase();cb(allowed.has(ext)&&['application/pdf','image/jpeg','image/png'].includes(file.mimetype)?null:new Error('Only PDF, JPG, JPEG and PNG files are allowed'),allowed.has(ext))}});
export default upload;
