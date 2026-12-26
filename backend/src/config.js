export function readConfig(env=process.env) {
 const port=Number(env.PORT||3000);
 if(!Number.isInteger(port)||port<1||port>65535)throw new Error('PORT must be a valid port.');
 if(!env.MONGODB_URI)throw new Error('Set MONGODB_URI in backend/.env.');
 if(!env.JWT_SECRET||Buffer.byteLength(env.JWT_SECRET)<32)throw new Error('JWT_SECRET must contain at least 32 bytes.');
 return {port,mongoUri:env.MONGODB_URI,jwtSecret:env.JWT_SECRET,clientOrigin:env.CLIENT_ORIGIN||'http://localhost:5173',production:env.NODE_ENV==='production'};
}
