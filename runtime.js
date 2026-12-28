// Second Shift browser runtime: runs the published agent network in the page.
// Deterministic core (scorer/ledger/queue) works with no key; optional BYOK
// sends the chat to a visitor-configured OpenAI-compatible router only.
export const OPPORTUNITIES=[
 {title:"Open Agentic Web Challenge",payer:"Cognizant",prize:5000,p:0.04,hours:14,human:30,days:13},
 {title:"Cloud9 x JetBrains mini game",payer:"Cloud9/JetBrains",prize:5000,p:0.05,hours:24,human:30,days:14},
 {title:"Meshy Build in Public video",payer:"Meshy",prize:40,p:0.8,hours:6,human:20,days:20},
 {title:"Freelancehunt SMM pilot",payer:"Client via Safe escrow",prize:110,p:0.08,hours:8,human:15,days:5},
 {title:"Bytex indicator track",payer:"Bytex",prize:50,p:0.15,hours:4,human:10,days:8}];
export function score(o){const ev=o.prize*o.p;const urg=1+(o.days<=3?0.6:o.days<=7?0.3:0);
 const s=(ev/Math.max(o.hours,0.1))*urg/(1+o.human/120);
 return {ev:Math.round(ev*100)/100,score:Math.round(s*100)/100,
  verdict:s>=8?"do it":s>=3?"worth a shot":s>=1?"only if idle":"skip"};}
export function rank(list=OPPORTUNITIES){return list.map(o=>({...o,...score(o)}))
 .sort((a,b)=>b.score-a.score);}
export function answer(q){
 q=q.toLowerCase();
 if(q.includes("ledger"))return "Ledger rule: only net withdrawable money counts. The agent refuses to spend beyond what it has earned, and every outward action waits in the human approval queue.";
 if(q.includes("approval")||q.includes("queue"))return "Approval queue: submission packets are prepared by the agent and stop here. The human confirms accounts, submissions and payouts. Nothing is submitted, posted or paid automatically.";
 const m=q.match(/\$?(\d[\d,]*).*?(\d+(?:\.\d+)?)\s*%/);
 if(m){const prize=+m[1].replace(/,/g,""),p=+m[2]/100;
  const hours=+(q.match(/(\d+)\s*agent hours/)?.[1]||10);
  const human=+(q.match(/(\d+)\s*human minutes/)?.[1]||30);
  const days=+(q.match(/(\d+)\s*days/)?.[1]||14);
  const r=score({prize,p,hours,human,days});
  return `Scorer: EV $${r.ev}, score ${r.score} EV/agent-hour adjusted — verdict: ${r.verdict}. Win probability is an estimate, not a promise.`;}
 const top=rank().slice(0,3).map((o,i)=>`${i+1}. ${o.title} (${o.payer}) — EV $${o.ev}, score ${o.score}, ${o.verdict}`).join("\n");
 return "Shift lead → scout + scorer. Work on next:\n"+top+"\nNext human step: approve the top packet before any submission.";}
export async function byokChat(key,model,url,q){
 const r=await fetch(url.replace(/\/$/,"")+"/chat/completions",{method:"POST",
  headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},
  body:JSON.stringify({model:model||"alibaba/qwen3.8-flash",messages:[
   {role:"system",content:"You are shift_lead of Second Shift. Delegate mentally to scout/scorer/preparer. Never claim to submit or spend. Ranked data: "+JSON.stringify(rank())},
   {role:"user",content:q}]})});
 if(!r.ok)throw new Error("Router error "+r.status);
 const j=await r.json();return j.choices[0].message.content;}
