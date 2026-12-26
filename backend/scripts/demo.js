// Development-only temporary MongoDB. Data is discarded when this process stops.
import {MongoMemoryServer} from 'mongodb-memory-server';
import mongoose from 'mongoose';
import {randomBytes} from 'node:crypto';
import {createApp} from '../src/app.js';
const mongo=await MongoMemoryServer.create({binary:{version:'7.0.24'}});
await mongoose.connect(mongo.getUri());
const port=Number(process.env.PORT||3000);
const config={jwtSecret:randomBytes(32).toString('hex'),clientOrigin:'http://localhost:5173',production:false};
const server=createApp({config}).listen(port,'0.0.0.0',()=>console.log(`DEMO: API on ${port}; temporary MongoDB, no persistence after shutdown.`));
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(async()=>{await mongoose.disconnect();await mongo.stop();process.exit(0);}));
