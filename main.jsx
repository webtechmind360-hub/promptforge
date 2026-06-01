// Service Worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/promptforge/sw.js');
  });
}

import { createRoot } from 'https://esm.sh/react-dom@18/client';
import { useState, useEffect } from 'https://esm.sh/react@18';
import { Sparkles, Clock, Settings, Copy, Bookmark, Moon, Sun, Key, Languages, Trash2, Info, ChevronRight, Star, Check, Type, Image, Code2, Wifi, Battery, Signal, Eye, EyeOff, AlertCircle, X, Video, ChevronDown } from 'https://esm.sh/lucide-react@0.383.0';

const AI_BY_TYPE = {
  text: [
    { id:"chatgpt",    label:"ChatGPT (OpenAI)" },
    { id:"claude",     label:"Claude (Anthropic)" },
    { id:"gemini",     label:"Gemini (Google)" },
    { id:"gemini-adv", label:"Gemini Advanced" },
    { id:"grok",       label:"Grok (xAI)" },
    { id:"mistral",    label:"Mistral Large" },
    { id:"llama",      label:"Llama (Meta)" },
  ],
  image: [
    { id:"dalle",      label:"DALL-E (OpenAI)" },
    { id:"midjourney", label:"Midjourney" },
    { id:"stable",     label:"Stable Diffusion" },
    { id:"gemini-img", label:"Gemini Imagen" },
    { id:"higgsfield", label:"HiggField" },
  ],
  video: [
    { id:"sora",       label:"Sora (OpenAI)" },
    { id:"runway",     label:"Runway ML" },
    { id:"higgsfield", label:"HiggField" },
    { id:"gemini-vid", label:"Gemini Video" },
  ],
  code: [
    { id:"chatgpt",    label:"ChatGPT (OpenAI)" },
    { id:"claude",     label:"Claude (Anthropic)" },
    { id:"gemini",     label:"Gemini (Google)" },
    { id:"copilot",    label:"GitHub Copilot" },
    { id:"cursor",     label:"Cursor" },
    { id:"windsurf",   label:"Windsurf" },
    { id:"vscode",     label:"VS Code + Copilot" },
    { id:"idx",        label:"Project IDX (Google)" },
    { id:"mistral",    label:"Mistral Codestral" },
  ],
};

const TYPE_OPTIONS = [
  { id:"text",  label:"Testo",    Icon:Type,  color:"#007AFF", bg:"#E8F2FF" },
  { id:"image", label:"Immagine", Icon:Image, color:"#FF9500", bg:"#FFF3E0" },
  { id:"video", label:"Video",    Icon:Video, color:"#FF3B30", bg:"#FFE8E8" },
  { id:"code",  label:"Codice",   Icon:Code2, color:"#34C759", bg:"#E8FFF0" },
];

const SYSTEM_PROMPT = `Sei un esperto di prompt engineering. Trasforma una richiesta semplice in un prompt professionale ottimizzato.
Regole:
- Rispondi SOLO con il prompt generato, senza spiegazioni o prefazioni
- Il prompt deve essere in inglese
- Adatta il prompt al tipo di output (testo, immagine, video, codice) e all'AI/IDE specificata
- Per immagini: includi stile, illuminazione, composizione, aspect ratio, qualità
- Per video: includi stile visivo, durata, transizioni, mood, camera movement
- Per codice: includi linguaggio, pattern, best practice, output atteso, edge cases
- Per testo: includi tono, formato, lunghezza, obiettivo, pubblico target
- Per IDE (VS Code, Cursor, Windsurf, Project IDX): struttura come istruzione per l'AI dell'IDE`;

function formatTime(ts) {
  const d = Date.now() - ts;
  if (d < 60000) return "Ora";
  if (d < 3600000) return `${Math.floor(d/60000)} min fa`;
  if (d < 86400000) return `${Math.floor(d/3600000)} ore fa`;
  return `${Math.floor(d/86400000)} giorni fa`;
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
:root{--bg:#F2F2F7;--card:#fff;--card2:#F9F9FB;--border:rgba(0,0,0,0.08);--text:#1C1C1E;--text2:#6C6C70;--text3:#AEAEB2;--accent:#007AFF;--al:#E8F2FF;--green:#34C759;--red:#FF3B30;--orange:#FF9500;--r:16px;--rs:10px;--sh:0 2px 12px rgba(0,0,0,0.07)}
.dark{--bg:#000;--card:#1C1C1E;--card2:#2C2C2E;--border:rgba(255,255,255,0.08);--text:#fff;--text2:#AEAEB2;--text3:#636366;--al:#001F3F;--sh:0 2px 12px rgba(0,0,0,0.4)}
body{font-family:'Inter',-apple-system,sans-serif;background:var(--bg)}
.wrap{min-height:100dvh;background:var(--bg);position:relative;max-width:430px;margin:0 auto;padding-bottom:80px}
.sb{display:flex;justify-content:space-between;align-items:center;padding:env(safe-area-inset-top,14px) 24px 8px;position:sticky;top:0;z-index:100;background:var(--bg)}
.sb-t{font-size:15px;font-weight:600;color:var(--text);letter-spacing:-0.3px}
.sb-i{display:flex;gap:6px;align-items:center;color:var(--text)}
.hdr{padding:4px 20px 16px;display:flex;justify-content:space-between;align-items:center}
.hdr-t{font-size:28px;font-weight:700;color:var(--text);letter-spacing:-0.5px}
.hdr-s{font-size:13px;color:var(--text2);margin-top:2px}
.ibtn{width:36px;height:36px;border-radius:50%;background:var(--card);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:var(--sh);color:var(--text2)}
.tabs{display:flex;margin:0 20px 20px;background:var(--card2);border-radius:var(--rs);padding:3px;gap:2px}
.tab{flex:1;padding:7px 0;border-radius:8px;font-size:13px;font-weight:500;color:var(--text2);text-align:center;cursor:pointer;transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:5px}
.tab.on{background:var(--card);color:var(--text);box-shadow:var(--sh);font-weight:600}
.sec{padding:0 20px 20px}
.lbl{font-size:11px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:10px}
.card{background:var(--card);border-radius:var(--r);padding:16px;box-shadow:var(--sh);border:1px solid var(--border)}
.ta{width:100%;border:none;outline:none;background:transparent;font-size:16px;color:var(--text);font-family:'Inter',sans-serif;resize:none;min-height:80px;line-height:1.5}
.ta::placeholder{color:var(--text3)}
.tf{display:flex;justify-content:space-between;margin-top:12px;padding-top:12px;border-top:1px solid var(--border);font-size:12px;color:var(--text3)}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{padding:7px 14px;border-radius:20px;font-size:13px;font-weight:500;cursor:pointer;border:1.5px solid var(--border);background:var(--card);color:var(--text2);display:flex;align-items:center;gap:6px;transition:all 0.15s}
.chip.on{border-color:var(--accent);background:var(--al);color:var(--accent)}
.chip:active{transform:scale(0.95)}
.selw{position:relative}
.sel{width:100%;padding:13px 40px 13px 14px;border-radius:var(--rs);background:var(--card);border:1.5px solid var(--border);color:var(--text);font-size:15px;font-family:'Inter',sans-serif;appearance:none;-webkit-appearance:none;cursor:pointer;outline:none;box-shadow:var(--sh)}
.sel:focus{border-color:var(--accent)}
.sel option{background:var(--card);color:var(--text)}
.seli{position:absolute;right:13px;top:50%;transform:translateY(-50%);pointer-events:none;color:var(--text3)}
.gbtn{width:100%;padding:16px;border-radius:var(--r);background:var(--accent);color:#fff;font-size:16px;font-weight:600;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:all 0.15s}
.gbtn:disabled{opacity:0.5;cursor:not-allowed}
.gbtn:active{transform:scale(0.98);opacity:0.9}
.rcard{background:var(--card);border-radius:var(--r);padding:16px;box-shadow:var(--sh);border:1px solid var(--border);animation:su 0.3s ease}
@keyframes su{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
.rbadge{font-size:11px;font-weight:600;color:var(--accent);background:var(--al);padding:4px 10px;border-radius:20px;text-transform:uppercase;letter-spacing:0.5px;display:inline-flex;align-items:center;gap:5px;margin-bottom:12px}
.rtxt{font-size:14px;line-height:1.6;color:var(--text);white-space:pre-wrap}
.ract{display:flex;gap:8px;margin-top:14px}
.abtn{flex:1;padding:10px;border-radius:var(--rs);font-size:13px;font-weight:600;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
.abtn:active{transform:scale(0.95)}
.cbtn{background:var(--accent);color:#fff}
.sbtn{background:var(--card2);color:var(--text);border:1px solid var(--border)}
.cbtn.cp{background:var(--green)}
.hi{background:var(--card);border-radius:var(--r);padding:14px 16px;margin-bottom:10px;box-shadow:var(--sh);border:1px solid var(--border);display:flex;align-items:flex-start;gap:12px;cursor:pointer}
.hi:active{transform:scale(0.98)}
.hico{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.htxt{font-size:13px;font-weight:500;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:3px}
.hmeta{font-size:11px;color:var(--text3);display:flex;gap:8px}
.starbtn{cursor:pointer;flex-shrink:0;color:var(--text3);display:flex;align-items:center}
.starbtn.on{color:#FF9500}
.nav{position:fixed;bottom:0;left:0;right:0;max-width:430px;margin:0 auto;background:var(--card);border-top:1px solid var(--border);display:flex;padding:8px 0 env(safe-area-inset-bottom,16px)}
.ni{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;padding:6px 0;color:var(--text3)}
.ni:active{transform:scale(0.9)}
.ni.on{color:var(--accent)}
.nl{font-size:10px;font-weight:500}
.toast{position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.82);color:#fff;padding:10px 20px;border-radius:20px;font-size:13px;font-weight:500;backdrop-filter:blur(10px);animation:tin 0.2s ease,tout 0.2s ease 1.5s forwards;z-index:999;white-space:nowrap;display:flex;align-items:center;gap:6px}
@keyframes tin{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
@keyframes tout{from{opacity:1}to{opacity:0}}
.dots{display:flex;gap:4px}
.dot{width:6px;height:6px;border-radius:50%;background:#fff;animation:b 0.6s infinite alternate}
.dot:nth-child(2){animation-delay:0.15s}.dot:nth-child(3){animation-delay:0.3s}
@keyframes b{from{opacity:0.4;transform:translateY(0)}to{opacity:1;transform:translateY(-4px)}}
.err{background:#FFF0F0;border:1px solid #FFD0D0;border-radius:var(--rs);padding:12px 14px;margin-bottom:16px;display:flex;align-items:flex-start;gap:10px}
.dark .err{background:#2C1C1C;border-color:#5C2C2C}
.etxt{font-size:13px;color:var(--red);line-height:1.4;flex:1}
.empty{text-align:center;padding:40px 20px;color:var(--text3)}
.empty p{font-size:14px;margin-top:12px}
.si{background:var(--card);border-radius:var(--r);padding:14px 16px;margin-bottom:10px;display:flex;align-items:center;gap:14px;box-shadow:var(--sh);border:1px solid var(--border);cursor:pointer}
.sico{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.aiw{position:relative;display:flex;align-items:center}
.ainp{width:100%;padding:12px 44px 12px 14px;border-radius:var(--rs);background:var(--card2);border:1.5px solid var(--border);color:var(--text);font-size:14px;font-family:'Inter',sans-serif;outline:none}
.ainp:focus{border-color:var(--accent)}
.ainp::placeholder{color:var(--text3)}
.ainp.ok{border-color:var(--green)}
.ainp.ko{border-color:var(--red)}
.aeye{position:absolute;right:12px;color:var(--text3);cursor:pointer}
.asave{width:100%;margin-top:10px;padding:13px;border-radius:var(--rs);background:var(--accent);color:#fff;font-size:14px;font-weight:600;border:none;cursor:pointer}
.asave:active{transform:scale(0.98)}
`;

function App() {
  const [dark, setDark] = useState(false);
  const [nav, setNav] = useState("genera");
  const [tab, setTab] = useState("tutti");
  const [input, setInput] = useState("");
  const [type, setType] = useState("text");
  const [ai, setAi] = useState("chatgpt");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [apiKey, setApiKey] = useState("");
  const [apiInput, setApiInput] = useState("");
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    try {
      const k = localStorage.getItem("pf_key"); if(k){setApiKey(k);setApiInput(k);}
      const h = localStorage.getItem("pf_hist"); if(h) setHistory(JSON.parse(h));
    } catch {}
  }, []);

  const saveHist = (h) => { setHistory(h); try{localStorage.setItem("pf_hist",JSON.stringify(h));}catch{} };
  const showToast = (c) => { setToast(c); setTimeout(()=>setToast(null),1800); };

  const changeType = (t) => { setType(t); setAi(AI_BY_TYPE[t][0].id); setResult(null); setError(null); };

  const saveKey = () => {
    const k = apiInput.trim();
    if(!k.startsWith("sk-ant-")){ showToast(<><AlertCircle size={14}/> Chiave non valida</>); return; }
    setApiKey(k); try{localStorage.setItem("pf_key",k);}catch{}
    showToast(<><Check size={14}/> API Key salvata</>);
  };

  const generate = async () => {
    if(!input.trim()||!apiKey) return;
    setLoading(true); setResult(null); setError(null);
    try {
      const aiLabel = AI_BY_TYPE[type].find(a=>a.id===ai)?.label||ai;
      const typeLabel = TYPE_OPTIONS.find(t=>t.id===type)?.label||type;
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:SYSTEM_PROMPT,
          messages:[{role:"user",content:`Richiesta: "${input}"\nTipo: ${typeLabel}\nAI: ${aiLabel}\n\nGenera il prompt professionale.`}]
        })
      });
      if(!res.ok){const e=await res.json();throw new Error(e?.error?.message||`Errore ${res.status}`);}
      const d = await res.json();
      setResult(d.content?.[0]?.text||"");
    } catch(e){ setError(e.message||"Errore. Riprova."); }
    finally{ setLoading(false); }
  };

  const copy = () => {
    if(!result)return;
    navigator.clipboard?.writeText(result).catch(()=>{});
    setCopied(true); showToast(<><Check size={14}/> Copiato</>);
    setTimeout(()=>setCopied(false),2000);
  };

  const save = () => {
    if(!result)return;
    const aiLabel = AI_BY_TYPE[type].find(a=>a.id===ai)?.label||ai;
    saveHist([{id:Date.now(),ts:Date.now(),input:input.slice(0,60),prompt:result,type,ai:aiLabel,starred:false},...history]);
    showToast(<><Bookmark size={14}/> Salvato</>);
  };

  const toggleStar = (id) => saveHist(history.map(h=>h.id===id?{...h,starred:!h.starred}:h));
  const clearHist = () => { saveHist([]); try{localStorage.removeItem("pf_hist");}catch{} showToast(<><Trash2 size={14}/> Cronologia svuotata</>); };
  const td = (id) => TYPE_OPTIONS.find(t=>t.id===id);
  const ais = AI_BY_TYPE[type]||[];
  const filt = history.filter(h=>tab==="preferiti"?h.starred:true);

  return (
    <div className={`wrap${dark?" dark":""}`}>
      <style>{css}</style>

      {/* STATUS BAR */}
      <div className="sb">
        <span className="sb-t">9:41</span>
        <div className="sb-i"><Signal size={16}/><Wifi size={16}/><Battery size={18}/></div>
      </div>

      {/* ── GENERA ── */}
      {nav==="genera" && <>
        <div className="hdr">
          <div><div className="hdr-t">PromptForge</div><div className="hdr-s">Genera prompt professionali</div></div>
          <div className="ibtn" onClick={()=>setDark(d=>!d)}>{dark?<Sun size={16}/>:<Moon size={16}/>}</div>
        </div>

        {!apiKey && <div className="sec"><div className="err"><AlertCircle size={16} color="var(--red)" style={{flexShrink:0,marginTop:1}}/><div className="etxt">Nessuna API Key. Vai in <strong>Impostazioni</strong>.</div></div></div>}

        <div className="sec">
          <div className="lbl">La tua richiesta</div>
          <div className="card">
            <textarea className="ta" placeholder="Es: crea un video promozionale per il mio brand..." value={input} onChange={e=>setInput(e.target.value)}/>
            <div className="tf"><span>{input.length} caratteri</span></div>
          </div>
        </div>

        <div className="sec">
          <div className="lbl">Tipo di output</div>
          <div className="chips">
            {TYPE_OPTIONS.map(t=>(
              <div key={t.id} className={`chip${type===t.id?" on":""}`} onClick={()=>changeType(t.id)}>
                <t.Icon size={14}/>{t.label}
              </div>
            ))}
          </div>
        </div>

        <div className="sec">
          <div className="lbl">AI / Piattaforma</div>
          <div className="selw">
            <select className="sel" value={ai} onChange={e=>setAi(e.target.value)}>
              {ais.map(a=><option key={a.id} value={a.id}>{a.label}</option>)}
            </select>
            <div className="seli"><ChevronDown size={16}/></div>
          </div>
        </div>

        {error && <div className="sec"><div className="err"><AlertCircle size={16} color="var(--red)" style={{flexShrink:0,marginTop:1}}/><div className="etxt">{error}</div><X size={14} color="var(--red)" style={{cursor:"pointer"}} onClick={()=>setError(null)}/></div></div>}

        <div className="sec">
          <button className="gbtn" onClick={generate} disabled={loading||!input.trim()||!apiKey}>
            {loading?<><span>Generazione in corso</span><div className="dots"><div className="dot"/><div className="dot"/><div className="dot"/></div></>:<><Sparkles size={18}/><span>Genera Prompt</span></>}
          </button>
        </div>

        {result && <div className="sec">
          <div className="lbl">Prompt generato</div>
          <div className="rcard">
            <div className="rbadge">
              {(()=>{const t=td(type);return t?<t.Icon size={11}/>:null;})()}
              {ais.find(a=>a.id===ai)?.label}
            </div>
            <div className="rtxt">{result}</div>
            <div className="ract">
              <button className={`abtn cbtn${copied?" cp":""}`} onClick={copy}>{copied?<Check size={14}/>:<Copy size={14}/>}{copied?"Copiato!":"Copia"}</button>
              <button className="abtn sbtn" onClick={save}><Bookmark size={14}/>Salva</button>
            </div>
          </div>
        </div>}
      </>}

      {/* ── CRONOLOGIA ── */}
      {nav==="history" && <>
        <div className="hdr">
          <div><div className="hdr-t">Cronologia</div><div className="hdr-s">{history.length} prompt salvati</div></div>
          <div className="ibtn" onClick={()=>setDark(d=>!d)}>{dark?<Sun size={16}/>:<Moon size={16}/>}</div>
        </div>
        <div className="tabs">
          <div className={`tab${tab==="tutti"?" on":""}`} onClick={()=>setTab("tutti")}>Tutti</div>
          <div className={`tab${tab==="preferiti"?" on":""}`} onClick={()=>setTab("preferiti")}><Star size={13}/>Preferiti</div>
        </div>
        <div className="sec">
          {filt.length===0
            ?<div className="empty"><Clock size={40} opacity={0.3}/><p>{tab==="preferiti"?"Nessun preferito":"Nessun prompt salvato"}</p></div>
            :filt.map(h=>{
              const t=td(h.type);
              return <div key={h.id} className="hi">
                <div className="hico" style={{background:t?.bg}}>{t&&<t.Icon size={16} color={t.color}/>}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div className="htxt">{h.input}</div>
                  <div className="hmeta"><span>{h.ai}</span><span>·</span><span>{formatTime(h.ts)}</span></div>
                </div>
                <div className={`starbtn${h.starred?" on":""}`} onClick={()=>toggleStar(h.id)}>
                  <Star size={16} fill={h.starred?"#FF9500":"none"}/>
                </div>
              </div>;
            })
          }
        </div>
      </>}

      {/* ── IMPOSTAZIONI ── */}
      {nav==="settings" && <>
        <div className="hdr">
          <div><div className="hdr-t">Impostazioni</div><div className="hdr-s">Configura l'app</div></div>
          <div className="ibtn" onClick={()=>setDark(d=>!d)}>{dark?<Sun size={16}/>:<Moon size={16}/>}</div>
        </div>

        <div className="sec">
          <div className="lbl">API Key Anthropic</div>
          <div className="card">
            <div style={{fontSize:13,color:"var(--text2)",marginBottom:10,lineHeight:1.5}}>
              Ottienila su <strong style={{color:"var(--accent)"}}>console.anthropic.com</strong>
            </div>
            <div className="aiw">
              <input className={`ainp${apiInput.startsWith("sk-ant-")&&apiInput.length>20?" ok":apiInput.length>5?" ko":""}`}
                type={showKey?"text":"password"} placeholder="sk-ant-api03-..."
                value={apiInput} onChange={e=>setApiInput(e.target.value)}/>
              <div className="aeye" onClick={()=>setShowKey(s=>!s)}>{showKey?<EyeOff size={16}/>:<Eye size={16}/>}</div>
            </div>
            <button className="asave" onClick={saveKey}>{apiKey?"Aggiorna API Key":"Salva API Key"}</button>
          </div>
        </div>

        <div className="sec">
          <div className="lbl">Preferenze</div>
          <div className="si" onClick={()=>setDark(d=>!d)}>
            <div className="sico" style={{background:"#E8F2FF"}}>{dark?<Sun size={16} color="#007AFF"/>:<Moon size={16} color="#007AFF"/>}</div>
            <div style={{flex:1}}><div style={{fontSize:15,fontWeight:500,color:"var(--text)"}}>Dark Mode</div><div style={{fontSize:12,color:"var(--text3)",marginTop:2}}>{dark?"Attiva":"Disattiva"}</div></div>
            <ChevronRight size={16} color="var(--text3)"/>
          </div>
          <div className="si">
            <div className="sico" style={{background:"#F0E8FF"}}><Languages size={16} color="#AF52DE"/></div>
            <div style={{flex:1}}><div style={{fontSize:15,fontWeight:500,color:"var(--text)"}}>Lingua</div><div style={{fontSize:12,color:"var(--text3)",marginTop:2}}>Italiano · Prompt in inglese</div></div>
          </div>
        </div>

        <div className="sec">
          <div className="lbl">Dati</div>
          <div className="si" onClick={clearHist}>
            <div className="sico" style={{background:"#FFE8E8"}}><Trash2 size={16} color="#FF3B30"/></div>
            <div style={{flex:1}}><div style={{fontSize:15,fontWeight:500,color:"var(--text)"}}>Svuota cronologia</div><div style={{fontSize:12,color:"var(--text3)",marginTop:2}}>{history.length} elementi</div></div>
            <ChevronRight size={16} color="var(--text3)"/>
          </div>
          <div className="si">
            <div className="sico" style={{background:"#E8FFF0"}}><Info size={16} color="#34C759"/></div>
            <div style={{flex:1}}><div style={{fontSize:15,fontWeight:500,color:"var(--text)"}}>Versione</div><div style={{fontSize:12,color:"var(--text3)",marginTop:2}}>1.0.0 · Powered by Claude</div></div>
          </div>
        </div>
      </>}

      {/* NAV */}
      <div className="nav">
        {[{id:"genera",Icon:Sparkles,label:"Genera"},{id:"history",Icon:Clock,label:"Cronologia"},{id:"settings",Icon:Settings,label:"Impostazioni"}].map(n=>(
          <div key={n.id} className={`ni${nav===n.id?" on":""}`} onClick={()=>{setNav(n.id);setTab("tutti");}}>
            <n.Icon size={22} strokeWidth={nav===n.id?2.2:1.8}/>
            <span className="nl">{n.label}</span>
          </div>
        ))}
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App/>);
