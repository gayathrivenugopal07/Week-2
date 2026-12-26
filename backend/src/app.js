import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import {rateLimit} from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
import {User,Task,Note} from './models.js';
import {HttpError,credentials,resourceBody} from './validation.js';
export function createApp({config,rateLimits=true,serveFrontend=true}){
 const app=express();app.disable('x-powered-by');app.use(helmet());
 app.use(cors({origin:config.clientOrigin}));app.use(express.json({limit:'32kb'}));
 if(rateLimits)app.use('/api',rateLimit({windowMs:15*60*1000,limit:500,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Too many requests. Please try later.'}}));
 const auth=express.Router();
 if(rateLimits)auth.use(rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Too many authentication attempts. Please try later.'}}));
 const safeUser=u=>({id:u._id.toString(),name:u.name,email:u.email});
 const tokenFor=u=>jwt.sign({},config.jwtSecret,{algorithm:'HS256',subject:u._id.toString(),expiresIn:'1h',issuer:'week-2-api',audience:'week-2-client'});
 auth.post('/register',async(req,res)=>{const {name,email,password}=credentials(req.body,true);const passwordHash=await bcrypt.hash(password,12);const user=await User.create({name,email,passwordHash});res.status(201).json({user:safeUser(user),token:tokenFor(user),expiresIn:3600});});
 auth.post('/login',async(req,res)=>{const {email,password}=credentials(req.body);const user=await User.findOne({email}).select('+passwordHash');
 // Always perform a bcrypt comparison, including for an unknown email.
 const valid=await bcrypt.compare(password,user?.passwordHash||'$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW');
 if(!user||!valid)throw new HttpError(401,'Invalid email or password.');res.json({user:safeUser(user),token:tokenFor(user),expiresIn:3600});});
 app.use('/api/auth',auth);
 async function requireAuth(req,res,next){const header=req.get('authorization')||'';const match=header.match(/^Bearer ([^ ]+)$/);if(!match)throw new HttpError(401,'A Bearer token is required.');let payload;
 try{payload=jwt.verify(match[1],config.jwtSecret,{algorithms:['HS256'],issuer:'week-2-api',audience:'week-2-client'});}catch{throw new HttpError(401,'Invalid or expired token.');}
 if(typeof payload.sub!=='string'||!mongoose.isObjectIdOrHexString(payload.sub))throw new HttpError(401,'Invalid token subject.');
 const user=await User.findById(payload.sub);if(!user)throw new HttpError(401,'Account not found.');req.user=user;next();}
 app.get('/api/auth/me',requireAuth,(req,res)=>res.json({user:safeUser(req.user)}));
 app.get('/api/health',(req,res)=>{const ready=mongoose.connection.readyState===1;res.status(ready?200:503).json({status:ready?'ok':'unavailable',database:ready?'connected':'disconnected'});});
 for(const [kind,Model] of [['tasks',Task],['notes',Note]]){
 const router=express.Router();router.use(requireAuth);
 router.param('id',(req,res,next,id)=>{if(!mongoose.isObjectIdOrHexString(id))throw new HttpError(400,'Invalid resource ID.');next();});
 router.get('/',async(req,res)=>{
 const allowedQuery=kind==='tasks'?['page','limit','completed']:['page','limit'];if(Object.keys(req.query).some(k=>!allowedQuery.includes(k)))throw new HttpError(400,'Unknown query parameter.');
 const raw=req.query.limit??'20',pageRaw=req.query.page??'1';if(typeof raw!=='string'||typeof pageRaw!=='string'||!/^\d+$/.test(raw)||!/^\d+$/.test(pageRaw))throw new HttpError(400,'Page and limit must be positive integers.');
 const limit=Number(raw),page=Number(pageRaw);if(limit<1||limit>100||!Number.isSafeInteger(page)||page<1||page>10000)throw new HttpError(400,'Limit must be 1-100 and page 1-10000.');
 const filter={owner:req.user._id};if(kind==='tasks'&&req.query.completed!==undefined){if(!['true','false'].includes(req.query.completed))throw new HttpError(400,'Completed must be true or false.');filter.completed=req.query.completed==='true';}
 const [data,total]=await Promise.all([Model.find(filter).sort(kind==='notes'?{pinned:-1,createdAt:-1,_id:-1}:{createdAt:-1,_id:-1}).skip((page-1)*limit).limit(limit),Model.countDocuments(filter)]);res.json({data,pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
 });
 router.post('/',async(req,res)=>{const data=await Model.create({...resourceBody(req.body,kind),owner:req.user._id});res.status(201).json({data});});
 router.get('/:id',async(req,res)=>{const data=await Model.findOne({_id:req.params.id,owner:req.user._id});if(!data)throw new HttpError(404,'Resource not found.');res.json({data});});
 router.patch('/:id',async(req,res)=>{const changes=resourceBody(req.body,kind,true);const data=await Model.findOneAndUpdate({_id:req.params.id,owner:req.user._id},{$set:changes},{new:true,runValidators:true});if(!data)throw new HttpError(404,'Resource not found.');res.json({data});});
 router.delete('/:id',async(req,res)=>{const data=await Model.findOneAndDelete({_id:req.params.id,owner:req.user._id});if(!data)throw new HttpError(404,'Resource not found.');res.status(204).end();});
 app.use('/api/'+kind,router);
 }
 app.use('/api',(req,res)=>res.status(404).json({error:'API route not found.'}));
 const dist=fileURLToPath(new URL('../../frontend/dist/',import.meta.url));
 if(serveFrontend&&existsSync(dist)){app.use(express.static(dist));app.get('/{*path}',(req,res)=>res.sendFile(dist+'index.html'));}
 app.use((req,res)=>res.status(404).json({error:'Route not found.'}));
 app.use((err,req,res,next)=>{if(res.headersSent)return next(err);if(err.code===11000)return res.status(409).json({error:'An account with this email already exists.'});
 if(err.type==='entity.parse.failed')return res.status(400).json({error:'Invalid JSON body.'});if(err.type==='entity.too.large')return res.status(413).json({error:'Request body is too large.'});
 if(err.name==='ValidationError')return res.status(400).json({error:'Invalid data.'});const status=err.status>=400&&err.status<=599?err.status:500;if(status===500)console.error('Internal server error:',err.name);res.status(status).json({error:status===500?'Internal server error.':err.message});});
 return app;
}
