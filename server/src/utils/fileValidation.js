import crypto from 'node:crypto';
export function validateMagic(buffer,mime){return (mime==='application/pdf'&&buffer.subarray(0,5).toString()==='%PDF-')||(mime==='image/png'&&buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))||(mime==='image/jpeg'&&buffer[0]===255&&buffer[1]===216&&buffer.at(-2)===255&&buffer.at(-1)===217)}
export const sha256=(buffer)=>crypto.createHash('sha256').update(buffer).digest('hex');
