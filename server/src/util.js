// Small helpers shared by the server parts.
export const IST=5.5*36e5;
export const today=(t=Date.now())=>new Date(t+IST).toISOString().slice(0,10);
export const season=(t=Date.now())=>today(t).slice(0,7);
export class Bad extends Error{constructor(code,status=400){super(code);this.status=status}}
// Codes leave out letters that look alike. 16 letters of 31 are about 79 bits.
const ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const rand=n=>{let s='';while(s.length<n)for(const b of crypto.getRandomValues(new Uint8Array(n*2)))if(b<248&&s.length<n)s+=ABC[b%31];return s};
export const cleanCode=c=>String(c||'').toUpperCase().replace(/[^0-9A-Z]/g,'');
export const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const RUDE=/fuck|shit|bitch|cunt|nigg|rape|porn|sex|penis|dick|whore|slut|nazi|hitler|chutiya|madarch|bhench|behench|gandu|randi|lund|bhosd|चूत|लंड|गांड|रंडी|मादर|भेनच/i;
export function cleanName(n){n=String(n||'').normalize('NFKC').replace(/\s+/g,' ').trim();
  if(!/^[\p{L}\p{M}\p{N} ]{2,18}$/u.test(n)||!/\p{L}/u.test(n)||(n.match(/\p{M}{3}/u)))throw new Bad('name');if(RUDE.test(n.replace(/ /g,'')))throw new Bad('rude');return n}
export const elo=(a,b,s,k=24)=>Math.round(k*(s-1/(1+10**((b-a)/400))));
