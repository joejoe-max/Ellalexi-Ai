import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, FileText, Flame, Newspaper, Scale, Search, ShieldCheck, Sparkles, House, BriefcaseBusiness, ShoppingBag, Siren } from "lucide-react";
import { useEffect, useState } from "react";
import { apiUrl } from "../lib/api";
const tools=[
{to:"/upload",icon:FileText,label:"Documents",title:"Understand a document",copy:"Break down agreements, letters and important paperwork.",tone:"orange"},
{to:"/ask-ella",icon:Sparkles,label:"Ask Ella",title:"Talk through a question",copy:"Get clear answers to everyday Nigerian legal questions.",tone:"plum"},
{to:"/rights",icon:ShieldCheck,label:"Know your rights",title:"Know where you stand",copy:"Explore practical guidance for situations that affect daily life.",tone:"green"},
{to:"/legal-research",icon:Search,label:"Legal research",title:"Explore the law",copy:"Look into legal principles, statutes and authorities.",tone:"blue"},
{to:"/court-procedures",icon:Scale,label:"Court procedures",title:"Know what happens next",copy:"Understand common processes and what to prepare.",tone:"amber"},
{to:"/news",icon:Newspaper,label:"Daily Tea",title:"Stay in the know",copy:"Read stories and developments with useful context.",tone:"rose"}];
const topics=[[Siren,"Police & arrest"],[House,"Tenancy"],[BriefcaseBusiness,"Workplace"],[ShoppingBag,"Consumer issues"]];
function DailyBrief(){const [story,setStory]=useState(null);useEffect(()=>{let active=true;fetch(apiUrl("/api/news/feed?category=latest")).then(r=>r.ok?r.json():Promise.reject()).then(data=>{if(active)setStory(data.stories?.[0]||null)}).catch(()=>{});return()=>{active=false}},[]);return <Link to="/news" className="app-feature-card"><span className="app-feature-icon"><Newspaper size={21}/></span><div className="app-feature-content"><span className="app-card-kicker">DAILY TEA · LATEST STORIES</span><h3>{story?.headline||"A clearer view of what’s happening."}</h3><p>{story?.publisher||"Stories, legal developments and co