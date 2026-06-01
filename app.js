const e = React.createElement;
const { useState, useEffect } = React;

const AI_BY_TYPE = {
  text: [
    {id:"chatgpt",    label:"ChatGPT (OpenAI)"},
    {id:"claude",     label:"Claude (Anthropic)"},
    {id:"gemini",     label:"Gemini (Google)"},
    {id:"gemini-adv", label:"Gemini Advanced"},
    {id:"grok",       label:"Grok (xAI)"},
    {id:"mistral",    label:"Mistral Large"},
    {id:"llama",      label:"Llama (Meta)"},
  ],
  image: [
    {id:"dalle",      label:"DALL-E (OpenAI)"},
    {id:"midjourney", label:"Midjourney"},
    {id:"stable",     label:"Stable Diffusion"},
    {id:"gemini-img", label:"Gemini Imagen"},
    {id:"higgsfield", label:"HiggField"},
  ],
  video: [
    {id:"sora",       label:"Sora (OpenAI)"},
    {id:"runway",     label:"Runway ML"},
    {id:"higgsfield", label:"HiggField"},
    {id:"gemini-vid", label:"Gemini Video"},
  ],
  code: [
    {id:"chatgpt",    label:"ChatGPT (OpenAI)"},
    {id:"claude",     label:"Claude (Anthropic)"},
    {id:"gemini",     label:"Gemini (Google)"},
    {id:"copilot",    label:"GitHub Copilot"},
    {id:"cursor",     label:"Cursor"},
    {id:"windsurf",   label:"Windsurf"},
    {id:"vscode",     label:"VS Code + Copilot"},
    {id:"idx",        label:"Project IDX (Google)"},
    {id:"mistral",    label:"Mistral Codestral"},
  ],
};

const TYPE_OPTIONS = [
  {id:"text",  label:"Testo",    icon:"Type",   color:"#007AFF", bg:"#E8F2FF"},
  {id:"image", label:"Immagine", icon:"Image",  color:"#FF9500", bg:"#FFF3E0"},
  {id:"video", label:"Video",    icon:"Video",  color:"#FF3B30", bg:"#FFE8E8"},
  {id:"code",  label:"Codice",   icon:"Code2",  color:"#34C759", bg:"#E8FFF0"},
];

const SYSTEM_PROMPT = `Sei un esperto di prompt engineering. Trasforma una richiesta semplice in un prompt professionale ottimizzato.
Regole:
- Rispondi SOLO con il prompt generato, senza spiegazioni o prefazioni
- Il prompt deve essere in inglese
- Adatta il prompt al tipo di output (testo, immagine, video, codice) e all'AI specificata
- Per immagini: includi stile, illuminazione, composizione, aspect ratio, qualità
- Per video: includi stile visivo, durata, transizioni, mood, camera movement
- Per codice: includi linguaggio, pattern, best practice, output atteso
- Per testo: includi tono, formato, lunghezza, obiettivo, pubblico target`;

function formatTime(ts) {
  const d = Date.now() - ts;
  if (d < 60000) return "Ora";
  if (d < 3600000) return Math.floor(d/60000) + " min fa";
  if (d < 86400000) return Math.floor(d/3600000) + " ore fa";
  return Math.floor(d/86400000) + " giorni fa";
}

function Icon(name, size, color) {
  size = size || 18;
  color = color || "currentColor";
  const icon = lucide[name];
  if (!icon) return null;
  const [tag, attrs, ...children] = icon;
  const svgAttrs = Object.assign({}, attrs, {
    width: size, height: size,
    stroke: color, fill: "none",
    strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
    style: {display:"inline-block", verticalAlign:"middle"}
  });
  function renderNode(node) {
    if (!node || typeof node === "string") return node;
    const [t, a, ...c] = node;
    return e(t, a, ...c.map(renderNode));
  }
  return e("svg", svgAttrs, ...children.map(renderNode));
}

const css = `
:root{--bg:#F2F2F7;--card:#fff;--card2:#F9F9FB;--border:rgba(0,0,0,0.08);--text:#1C1C1E;--text2:#6C6C70;--text3:#AEAEB2;--accent:#007AFF;--al:#E8F2FF;--green:#34C759;--red:#FF3B30;--orange:#FF9500;--r:16px;--rs:10px;--sh:0 2px 12px rgba(0,0,0,0.07)}
.dark{--bg:#000;--card:#1C1C1E;--card2:#2C2C2E;--border:rgba(255,255,255,0.08);--text:#fff;--text2:#AEAEB2;--text3:#636366;--al:#001F3F;--sh:0 2px 12px rgba(0,0,0,0.4)}
body{background:var(--bg);transition:background 0.2s}
.wrap{min-height:100dvh;background:var(--bg);max-width:430px;margin:0 auto;padding-bottom:80px;position:relative}
.sb{display:flex;justify-content:space-between;align-items:center;padding:14px 24px 8px;position:sticky;top:0;z-index:100;background:var(--bg)}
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
.gbtn:active{transform:scale(0.98)}
.rcard{background:var(--card);border-radius:var(--r);padding:16px;box-shadow:var(--sh);border:1px solid var(--border)}
.rbadge{font-size:11px;font-weight:600;color:var(--accent);background:var(--al);padding:4px 10px;border-radius:20px;text-transform:uppercase;letter-spacing:0.5px;display:inline-flex;align-items:center;gap:5px;margin-bottom:12px}
.rtxt{font-size:14px;line-height:1.6;color:var(--text);white-space:pre-wrap;word-break:break-word}
.ract{display:flex;gap:8px;margin-top:14px}
.abtn{flex:1;padding:10px;border-radius:var(--rs);font-size:13px;font-weight:600;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
.abtn:active{transform:scale(0.95)}
.cbtn{background:var(--accent);color:#fff}
.sbtn{background:var(--card2);color:var(--text);border:1px solid var(--border)}
.cbtn.cp{background:var(--green)}
.hi{background:var(--card);border-radius:var(--r);padding:14px 16px;margin-bottom:10px;box-shadow:var(--sh);border:1px solid var(--border);display:flex;align-items:flex-start;gap:12px}
.hico{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.htxt{font-size:13px;font-weight:500;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:3px}
.hmeta{font-size:11px;color:var(--text3);display:flex;gap:8px}
.starbtn{cursor:pointer;flex-shrink:0;color:var(--text3);display:flex;align-items:center}
.starbtn.on{color:#FF9500}
.nav{position:fixed;bottom:0;left:0;right:0;background:var(--card);border-top:1px solid var(--border);display:flex;padding:8px 0 16px;max-width:430px;margin:0 auto}
.ni{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;padding:6px 0;color:var(--text3)}
.ni:active{transform:scale(0.9)}
.ni.on{color:var(--accent)}
.nl{font-size:10px;font-weight:500}
.toast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.82);color:#fff;padding:10px 20px;border-radius:20px;font-size:13px;font-weight:500;z-index:999;white-space:nowrap;display:flex;align-items:center;gap:6px;animation:tin 0.2s ease}
@keyframes tin{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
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
.aeye{position:absolute;right:12px;color:var(--text3);cursor:pointer;display:flex;align-items:center}
.asave{width:100%;margin-top:10px;padding:13px;border-radius:var(--rs);background:var(--accent);color:#fff;font-size:14px;font-weight:600;border:none;cursor:pointer}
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
    } catch(ex) {}
  }, []);

  useEffect(() => {
    document.body.className = dark ? "dark" : "";
  }, [dark]);

  const saveHist = (h) => {
    setHistory(h);
    try { localStorage.setItem("pf_hist", JSON.stringify(h)); } catch(ex) {}
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  };

  const changeType = (t) => {
    setType(t);
    setAi(AI_BY_TYPE[t][0].id);
    setResult(null);
    setError(null);
  };

  const saveKey = () => {
    const k = apiInput.trim();
    if (!k.startsWith("sk-ant-")) { showToast("⚠️ Chiave non valida"); return; }
    setApiKey(k);
    try { localStorage.setItem("pf_key", k); } catch(ex) {}
    showToast("✅ API Key salvata");
  };

  const generate = async () => {
    if (!input.trim() || !apiKey) return;
    setLoading(true); setResult(null); setError(null);
    try {
      const aiLabel = AI_BY_TYPE[type].find(a => a.id === ai)?.label || ai;
      const typeLabel = TYPE_OPTIONS.find(t => t.id === type)?.label || type;
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{role:"user", content:'Richiesta: "' + input + '"\nTipo: ' + typeLabel + '\nAI: ' + aiLabel + '\n\nGenera il prompt professionale.'}]
        })
      });
      if (!res.ok) { const er = await res.json(); throw new Error(er?.error?.message || "Errore " + res.status); }
      const d = await res.json();
      setResult(d.content?.[0]?.text || "");
    } catch(ex) {
      setError(ex.message || "Errore. Riprova.");
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    if (!result) return;
    if (navigator.clipboard) navigator.clipboard.writeText(result).catch(() => {});
    setCopied(true); showToast("✅ Copiato");
    setTimeout(() => setCopied(false), 2000);
  };

  const save = () => {
    if (!result) return;
    const aiLabel = AI_BY_TYPE[type].find(a => a.id === ai)?.label || ai;
    saveHist([{id:Date.now(),ts:Date.now(),input:input.slice(0,60),prompt:result,type,ai:aiLabel,starred:false}, ...history]);
    showToast("🔖 Salvato");
  };

  const toggleStar = (id) => saveHist(history.map(h => h.id === id ? Object.assign({}, h, {starred: !h.starred}) : h));
  const clearHist = () => { saveHist([]); try{localStorage.removeItem("pf_hist");}catch(ex){} showToast("🗑️ Cronologia svuotata"); };
  const td = (id) => TYPE_OPTIONS.find(t => t.id === id);
  const ais = AI_BY_TYPE[type] || [];
  const filt = history.filter(h => tab === "preferiti" ? h.starred : true);

  // ── RENDER ──
  return e("div", {className: "wrap " + (dark ? "dark" : "")},
    e("style", null, css),

    // STATUS BAR
    e("div", {className:"sb"},
      e("span", {className:"sb-t"}, "9:41"),
      e("div", {className:"sb-i"},
        Icon("Signal", 16), Icon("Wifi", 16), Icon("Battery", 18)
      )
    ),

    // ── GENERA ──
    nav === "genera" && e("div", null,
      e("div", {className:"hdr"},
        e("div", null,
          e("div", {className:"hdr-t"}, "PromptForge"),
          e("div", {className:"hdr-s"}, "Genera prompt professionali")
        ),
        e("div", {className:"ibtn", onClick:()=>setDark(d=>!d)},
          Icon(dark ? "Sun" : "Moon", 16)
        )
      ),

      !apiKey && e("div", {className:"sec"},
        e("div", {className:"err"},
          Icon("AlertCircle", 16, "var(--red)"),
          e("div", {className:"etxt"}, "Nessuna API Key. Vai in ", e("strong", null, "Impostazioni"), ".")
        )
      ),

      e("div", {className:"sec"},
        e("div", {className:"lbl"}, "La tua richiesta"),
        e("div", {className:"card"},
          e("textarea", {className:"ta", placeholder:"Es: crea un video promozionale per il mio brand...", value:input, onChange:ev=>setInput(ev.target.value)}),
          e("div", {className:"tf"}, e("span", null, input.length + " caratteri"))
        )
      ),

      e("div", {className:"sec"},
        e("div", {className:"lbl"}, "Tipo di output"),
        e("div", {className:"chips"},
          ...TYPE_OPTIONS.map(t =>
            e("div", {key:t.id, className:"chip" + (type===t.id?" on":""), onClick:()=>changeType(t.id)},
              Icon(t.icon, 14), t.label
            )
          )
        )
      ),

      e("div", {className:"sec"},
        e("div", {className:"lbl"}, "AI / Piattaforma"),
        e("div", {className:"selw"},
          e("select", {className:"sel", value:ai, onChange:ev=>setAi(ev.target.value)},
            ...ais.map(a => e("option", {key:a.id, value:a.id}, a.label))
          ),
          e("div", {className:"seli"}, Icon("ChevronDown", 16))
        )
      ),

      error && e("div", {className:"sec"},
        e("div", {className:"err"},
          Icon("AlertCircle", 16, "var(--red)"),
          e("div", {className:"etxt"}, error),
          e("span", {style:{cursor:"pointer"}, onClick:()=>setError(null)}, Icon("X", 14, "var(--red)"))
        )
      ),

      e("div", {className:"sec"},
        e("button", {className:"gbtn", onClick:generate, disabled:loading||!input.trim()||!apiKey},
          loading
            ? [e("span", {key:"t"}, "Generazione in corso"), e("div", {key:"d",className:"dots"}, e("div",{className:"dot"}),e("div",{className:"dot"}),e("div",{className:"dot"}))]
            : [Icon("Sparkles", 18), e("span", {key:"t"}, "Genera Prompt")]
        )
      ),

      result && e("div", {className:"sec"},
        e("div", {className:"lbl"}, "Prompt generato"),
        e("div", {className:"rcard"},
          e("div", {className:"rbadge"},
            Icon(td(type)?.icon || "Type", 11),
            " " + (ais.find(a=>a.id===ai)?.label || "")
          ),
          e("div", {className:"rtxt"}, result),
          e("div", {className:"ract"},
            e("button", {className:"abtn cbtn" + (copied?" cp":""), onClick:copy},
              Icon(copied?"Check":"Copy", 14, "#fff"), copied ? "Copiato!" : "Copia"
            ),
            e("button", {className:"abtn sbtn", onClick:save},
              Icon("Bookmark", 14), "Salva"
            )
          )
        )
      )
    ),

    // ── CRONOLOGIA ──
    nav === "history" && e("div", null,
      e("div", {className:"hdr"},
        e("div", null,
          e("div", {className:"hdr-t"}, "Cronologia"),
          e("div", {className:"hdr-s"}, history.length + " prompt salvati")
        ),
        e("div", {className:"ibtn", onClick:()=>setDark(d=>!d)}, Icon(dark?"Sun":"Moon", 16))
      ),
      e("div", {className:"tabs"},
        e("div", {className:"tab"+(tab==="tutti"?" on":""), onClick:()=>setTab("tutti")}, "Tutti"),
        e("div", {className:"tab"+(tab==="preferiti"?" on":""), onClick:()=>setTab("preferiti")},
          Icon("Star", 13), " Preferiti"
        )
      ),
      e("div", {className:"sec"},
        filt.length === 0
          ? e("div", {className:"empty"}, Icon("Clock", 40), e("p", null, tab==="preferiti"?"Nessun preferito":"Nessun prompt salvato"))
          : filt.map(h => {
              const t = td(h.type);
              return e("div", {key:h.id, className:"hi"},
                e("div", {className:"hico", style:{background:t?.bg}}, Icon(t?.icon||"Type", 16, t?.color)),
                e("div", {style:{flex:1,minWidth:0}},
                  e("div", {className:"htxt"}, h.input),
                  e("div", {className:"hmeta"}, e("span",null,h.ai), e("span",null,"·"), e("span",null,formatTime(h.ts)))
                ),
                e("div", {className:"starbtn"+(h.starred?" on":""), onClick:()=>toggleStar(h.id)},
                  Icon("Star", 16, h.starred?"#FF9500":"var(--text3)")
                )
              );
            })
      )
    ),

    // ── IMPOSTAZIONI ──
    nav === "settings" && e("div", null,
      e("div", {className:"hdr"},
        e("div", null,
          e("div", {className:"hdr-t"}, "Impostazioni"),
          e("div", {className:"hdr-s"}, "Configura l'app")
        ),
        e("div", {className:"ibtn", onClick:()=>setDark(d=>!d)}, Icon(dark?"Sun":"Moon", 16))
      ),
      e("div", {className:"sec"},
        e("div", {className:"lbl"}, "API Key Anthropic"),
        e("div", {className:"card"},
          e("div", {style:{fontSize:13,color:"var(--text2)",marginBottom:10,lineHeight:1.5}},
            "Ottienila su ", e("strong", {style:{color:"var(--accent)"}}, "console.anthropic.com")
          ),
          e("div", {className:"aiw"},
            e("input", {
              className:"ainp" + (apiInput.startsWith("sk-ant-")&&apiInput.length>20?" ok":apiInput.length>5?" ko":""),
              type: showKey?"text":"password",
              placeholder:"sk-ant-api03-...",
              value:apiInput,
              onChange:ev=>setApiInput(ev.target.value)
            }),
            e("div", {className:"aeye", onClick:()=>setShowKey(s=>!s)},
              Icon(showKey?"EyeOff":"Eye", 16)
            )
          ),
          e("button", {className:"asave", onClick:saveKey}, apiKey?"Aggiorna API Key":"Salva API Key")
        )
      ),
      e("div", {className:"sec"},
        e("div", {className:"lbl"}, "Preferenze"),
        e("div", {className:"si", onClick:()=>setDark(d=>!d)},
          e("div", {className:"sico", style:{background:"#E8F2FF"}}, Icon(dark?"Sun":"Moon", 16, "#007AFF")),
          e("div", {style:{flex:1}},
            e("div", {style:{fontSize:15,fontWeight:500,color:"var(--text)"}}, "Dark Mode"),
            e("div", {style:{fontSize:12,color:"var(--text3)",marginTop:2}}, dark?"Attiva":"Disattiva")
          ),
          Icon("ChevronRight", 16, "var(--text3)")
        ),
        e("div", {className:"si"},
          e("div", {className:"sico", style:{background:"#F0E8FF"}}, Icon("Languages", 16, "#AF52DE")),
          e("div", {style:{flex:1}},
            e("div", {style:{fontSize:15,fontWeight:500,color:"var(--text)"}}, "Lingua"),
            e("div", {style:{fontSize:12,color:"var(--text3)",marginTop:2}}, "Italiano · Prompt in inglese")
          )
        )
      ),
      e("div", {className:"sec"},
        e("div", {className:"lbl"}, "Dati"),
        e("div", {className:"si", onClick:clearHist},
          e("div", {className:"sico", style:{background:"#FFE8E8"}}, Icon("Trash2", 16, "#FF3B30")),
          e("div", {style:{flex:1}},
            e("div", {style:{fontSize:15,fontWeight:500,color:"var(--text)"}}, "Svuota cronologia"),
            e("div", {style:{fontSize:12,color:"var(--text3)",marginTop:2}}, history.length + " elementi")
          ),
          Icon("ChevronRight", 16, "var(--text3)")
        ),
        e("div", {className:"si"},
          e("div", {className:"sico", style:{background:"#E8FFF0"}}, Icon("Info", 16, "#34C759")),
          e("div", {style:{flex:1}},
            e("div", {style:{fontSize:15,fontWeight:500,color:"var(--text)"}}, "Versione"),
            e("div", {style:{fontSize:12,color:"var(--text3)",marginTop:2}}, "1.0.0 · Powered by Claude")
          )
        )
      )
    ),

    // NAV
    e("div", {className:"nav"},
      ...[
        {id:"genera",  icon:"Sparkles", label:"Genera"},
        {id:"history", icon:"Clock",    label:"Cronologia"},
        {id:"settings",icon:"Settings", label:"Impostazioni"},
      ].map(n =>
        e("div", {key:n.id, className:"ni"+(nav===n.id?" on":""), onClick:()=>{setNav(n.id);setTab("tutti");}},
          Icon(n.icon, 22),
          e("span", {className:"nl"}, n.label)
        )
      )
    ),

    toast && e("div", {className:"toast"}, toast)
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(e(App, null));
