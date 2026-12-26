import 'dotenv/config';
import mongoose from 'mongoose';
import {createApp} from './app.js';
import {readConfig} from './config.js';
try{
 const config=readConfig();await mongoose.connect(config.mongoUri,{serverSelectionTimeoutMS:10000});
 const server=createApp({config}).listen(config.port,'0.0.0.0',()=>console.log(`API ready on port ${config.port}`));
 for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{server.close(async()=>{await mongoose.disconnect();process.exit(0);});setTimeout(()=>process.exit(1),10000).unref();});
}catch(error){console.error('Startup failed:',error.message);process.exit(1);}
