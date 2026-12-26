import mongoose from 'mongoose';
const {Schema,model}=mongoose;
const userSchema=new Schema({name:{type:String,required:true,trim:true,maxlength:80},email:{type:String,required:true,unique:true,lowercase:true,trim:true,maxlength:254},passwordHash:{type:String,required:true,select:false}},{timestamps:true,versionKey:false});
const taskSchema=new Schema({owner:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},title:{type:String,required:true,trim:true,maxlength:120},description:{type:String,default:'',maxlength:1000},completed:{type:Boolean,default:false},priority:{type:String,enum:['low','medium','high'],default:'medium'}},{timestamps:true,versionKey:false});
const noteSchema=new Schema({owner:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},title:{type:String,required:true,trim:true,maxlength:120},content:{type:String,default:'',maxlength:10000},tags:{type:[String],default:[]},pinned:{type:Boolean,default:false}},{timestamps:true,versionKey:false});
taskSchema.index({owner:1,createdAt:-1});noteSchema.index({owner:1,createdAt:-1});
export const User=model('User',userSchema);export const Task=model('Task',taskSchema);export const Note=model('Note',noteSchema);
