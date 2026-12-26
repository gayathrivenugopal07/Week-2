export class HttpError extends Error {constructor(status,message){super(message);this.status=status;}}
export function objectBody(body,allowed){
 if(!body||typeof body!=='object'||Array.isArray(body))throw new HttpError(400,'A JSON object is required.');
 const unknown=Object.keys(body).filter(k=>!allowed.includes(k));if(unknown.length)throw new HttpError(400,'Unknown fields: '+unknown.join(', '));return body;
}
function text(value,name,max,required=false){if(typeof value!=='string'||value.length>max||(required&&!value.trim()))throw new HttpError(400,`${name} must be ${required?'a non-empty':'a'} string of at most ${max} characters.`);return value.trim();}
export function credentials(body,register=false){
 objectBody(body,register?['name','email','password']:['email','password']);
 const email=text(body.email,'Email',254,true).toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new HttpError(400,'A valid email address is required.');
 const password=body.password;if(typeof password!=='string'||password.length<8||Buffer.byteLength(password)>72)throw new HttpError(400,'Password must be at least 8 characters and at most 72 UTF-8 bytes.');
 return {email,password,...(register?{name:text(body.name,'Name',80,true)}:{})};
}
export function resourceBody(body,kind,partial=false){
 const allowed=kind==='tasks'?['title','description','completed','priority']:['title','content','tags','pinned'];objectBody(body,allowed);
 if(!Object.keys(body).length)throw new HttpError(400,'Provide at least one field.');
 const out={};if(!partial||'title'in body)out.title=text(body.title,'Title',120,true);
 const field=kind==='tasks'?'description':'content';if(field in body)out[field]=text(body[field],field,kind==='tasks'?1000:10000);
 const boolean=kind==='tasks'?'completed':'pinned';if(boolean in body){if(typeof body[boolean]!=='boolean')throw new HttpError(400,boolean+' must be true or false.');out[boolean]=body[boolean];}
 if(kind==='tasks'&&'priority'in body){if(!['low','medium','high'].includes(body.priority))throw new HttpError(400,'Priority must be low, medium, or high.');out.priority=body.priority;}
 if(kind==='notes'&&'tags'in body){if(!Array.isArray(body.tags)||body.tags.length>8)throw new HttpError(400,'Tags must be an array of at most 8 strings.');out.tags=[...new Set(body.tags.map(t=>text(t,'Tag',30,true)))];}
 return out;
}
