import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app=express();
const port=process.env.PORT||3001;
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dataDir=process.env.VIBECARD_DATA_DIR?path.resolve(process.env.VIBECARD_DATA_DIR):path.join(root,'data');
const file=path.join(dataDir,'store.json');
app.use(cors());app.use(express.json({limit:'8mb'}));
async function store(){await mkdir(dataDir,{recursive:true});try{return JSON.parse(await readFile(file,'utf8'))}catch{return {designs:[],shares:[],rsvps:[]}}}
async function persist(data){await mkdir(dataDir,{recursive:true});await writeFile(file,JSON.stringify(data,null,2))}
const templates=[{id:1,title:'A little more sparkle',tag:'GIRLS',age:'1st',type:'invitation',premium:false,theme:'pink'},{id:2,title:'The big one',tag:'MILESTONE',age:'30th',type:'invitation',premium:true,theme:'lavender'},{id:3,title:'Wild about you',tag:'KIDS',age:'5th',type:'greeting',premium:false,theme:'mint'},{id:4,title:'Birthday in bloom',tag:'WOMEN',age:'',type:'greeting',premium:true,theme:'cream'},{id:5,title:'Level up!',tag:'TEENS',age:'16th',type:'invitation',premium:false,theme:'blue'},{id:6,title:'Party animal',tag:'BOYS',age:'7th',type:'invitation',premium:false,theme:'yellow'}];
app.get('/api/health',(_,res)=>res.json({ok:true,service:'VibeCard API'}));
app.get('/api/templates',(req,res)=>{let rows=templates;const q=(req.query.q||'').toLowerCase();if(q)rows=rows.filter(t=>JSON.stringify(t).toLowerCase().includes(q));if(req.query.age)rows=rows.filter(t=>t.age.toLowerCase()===String(req.query.age).toLowerCase());if(req.query.category)rows=rows.filter(t=>t.tag.toLowerCase()===String(req.query.category).toLowerCase());res.json(rows)});
app.get('/api/designs',async(req,res)=>{const s=await store();res.json(req.query.owner?s.designs.filter(x=>x.owner===req.query.owner):s.designs)});
app.post('/api/designs',async(req,res)=>{if(!req.body||typeof req.body!=='object')return res.status(400).json({error:'Design is required'});const s=await store(),design={id:randomUUID(),owner:req.body.owner||null,design:req.body.design||req.body,updatedAt:new Date().toISOString()};s.designs.push(design);await persist(s);res.status(201).json(design)});
app.post('/api/ai/generate',(req,res)=>{const {name='your favorite person',age='',mood='Playful & bright',details=''}=req.body||{};const words=String(mood).toLowerCase();const title=words.includes('sentimental')?'A day made for you':words.includes('funny')?'Aging like a legend':words.includes('minimal')?'A good day, made better':'It’s your kind of day';res.json({title,headline:`${name}${age?` is turning ${age}`:''}`,message:details||`Good people, great cake & all the ${words} moments. Come celebrate ${name}!`,concept:`A ${mood} birthday design for ${name}.`})});
app.post('/api/share',async(req,res)=>{if(!req.body?.design)return res.status(400).json({error:'Design is required'});const s=await store(),slug=randomUUID().replaceAll('-','').slice(0,10);s.shares.push({slug,design:req.body.design,createdAt:new Date().toISOString()});await persist(s);res.status(201).json({slug})});
app.get('/api/share/:slug',async(req,res)=>{const s=await store(),entry=s.shares.find(x=>x.slug===req.params.slug);if(!entry)return res.status(404).json({error:'Card not found'});res.json(entry)});
app.post('/api/rsvp',async(req,res)=>{const {slug,name,response}=req.body||{};if(!slug||!name||!response)return res.status(400).json({error:'slug, name, and response are required'});const s=await store();if(!s.shares.some(x=>x.slug===slug))return res.status(404).json({error:'Card not found'});const item={id:randomUUID(),slug,name,response,createdAt:new Date().toISOString()};s.rsvps.push(item);await persist(s);res.status(201).json(item)});
app.get('/api/rsvp/:slug',async(req,res)=>{const s=await store();res.json(s.rsvps.filter(x=>x.slug===req.params.slug))});
app.use(express.static(path.join(root,'dist')));app.get('*',(req,res)=>res.sendFile(path.join(root,'dist','index.html')));
app.listen(port,()=>console.log(`VibeCard API listening on http://localhost:${port}`));
