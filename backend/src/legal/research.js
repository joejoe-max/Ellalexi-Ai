import { searchLiveLegalSources } from "../lib/liveLegalSearch.js";
import { generateWithFallback } from "../_lib/reasoning.js";
export default async function research(req,res) {
 if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed."});}
 const question=String(req.body?.question||"").trim();
 if(!question||question.length>5000)return res.status(400).json({error:"Enter a research question of up to 5,000 characters."});
 try {
  const retrieval=await searchLiveLegalSources(question);
  if(!retrieval.sources.length)return res.status(200).json({answer:"I could not retrieve a reliable Nigerian legal source for this question, so I won't guess at the law. Try narrowing the question by state, subject or type of legal issue, or verify it with a qualified Nigerian legal practitioner.",sources:[],warnings:retrieval.warnings||[]});
  const sourceContext=retrieval.sources.map((s,i)=>({id:i+1,title:s.title,publisher:s.publisher,url:s.url,authority:s.authority,status:s.status,excerpt:s.excerpt.slice(0,6500)}));
  const generated=await generateWithFallback({stage:"legal_research",systemInstruction:"You are EllaBrief's Nigerian legal research assistant. Answer only from the supplied retrieved source excerpts. Prioritise Nigerian primary legal sources. Cite sources inline as [1], [2] matching source IDs. Do not invent legislation, sections, cases, dates, quotations, legal effect or currentness. If sources do not answer a point, say so. Distinguish enacted law from proposals/news, and federal from state jurisdiction. Give a plain-English explanation, relevant authority, practical implications and uncertainties. This is general legal information, not legal advice.",parts:[{text:"Research question: "+question+"\n\nRetrieved source excerpts (only evidence you may rely on):\n"+JSON.stringify(sourceContext)}],generationConfig:{temperature:0.15,maxOutputTokens:2600},timeout:40000});
  return res.status(200).json({answer:String(generated.text||"").trim(),sources:sourceContext.map(({id,title,publisher,url,authority,status})=>({id,title,publisher,url,authority,status})),warnings:retrieval.warnings||[]});
 } catch {
  return res.status(503).json({error:"Live legal research is temporarily unavailable. Please try again shortly."});
 }
}
