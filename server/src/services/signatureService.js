import crypto from 'node:crypto';
import fs from 'node:fs';
const sortDeep = (value) => Array.isArray(value) ? value.map(sortDeep) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map((k)=>[k,sortDeep(value[k])])) : value;
export const canonical = (data) => JSON.stringify(sortDeep(data));
export const loadKey = (value) => value?.includes('-----BEGIN') ? value.replace(/\\n/g,'\n') : value ? fs.readFileSync(value,'utf8') : undefined;
export function sign(data){const privateKey=loadKey(process.env.ISSUER_PRIVATE_KEY); if(!privateKey) throw new Error('Issuer signing key is not configured'); const payload=canonical(data); return {sha256:crypto.createHash('sha256').update(payload).digest('hex'),signature:crypto.sign('RSA-SHA256',Buffer.from(payload),privateKey).toString('base64')};}
export function verify(data,signature,publicKey){if(!publicKey)return false;const payload=canonical(data);return crypto.verify('RSA-SHA256',Buffer.from(payload),loadKey(publicKey),Buffer.from(signature,'base64'));}
