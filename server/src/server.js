import 'dotenv/config';import app from './app.js';import connectDatabase from './config/database.js';
const port=Number(process.env.PORT)||4000;for(const key of ['JWT_SECRET','JWT_REFRESH_SECRET'])if(!process.env[key]||process.env[key].length<32)throw new Error(`${key} must be configured with at least 32 characters`);
await connectDatabase();app.listen(port,()=>console.log(`ProofPass API listening on ${port}`));
