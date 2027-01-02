import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getFirestore, initializeFirestore, doc, getDoc, setDoc, deleteDoc, onSnapshot, collection, writeBatch, waitForPendingWrites, terminate, clearIndexedDbPersistence, enableIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { initializeAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

/* ============ generic helpers ============ */
if(typeof pdfjsLib !== 'undefined'){
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'libs/pdf.worker.min.js';
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
const pad2 = n => String(n).padStart(2,'0');
const LOGO = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cmVjdCB3aWR0aD0iNTEyIiBoZWlnaHQ9IjUxMiIgcng9IjEwNCIgZmlsbD0iIzBGM0EyQyIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDcwLjAgMTEwLjMpIHNjYWxlKDAuNzc1MCkiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iYWciIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIiBncmFkaWVudFVuaXRzPSJvYmplY3RCb3VuZGluZ0JveCI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjRjJENDg2Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjQ0Y5QTM1Ii8+PC9saW5lYXJHcmFkaWVudD4KPG1hc2sgaWQ9ImFtIiBtYXNrVW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4PSIwIiB5PSIwIiB3aWR0aD0iNDgwIiBoZWlnaHQ9IjQwMCI+PHJlY3Qgd2lkdGg9IjQ4MCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNMTY2IDM3MiBDMjE0IDI2OCAzMDYgMTk2IDQ2OCAxNzggQzM0MiAyMTQgMjU4IDI4MCAyMTQgMzcyIFoiIGZpbGw9IiMwMDAiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxOCIvPjwvbWFzaz4KPG1hc2sgaWQ9ImFuIiBtYXNrVW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4PSIwIiB5PSIwIiB3aWR0aD0iNDgwIiBoZWlnaHQ9IjQwMCI+PHJlY3Qgd2lkdGg9IjQ4MCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNMTkwIDM3MiBMMzAwIDEwMCBMNDIwIDM3MiBaIiBmaWxsPSIjMDAwIi8+PC9tYXNrPjwvZGVmcz4KPGcgbWFzaz0idXJsKCNhbSkiPjxwYXRoIGZpbGw9IiNGRkZGRkYiIGQ9Ik0yODIgMTA4IEgzMjAgTDQzNCAzNzIgSDM4MiBMMzAxIDE3NiBMMjE5IDM3MiBIMTczIFoiLz48L2c+CjxwYXRoIGZpbGw9InVybCgjYWcpIiBkPSJNMTIgMTA4IEg2MiBMMTk2IDMzMCBMMTY2IDM3MiBMNTggMTk0IFYzNzIgSDEyIFoiLz4KPHBhdGggZmlsbD0idXJsKCNhZykiIGQ9Ik0xNjYgMzcyIEMyMTQgMjY4IDMwNiAxOTYgNDY4IDE3OCBDMzQyIDIxNCAyNTggMjgwIDIxNCAzNzIgWiIvPgo8cGF0aCBmaWxsPSJ1cmwoI2FnKSIgZD0iTTMwMSA0IEw0MjQgNTAgTDMwMSA5NiBMMTc4IDUwIFoiLz48cGF0aCBmaWxsPSJ1cmwoI2FnKSIgZD0iTTQwNyA2MCBINDE3IFYxMTIgSDQwNyBaIi8+PGNpcmNsZSBjeD0iNDEyIiBjeT0iMTIwIiByPSIxMSIgZmlsbD0idXJsKCNhZykiLz48L2c+PC9zdmc+';
/* versão para papel branco, usada nos relatórios */
const LOGO_PAPEL = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgLTQwIDQ4MCA0ODAiPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iYWciIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIiBncmFkaWVudFVuaXRzPSJvYmplY3RCb3VuZGluZ0JveCI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjQzg5MjJFIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOUE2QTE0Ii8+PC9saW5lYXJHcmFkaWVudD4KPG1hc2sgaWQ9ImFtIiBtYXNrVW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4PSIwIiB5PSIwIiB3aWR0aD0iNDgwIiBoZWlnaHQ9IjQwMCI+PHJlY3Qgd2lkdGg9IjQ4MCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNMTY2IDM3MiBDMjE0IDI2OCAzMDYgMTk2IDQ2OCAxNzggQzM0MiAyMTQgMjU4IDI4MCAyMTQgMzcyIFoiIGZpbGw9IiMwMDAiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxOCIvPjwvbWFzaz4KPG1hc2sgaWQ9ImFuIiBtYXNrVW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4PSIwIiB5PSIwIiB3aWR0aD0iNDgwIiBoZWlnaHQ9IjQwMCI+PHJlY3Qgd2lkdGg9IjQ4MCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiNmZmYiLz48cGF0aCBkPSJNMTkwIDM3MiBMMzAwIDEwMCBMNDIwIDM3MiBaIiBmaWxsPSIjMDAwIi8+PC9tYXNrPjwvZGVmcz4KPGcgbWFzaz0idXJsKCNhbSkiPjxwYXRoIGZpbGw9IiMxNzE4MUIiIGQ9Ik0yODIgMTA4IEgzMjAgTDQzNCAzNzIgSDM4MiBMMzAxIDE3NiBMMjE5IDM3MiBIMTczIFoiLz48L2c+CjxwYXRoIGZpbGw9InVybCgjYWcpIiBkPSJNMTIgMTA4IEg2MiBMMTk2IDMzMCBMMTY2IDM3MiBMNTggMTk0IFYzNzIgSDEyIFoiLz4KPHBhdGggZmlsbD0idXJsKCNhZykiIGQ9Ik0xNjYgMzcyIEMyMTQgMjY4IDMwNiAxOTYgNDY4IDE3OCBDMzQyIDIxNCAyNTggMjgwIDIxNCAzNzIgWiIvPgo8cGF0aCBmaWxsPSJ1cmwoI2FnKSIgZD0iTTMwMSA0IEw0MjQgNTAgTDMwMSA5NiBMMTc4IDUwIFoiLz48cGF0aCBmaWxsPSJ1cmwoI2FnKSIgZD0iTTQwNyA2MCBINDE3IFYxMTIgSDQwNyBaIi8+PGNpcmNsZSBjeD0iNDEyIiBjeT0iMTIwIiByPSIxMSIgZmlsbD0idXJsKCNhZykiLz48L3N2Zz4=';
const VERSAO = '2026.12.31-15';
/* data do aparelho: antes, depois das 20h, o registro caía no dia seguinte */
const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const todayISO = () => isoLocal(new Date());
const somaDias = (iso,n) => { const d=new Date(iso+'T12:00:00'); d.setDate(d.getDate()+n); return isoLocal(d); };

const TRACOS = {
  hoje:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  alunos:'<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.3-4 3-6 6.500-6s6.200 2 6.500 6M15.500 5.300a3.500 3.500 0 0 1 0 6.400M17.500 14.500c2.400.6 3.800 2.500 4 5.500"/>',
  calendario:'<path d="M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4"/>',
  sino:'<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>',
  balao:'<path d="M4 5h16v11H11l-4.500 4v-4H4z"/>',
  mais:'<path d="M12 5v14M5 12h14"/>',
  mes:'<path d="M6 3.500h8l4 4v13H6zM14 3.500v4h4M9 12h6M9 15.500h6"/>',
  livro:'<path d="M12 6.500C10 5 7 4.500 3.500 5v13c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500v13"/>',
  grafico:'<path d="M4 20h16M6.500 16.500v-5M12 16.500V5M17.500 16.500V9"/>',
  pei:'<path d="M8 5H5.500v15.500h13V5H16M8.500 3.500h7v3.500h-7zM8.500 13.500l2.200 2.200 4.500-4.700"/>',
  imprimir:'<path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z"/>',
  pessoa:'<circle cx="12" cy="8" r="4"/><path d="M4 20.500c.4-4.500 3.500-6.500 8-6.500s7.600 2 8 6.500"/>',
  escola:'<path d="M3 20.500h18M5 20.500V10l7-5 7 5v10.500M10 20.500v-5h4v5M12 5V2.500h3"/>',
  editar:'<path d="M4 20h4.500L20 8.500 15.500 4 4 15.500zM13 6.500 17.500 11"/>',
  lixeira:'<path d="M4.500 7h15M9.500 7V4h5v3M6.500 7l1 13.500h9l1-13.500M10.200 11v5.500M13.800 11v5.500"/>',
  novo:'<circle cx="9.500" cy="8" r="3.700"/><path d="M2.500 20.500c.3-4.300 3-6.500 7-6.500 2 0 3.600.5 4.800 1.500M18 14v7M14.500 17.500h7"/>',
  registrar:'<path d="M5 3.500h10.500V9M5 3.500v17h6M8 8h4.500M8 12h3M13 20.500l.6-3.200 6-6 2.600 2.600-6 6z"/>',
  celular:'<path d="M7 2.500h10v19H7zM11 18.500h2"/>',
  sair:'<path d="M14 4H5v16h9M10 12h10M16.500 8.500 20 12l-3.500 3.500"/>'
};
/* símbolo sem o fundo, para o topo combinar com qualquer tema */
const LOGO_TOPO = (()=>{ try{ return 'data:image/svg+xml;base64,'+btoa(atob(LOGO.split(',')[1]).replace(/<rect width="512"[^>]*\/>/,'')); }catch(e){ return LOGO; } })();
const svg = n => `<svg class="svg" viewBox="0 0 24 24" aria-hidden="true">${TRACOS[n]||''}</svg>`;

const TEMAS = [['leitura','Sala de Leitura'],['couro','Couro e Ouro'],['preto','Preto e Ouro']];
function temaAtual(){ try{ return localStorage.getItem('maximus-tema') || 'leitura'; }catch(e){ return 'leitura'; } }
function aplicarTema(t){
  try{ localStorage.setItem('maximus-tema', t); }catch(e){}
  document.documentElement.dataset.tema = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', {leitura:'#0F3A2C',couro:'#11070A',preto:'#08090A'}[t]||'#0F3A2C');
}

const esc = s => (s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fmtDateBR = iso => { if(!iso) return ''; const [y,m,d]=iso.split('-'); return `${d}/${m}/${y}`; };
const WEEKDAYS_LONG=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const WEEKDAYS_SHORT=['D','S','T','Q','Q','S','S'];
const MONTHS_PT=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const weekdayBR = iso => WEEKDAYS_LONG[new Date(iso+'T12:00:00').getDay()];
const CUIDADOS_LABELS = {
  alimentacao: { realizou:'Realizou alimentação', nao_realizou:'Não realizou alimentação', parcial:'Realizou parcialmente' },
  higienizacao: { sozinho:'Consegue realizar sozinho(a)', com_ajuda:'Consegue com ajuda', nao_consegue:'Não consegue realizar' },
  locomocao: { sozinho:'Anda/locomove-se sozinho(a)', com_auxilio:'Anda/locomove-se com auxílio', nao_anda:'Não anda / não se locomove', rotas_especificas:'Segue apenas rotas específicas conhecidas' },
};
function labelCuidado(campo, valor){
  return (CUIDADOS_LABELS[campo] && CUIDADOS_LABELS[campo][valor]) || valor || '';
}
const TIPO_FALTA_INFO = {
  '': { label:'Não justificada', calBucket:'faltou' },
  atestado: { label:'Atestado médico', calBucket:'justificada' },
  justificada: { label:'Falta justificada', calBucket:'justificada' },
  feriado: { label:'Feriado', calBucket:'feriado' },
  facultativo: { label:'Ponto facultativo', calBucket:'justificada' },
  conselho: { label:'Conselho de classe', calBucket:'justificada' },
};
function cidRowHTML(valor, rid){
  return `<div class="cid-row" data-cid-rid="${rid}" style="border:1px solid var(--border-soft); border-radius:8px; padding:10px;">
    <div style="display:flex; gap:8px; align-items:center;">
      <input class="cid-row-input" data-cid-input value="${esc(valor)}" placeholder="Digite ou escolha, ex: F84.0" list="cid-list-datalist" autocomplete="off" style="flex:1;">
      <button type="button" class="btn btn-danger" data-remove-cid style="padding:4px 9px; font-size:11px; flex-shrink:0;">Remover</button>
    </div>
    <div class="cid-desc-wrap" data-cid-desc-wrap style="display:${valor?'block':'none'}; margin-top:8px;">
      <div style="font-size:12.5px; color:var(--dim); background:var(--panel-alt); border:1px solid var(--border-soft); border-radius:7px; padding:8px 10px;" data-cid-desc-text></div>
    </div>
  </div>`;
}
const RECREIO_LABELS = {
  participacao: { ativa:'Participou ativamente das brincadeiras', pouca:'Participou pouco', nao:'Não participou', isolado:'Ficou isolado(a)' },
  interacao: { colegas:'Interagiu com os colegas', adulto:'Interagiu apenas com adultos', nao:'Não interagiu', conflito:'Teve interações conflituosas' },
};
function labelRecreio(campo, valor){ return (RECREIO_LABELS[campo] && RECREIO_LABELS[campo][valor]) || valor || ''; }
function labelTipoFalta(tipo){
  return (TIPO_FALTA_INFO[tipo||''] || TIPO_FALTA_INFO['']).label;
}
function calBucketTipoFalta(tipo){
  return (TIPO_FALTA_INFO[tipo||''] || TIPO_FALTA_INFO['']).calBucket;
}
const STATUS = {
  realizada:{label:'Realizada', color:'#3F7D45', bg:'#E9F3E9'},
  parcial:{label:'Parcial', color:'#9C7209', bg:'#FBF1DA'},
  nao:{label:'Não realizada', color:'#B23A2E', bg:'#FBEAE7'}
};
function getMonthMatrix(year, month){
  const first = new Date(year, month, 1);
  const startOffset = first.getDay();
  const daysInMonth = new Date(year, month+1, 0).getDate();
  const cells=[];
  for(let i=0;i<startOffset;i++) cells.push(null);
  for(let d=1; d<=daysInMonth; d++) cells.push(`${year}-${pad2(month+1)}-${pad2(d)}`);
  while(cells.length%7!==0) cells.push(null);
  const weeks=[];
  for(let i=0;i<cells.length;i+=7) weeks.push(cells.slice(i,i+7));
  return weeks;
}
const ROLE_LABEL = { professor:'Professor / Auxiliar', gestor:'Gestor (somente leitura)', desenvolvedor:'Administrador' };

/* ============ storage: Firestore (real-time sync) when standalone, Claude storage when previewing here ============ */
const STORAGE_KEY = 'caderno-de-campo:data';
const HAS_CLAUDE_STORAGE = (typeof window.storage !== 'undefined') && typeof window.storage.get === 'function';

const firebaseConfig = {
  apiKey: "AIzaSyA2ZmRY0kYCjW6eJWeFEocNNLgPCGrWpiM",
  authDomain: "maximus-caderno-de-campo.firebaseapp.com",
  projectId: "maximus-caderno-de-campo",
  storageBucket: "maximus-caderno-de-campo.firebasestorage.app",
  messagingSenderId: "377932500926",
  appId: "1:377932500926:web:a1f8c7aaac46c268d0b3ef"
};

let db = null;
let auth = null;
const MODO_SIMPLES = (()=>{ try{ return localStorage.getItem('maximus:conexao') === 'simples'; }catch(e){ return false; } })();
if(!HAS_CLAUDE_STORAGE){
  try{
    const fbApp = initializeApp(firebaseConfig);
    /* Conexão simples: sem cópia local do banco e sem canal contínuo. Entra sozinha no aparelho em que a
       conexão normal trava na abertura, e fica: reativar a cópia antiga poderia reenviar dados velhos. */
    db = MODO_SIMPLES ? initializeFirestore(fbApp, {experimentalForceLongPolling: true}) : getFirestore(fbApp);
    auth = initializeAuth(fbApp, {persistence: browserLocalPersistence}); // só e-mail e senha: não carrega a janela do Google, que segurava a abertura no iPhone
    if(!MODO_SIMPLES && !(/iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1))) enableIndexedDbPersistence(db).catch(()=>{ /* multiple tabs open, or unsupported browser — safe to ignore */ });
  }catch(e){ db = null; auth = null; }
}

const localFallbackStore = {
  async get(key){
    const v = localStorage.getItem(key);
    if(v===null){ const e = new Error('not found'); throw e; }
    return {key, value:v};
  },
  async set(key, value){ localStorage.setItem(key, value); return {key, value}; },
  async delete(key){ localStorage.removeItem(key); return {key, deleted:true}; }
};
const store = HAS_CLAUDE_STORAGE ? window.storage : localFallbackStore;

function withFocusPreserved(fn){
  const active = document.activeElement;
  const id = active && active.id;
  const hasSel = active && typeof active.selectionStart === 'number';
  const start = hasSel ? active.selectionStart : null;
  const end = hasSel ? active.selectionEnd : null;
  fn();
  if(id){
    const el = document.getElementById(id);
    if(el){
      el.focus();
      if(start!==null && el.setSelectionRange){ try{ el.setSelectionRange(start,end); }catch(e){} }
    }
  }
}

/* ============ crypto / auth helpers ============ */
async function sha256Hex(str){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
function randomHex(len){ const a=new Uint8Array(len); crypto.getRandomValues(a); return [...a].map(b=>b.toString(16).padStart(2,'0')).join(''); }
async function hashPassword(pw, salt){ return sha256Hex(salt+':'+pw); }
async function hashAnswer(ans){ return sha256Hex((ans||'').trim().toLowerCase()); }
const MERCADOPAGO_LINK = 'https://mpago.la/12dstcF';
const PLANO_VALOR = 'R$ 29,90';
const PLANO_PERIODICIDADE = 'por mês';
const DIAS_ASSINATURA = 30;
function diasRestantes(expiraTs){
  if(!expiraTs) return null;
  return Math.ceil((expiraTs - Date.now()) / (24*60*60*1000));
}

function validaCPF(cpfRaw){
  const cpf=(cpfRaw||'').replace(/\D/g,'');
  if(cpf.length!==11 || /^(\d)\1{10}$/.test(cpf)) return false;
  let soma=0; for(let i=0;i<9;i++) soma+=parseInt(cpf[i])*(10-i);
  let resto=(soma*10)%11; if(resto>=10) resto=0;
  if(resto!==parseInt(cpf[9])) return false;
  soma=0; for(let i=0;i<10;i++) soma+=parseInt(cpf[i])*(11-i);
  resto=(soma*10)%11; if(resto>=10) resto=0;
  return resto===parseInt(cpf[10]);
}
function fmtCPF(cpf){ cpf=(cpf||'').replace(/\D/g,''); return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4'); }
function validEmail(str){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str||''); }
function validPhone(str){ const d=(str||'').replace(/\D/g,''); return d.length>=10 && d.length<=11; }
function fmtPhone(raw){
  const d=(raw||'').replace(/\D/g,'');
  if(d.length===11) return d.replace(/(\d{2})(\d{5})(\d{4})/,'($1) $2-$3');
  if(d.length===10) return d.replace(/(\d{2})(\d{4})(\d{4})/,'($1) $2-$3');
  return d;
}
function findUserByIdentifier(idn){
  const raw=(idn||'').trim().toLowerCase();
  if(!raw) return null;
  if(raw.includes('@')) return appData.users.find(u=>u.email===raw) || null;
  const digits = raw.replace(/\D/g,'');
  if(!digits) return null;
  return appData.users.find(u=> u.cpf===digits || u.telefone===digits) || null;
}
const SECURITY_QUESTIONS = [
  'Nome do seu primeiro animal de estimação',
  'Cidade onde você nasceu',
  'Nome de solteira da sua mãe',
  'Nome do seu primeiro(a) professor(a)',
  'Outra pergunta (personalizada)'
];

/* ============ bimestre / relatório pedagógico ============ */
/* Calendário da rede estadual de Mato Grosso.
   2027: Portaria nº 463/2026/GS/SEDUC/MT. A portaria não foi lida na íntegra; as datas
   vieram de publicações que a reproduzem. O fim do 1º e do 3º bimestre é estimativa,
   com base no dia do conselho de classe, até a escola confirmar. */
const CAL_SEDUC = {
  2026:{ inicio:'2026-02-02', fim:'2026-12-18', ferias:['2026-07-06','2026-07-20'],
    conselhos:['2026-04-17','2026-06-29','2026-09-28','2026-12-11'] },
  2027:{ inicio:'2027-02-01', fim:'2027-12-17', ferias:['2027-07-05','2027-07-19'],
    pedagogica:['2027-01-20','2027-01-29'], recesso:['2027-12-20','2028-01-18'],
    conselhos:['2027-04-19','2027-07-01','2027-09-29','2027-12-09'],
    bimestres:[['2027-02-01','2027-04-19'],['2027-04-20','2027-07-02'],['2027-07-20','2027-09-29'],['2027-09-30','2027-12-17']],
    estimados:[1,3], fonte:'Portaria nº 463/2026/GS/SEDUC/MT' }
};
function datasBimestre(ano){
  const c = appData && appData.calendarioBimestres && appData.calendarioBimestres[ano];
  return !!((c && c.some(Boolean)) || (CAL_SEDUC[ano] && CAL_SEDUC[ano].bimestres));
}
const bimestreSalvo = (ano,b) => !!(appData && appData.calendarioBimestres && appData.calendarioBimestres[ano] && appData.calendarioBimestres[ano][b-1]);
const anoLetivoAlvo = () => { const d=new Date(); return d.getMonth()===11 ? d.getFullYear()+1 : d.getFullYear(); };

function pascoa(a){
  const g=a%19,c=Math.floor(a/100),h=(c-Math.floor(c/4)-Math.floor((8*c+13)/25)+19*g+15)%30,
    i=h-Math.floor(h/28)*(1-Math.floor(29/(h+1))*Math.floor((21-g)/11)), j=(a+Math.floor(a/4)+i+2-c+Math.floor(c/4))%7, l=i-j,
    m=3+Math.floor((l+40)/44), d=l+28-31*Math.floor(m/4);
  return `${a}-${pad2(m)}-${pad2(d)}`;
}
const cacheFeriados = {};
function feriadosDe(a){
  if(cacheFeriados[a]) return cacheFeriados[a];
  const p=pascoa(a), F='feriado', C='confirmar', m={};
  const add=(iso,nome,tipo)=>{ m[iso]={tipo,nome}; };
  add(somaDias(p,-48),'Carnaval',C); add(somaDias(p,-47),'Carnaval',C); add(somaDias(p,-46),'Quarta-feira de Cinzas',C);
  add(somaDias(p,-2),'Sexta-feira Santa',F); add(somaDias(p,60),'Corpus Christi',F);
  [['01-01','Confraternização Universal',F],['04-21','Tiradentes',F],['05-01','Dia do Trabalho',F],['09-07','Independência do Brasil',F],
   ['10-12','Nossa Senhora Aparecida',F],['10-15','Dia do Professor',C],['10-28','Dia do Servidor Público',C],['11-02','Finados',F],
   ['11-15','Proclamação da República',F],['11-20','Consciência Negra',F],['12-10','Aniversário de Rondonópolis',F],['12-25','Natal',F]
  ].forEach(([d,n,t])=> add(`${a}-${d}`,n,t));
  if(a>=2027) add(`${a}-06-24`,'São João Batista, padroeiro de Rondonópolis',C);
  return cacheFeriados[a]=m;
}
const redeDe = escola => { const e=(appData.escolas||[]).find(x=>x.nome===escola); return e ? e.rede : (/^EM|^CM|^UM|^EI/i.test(escola||'') ? 'municipal' : 'estadual'); };
const semAulaTipo = t => ['feriado','facultativo','conselho'].includes(t);
const entre = (iso,p) => p && iso>=p[0] && iso<=p[1];
/* O que o calendário diz sobre um dia. Férias, conselhos e limites do ano são da
   rede estadual; para escola municipal, só os feriados. */
function infoDia(iso, rede){
  const a=Number(iso.slice(0,4)), c=CAL_SEDUC[a], fer=feriadosDe(a)[iso];
  if(fer && fer.tipo==='feriado') return fer;
  if(rede!=='municipal' && c){
    if(c.conselhos.includes(iso)) return {tipo:'conselho',nome:'Conselho de classe'};
    if(entre(iso,c.ferias)) return {tipo:'ferias',nome:'Férias escolares'};
    if(entre(iso,c.pedagogica)) return {tipo:'pedagogica',nome:'Semana pedagógica'};
    if(iso<c.inicio) return {tipo:'fora',nome:'Antes do início das aulas'};
    if(iso>c.fim) return {tipo:'fora',nome:'Ano letivo encerrado'};
  }
  return fer ? {tipo:'confirmar',nome:fer.nome} : null;
}
function diaDeAula(iso, rede){
  const d=new Date(iso+'T12:00:00').getDay(); if(d===0||d===6) return false;
  const i=infoDia(iso,rede); return !i || i.tipo==='confirmar';
}
function eventosDe(a){
  const c=CAL_SEDUC[a], l=Object.entries(feriadosDe(a)).map(([d,f])=>({d,nome:f.nome,tipo:f.tipo}));
  if(c){
    if(c.pedagogica) l.push({d:c.pedagogica[0],ate:c.pedagogica[1],nome:'Semana pedagógica',tipo:'pedagogica'});
    l.push({d:c.inicio,nome:'Início das aulas',tipo:'marco'},{d:c.ferias[0],ate:c.ferias[1],nome:'Férias escolares',tipo:'ferias'},
      {d:somaDias(c.ferias[1],1),nome:'Volta às aulas',tipo:'marco'},{d:c.fim,nome:`Último dia letivo de ${a}`,tipo:'marco'});
    c.conselhos.forEach((d,i)=> l.push({d,nome:`Conselho de classe do ${i+1}º bimestre`,tipo:'conselho'}));
    if(c.recesso) l.push({d:c.recesso[0],ate:c.recesso[1],nome:'Férias de fim de ano',tipo:'ferias'});
  }
  return l.sort((x,y)=> x.d<y.d?-1:1);
}
const dm = iso => iso.slice(8)+'/'+iso.slice(5,7);

function renderCalendarioLetivo(isDev){
  const a = uiState.anoLetivo || anoLetivoAlvo(), c = CAL_SEDUC[a], hoje=todayISO();
  const cor = {feriado:'d-feriado',confirmar:'d-confirmar',conselho:'d-conselho',ferias:'d-ferias',pedagogica:'d-ferias',fora:'d-fora'};
  const mes = m => `<div class="mesinho"><div class="serif">${MONTHS_PT[m]}</div><div class="mes-grade">
    ${WEEKDAYS_SHORT.map(w=>`<span class="wd">${w}</span>`).join('')}
    ${getMonthMatrix(a,m).flat().map(iso=>{ if(!iso) return '<span></span>';
      const i=infoDia(iso), w=new Date(iso+'T12:00:00').getDay(), marco=c&&(iso===c.inicio||iso===c.fim);
      return `<span class="${marco?'d-marco':i?cor[i.tipo]:(w===0||w===6)?'d-fds':''}${iso===hoje?' d-hoje':''}" ${i?`title="${esc(i.nome)}"`:''}>${Number(iso.slice(8))}</span>`; }).join('')}
  </div></div>`;
  return `<div class="main-panel">
    <div class="linha-titulo"><h1 class="serif">Calendário letivo ${a}</h1>
      <div class="chips">${Object.keys(CAL_SEDUC).map(y=>`<button class="chip ${Number(y)===a?'on':''}" data-ano-letivo="${y}">${y}</button>`).join('')}</div></div>
    <div class="marcos">
      ${[['Início das aulas',dm(c.inicio)],['Férias de julho',dm(c.ferias[0])+' a '+dm(c.ferias[1])],['Último dia',dm(c.fim)]].map(([r,v])=>`<div><span>${r}</span><b class="serif">${v}</b></div>`).join('')}
    </div>
    <div class="card"><h2 class="serif">Bimestres</h2>
      ${[1,2,3,4].map(b=>{ const r=bimestreRange(a,b), est=!bimestreSalvo(a,b) && c.estimados && c.estimados.includes(b), semBase=!bimestreSalvo(a,b) && !c.bimestres;
        return `<div class="linha-bim"><span class="serif">${b}º</span><span>${dm(r[0])} a ${dm(r[1])}</span>${est?'<em>fim estimado, confirme na escola</em>':semBase?'<em>divisão padrão do app</em>':''}</div>`; }).join('')}
      ${isDev?`<button class="btn" id="btn-ajustar-bim" style="margin-top:12px;">Ajustar datas dos bimestres</button>`:''}
    </div>
    <div class="card"><div class="meses">${Array.from({length:12},(_,m)=>mes(m)).join('')}</div>
      <div class="cal-legend"><span><i class="d-marco"></i>início e fim</span><span><i class="d-feriado"></i>feriado</span><span><i class="d-conselho"></i>conselho de classe</span><span><i class="d-ferias"></i>férias e semana pedagógica</span><span><i class="d-confirmar"></i>a confirmar com a escola</span></div></div>
    <div class="card"><h2 class="serif">Todas as datas</h2>
      ${eventosDe(a).map(e=>`<div class="evento ${e.d<hoje&&!(e.ate>=hoje)?'passou':''}"><b>${dm(e.d)}${e.ate?' a '+dm(e.ate):''}</b><span>${esc(e.nome)}${e.tipo==='confirmar'?' <em>a confirmar</em>':''}</span></div>`).join('')}
      <p class="rodape">${c.fonte?'Base: '+c.fonte+', rede estadual. ':'Datas da rede estadual. '}Cada escola aprova o próprio calendário, e a rede municipal pode ter datas diferentes. Feriados incluem os de Rondonópolis.</p></div>
  </div>`;
}

const ENDERECO = 'maxsilva2000.github.io/MaximusCadernodeCampo';
/* quem já tinha o app instalado continua com o ícone antigo até reinstalar */
function avisoIcone(){
  let visto=''; try{ visto=localStorage.getItem('maximus-icone2612'); }catch(e){}
  if(!isStandalone || visto) return '';
  return `<div class="card" style="font-size:15px;">
  <h2 class="serif" style="margin:0;">O ícone do app mudou</h2>
  <p style="margin:6px 0 10px;line-height:1.5">Se na sua tela ainda aparece o ícone antigo, troque assim. Nada se perde: seus dados ficam guardados na sua conta.</p>
  <ol style="margin:0;padding-left:22px;line-height:1.6"><li>Tire um <b>print desta tela</b> e tenha em mãos seu e-mail e sua senha.</li>
  ${isIOS ? `<li>Segure o ícone antigo e toque em <b>Remover app</b> ou <b>Apagar favorito</b>.</li><li>Abra no <b>Safari</b>: <b style="overflow-wrap:anywhere">${ENDERECO}</b></li><li>Toque em <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>.</li><li>Abra pelo ícone novo e entre com seu e-mail e senha.</li>`
  : `<li>Segure o ícone antigo e toque em <b>Desinstalar</b>. Se perguntar sobre apagar dados, <b>não marque</b>.</li><li>Abra no <b>Chrome</b>: <b style="overflow-wrap:anywhere">${ENDERECO}</b></li><li>Toque nos três pontinhos e em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li>`}</ol>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn btn-gold" data-copiar-endereco>Copiar endereço</button><button class="btn" data-icone-visto>Já estou com o novo</button></div></div>`;
}
function renderHoje(lista, canEdit, user){
  const hoje=todayISO(), d=new Date(), a=d.getFullYear(), info=infoDia(hoje, user.escola?redeDe(user.escola):'estadual');
  const reg = s => (appData.entries[s.id]||[]).find(e=>e.data===hoje);
  const feitos = lista.filter(reg).length, util=diaDeAula(hoje, user.escola?redeDe(user.escola):'estadual');
  const prox = [...eventosDe(a),...(CAL_SEDUC[a+1]?eventosDe(a+1):[])].filter(e=>e.d>=hoje).slice(0,4);
  const falta = iso => { const n=Math.round((new Date(iso+'T12:00:00')-new Date(hoje+'T12:00:00'))/864e5); return n===0?'hoje':n===1?'amanhã':`em ${n} dias`; };
  const ini = n => (n||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  const mostrar = lista.slice(0, uiState.limHoje||30), semReg = lista.filter(s=>!reg(s)), papel = user.role;
  const atalhos = [['alunos','Alunos','data-abrir-alunos'], canEdit&&['novo','Novo aluno','data-novo-aluno'], ['calendario','Calendário letivo','data-ir-calendario'],
    ['sino','Avisos','data-abrir-avisos',contarNotificacoesNaoLidas()], (papel==='gestor'||papel==='professor')&&['balao','Mensagens','data-mensagens',contarMensagensGestorNaoLidas()],
    papel==='desenvolvedor'&&['pessoa','Usuários e ajustes','data-ir-usuarios'], papel==='desenvolvedor'&&['escola','Escolas','data-ir-escolas']].filter(Boolean);
  return `<div class="main-panel">${avisoIcone()}
    <section class="heroi"><div>${WEEKDAYS_LONG[d.getDay()]}, ${getBimestre(d)}º bimestre</div>
      <h1 class="serif">${d.getDate()} de ${MONTHS_PT[d.getMonth()].toLowerCase()}</h1>
      ${info?`<p>${esc(info.nome)}${info.tipo==='confirmar'?', confirme com a escola':''}</p>`:''}
      ${lista.length && util?`<div class="barra-dia"><i style="width:${Math.round(feitos/lista.length*100)}%"></i></div><p><b>${feitos}</b> de ${lista.length} ${lista.length===1?'aluno registrado':'alunos registrados'} hoje</p>`:''}
    </section>
    ${canEdit && util && semReg.length?`<button class="registrar" data-registrar="${semReg[0].id}">${svg('registrar')}<span><strong class="serif">Registrar o dia</strong><small>Próximo: ${esc(semReg[0].nome)||'Sem nome'}${semReg.length>1?` e mais ${semReg.length-1}`:''}</small></span></button>`:''}
    <div class="atalhos n${atalhos.length}">${atalhos.map(([i,n,a,q])=>`<button ${a}>${svg(i)}${q?`<span class="bolinha">${q}</span>`:''}<span>${n}</span></button>`).join('')}</div>
    <div class="hoje-grade">
    <div class="card"><h2 class="serif">Alunos</h2>
      ${lista.length===0?`<p class="rodape" style="margin:0 0 12px;">${canEdit?'Cadastre o primeiro aluno para começar o caderno de campo.':'Nenhum aluno da sua escola foi cadastrado ainda.'}</p>${canEdit?`<button class="btn btn-gold" data-novo-aluno>${svg('mais')} Novo aluno</button>`:''}`:''}
      ${mostrar.map(s=>{ const e=reg(s); return `<div class="aluno-hoje"><button class="abrir" data-abrir-aluno="${s.id}"><span class="iniciais serif">${esc(ini(s.nome))}</span><span class="quem"><b>${esc(s.nome)||'Sem nome'}</b><small>${esc([s.serie,s.horarioEstudo].filter(Boolean).join(' · '))||'Sem turma'}</small></span></button>
        ${e?`<span class="etq ${e.presente?'ok':semAulaTipo(e.tipoFalta)?'neutra':'falta'}">${e.presente?'Presente':semAulaTipo(e.tipoFalta)?'Sem aula':'Faltou'}</span>`:canEdit?`<button class="btn ${util?'btn-gold':''}" data-registrar="${s.id}">Registrar</button>`:'<span class="etq neutra">Sem registro</span>'}</div>`; }).join('')}
      ${lista.length>mostrar.length?`<button class="btn" id="btn-mais-hoje" style="width:100%;margin-top:12px;">Mostrar mais (${lista.length-mostrar.length})</button>`:''}
    </div>
    <div class="card"><h2 class="serif">Próximas datas</h2>
      ${prox.map(e=>`<div class="evento"><b>${dm(e.d)}</b><span>${esc(e.nome)}<small>${falta(e.d)}</small></span></div>`).join('')}
      <button class="btn" data-ir-calendario style="width:100%;margin-top:12px;">${svg('calendario')} Calendário ${anoLetivoAlvo()}</button></div>
    </div></div>`;
}

function renderEspacoCard(){
  const pct = Math.round(Math.max(0, ...Object.values(base).map(x=>new Blob([x]).size))/1000000*1000)/10;
  return `<div class="card" style="margin-bottom:20px;"><h2 class="serif">Espaço do banco de dados</h2>
    <div class="barra-dia claro"><i style="width:${Math.min(100,pct)}%;${pct>75?'background:var(--red)':''}"></i></div>
    <p class="rodape"><b>${String(pct).replace('.',',')}%</b> usado. Cada professor tem o próprio espaço, de até 1 MB sem contar as fotos. Este é o mais cheio. Perto de 100%, novos registros deixam de ser salvos.</p></div>`;
}

let ultimaTela = '';
function wireNovo(selected, canEdit){
  const chave = [uiState.view, uiState.selectedId, uiState.anoLetivo].join('|');
  if(chave!==ultimaTela){ ultimaTela=chave; window.scrollTo(0,0); const m=document.querySelector('.main'); if(m){ m.classList.add('entrando'); setTimeout(()=>m.classList.remove('entrando'),500); } }
  renderPendente = false;
  const ao = (sel,fn)=> document.querySelectorAll(sel).forEach(el=> el.addEventListener('click',()=>fn(el)));
  const ir = (view,id)=>{ uiState.view=view; if(id!==undefined) uiState.selectedId=id; uiState.sidebarOpen=false; renderApp(); };
  ao('[data-ir-hoje]', ()=> ir('ficha',null));
  ao('[data-ir-calendario]', ()=> ir('calendario'));
  ao('[data-ano-letivo]', el=>{ uiState.anoLetivo=Number(el.dataset.anoLetivo); renderApp(); });
  ao('[data-abrir-alunos]', ()=>{ uiState.sidebarOpen=!uiState.sidebarOpen; renderApp(); });
  ao('[data-abrir-avisos]', ()=> openNotificacoesModal());
  ao('[data-icone-visto]', ()=>{ try{ localStorage.setItem('maximus-icone2612','1'); }catch(e){} renderApp(); });
  ao('[data-copiar-endereco]', async el=>{ try{ await navigator.clipboard.writeText('https://'+ENDERECO+'/'); el.textContent='Endereço copiado'; }catch(e){ el.textContent='Anote o endereço da tela'; } });
  ao('[data-mensagens]', ()=> document.getElementById('btn-mensagens-gestor')?.click());
  ao('[data-ir-usuarios]', ()=> ir('usuarios'));
  ao('[data-ir-escolas]', ()=> ir('escolas'));
  ao('[data-novo-aluno]', ()=> openStudentModal(null));
  ao('[data-abrir-aluno]', el=> ir('ficha',el.dataset.abrirAluno));
  ao('[data-registrar]', el=>{ const s=appData.students.find(x=>x.id===el.dataset.registrar); if(s) openEntryModal(null, todayISO(), s); });
  ao('#btn-mais-hoje', ()=>{ uiState.limHoje=(uiState.limHoje||30)+30; renderApp(); });
  ao('#btn-ajustar-bim', ()=>{ uiState.calBimAnoEdit=uiState.anoLetivo||anoLetivoAlvo(); ir('usuarios'); document.getElementById('cal-bim-ano-select')?.scrollIntoView({block:'center'}); });
  ao('[data-tema-op]', el=>{ aplicarTema(el.dataset.temaOp); renderApp(); });
}

function getBimestre(dateObj){
  const iso = isoLocal(dateObj), ano = dateObj.getFullYear();
  if(datasBimestre(ano)){
    for(let b=1;b<=3;b++) if(iso <= bimestreRange(ano,b)[1]) return b;
    return 4;
  }
  const m = dateObj.getMonth()+1;
  if(m<=3) return 1; if(m<=6) return 2; if(m<=9) return 3; return 4;
}
function bimestreRange(year, bim){
  const custom = appData && appData.calendarioBimestres && appData.calendarioBimestres[year] && appData.calendarioBimestres[year][bim-1];
  if(custom && custom[0] && custom[1]) return custom;
  if(CAL_SEDUC[year] && CAL_SEDUC[year].bimestres) return CAL_SEDUC[year].bimestres[bim-1];
  const ranges=[[1,3],[4,6],[7,9],[10,12]];
  const [m0,m1]=ranges[bim-1];
  const start=`${year}-${pad2(m0)}-01`;
  const endDay=new Date(year,m1,0).getDate();
  const end=`${year}-${pad2(m1)}-${pad2(endDay)}`;
  return [start,end];
}
function renderCalendarioBimestresCard(){
  const anoAtual = new Date().getFullYear();
  const anoSelecionado = uiState.calBimAnoEdit || anoLetivoAlvo();
  return `
    <div class="card" style="margin-bottom:20px;">
      <div class="tab-badge">Calendário escolar</div>
      <div class="serif" style="font-size:18px;font-weight:700;color:var(--titulo);margin:8px 0 6px;">📅 Datas reais de cada bimestre</div>
      <div style="font-size:12px; color:var(--dim); margin-bottom:12px;">${CAL_SEDUC[anoSelecionado]&&CAL_SEDUC[anoSelecionado].bimestres ? 'As datas de '+anoSelecionado+' já seguem as datas divulgadas da portaria da SEDUC/MT. O fim do 1º e do 3º bimestre foi estimado pelos conselhos de classe: confira com a escola e salve.' : 'Sem datas salvas, o sistema divide o ano em jan-mar, abr-jun, jul-set e out-dez. Ajuste aqui pelo calendário da escola.'} Estas datas valem para todos os relatórios, da rede estadual e da municipal.</div>
      <label class="field" style="max-width:160px; margin-bottom:14px;"><span>Ano</span>
        <select id="cal-bim-ano-select">
          ${[anoAtual-1, anoAtual, anoAtual+1].map(y=>`<option value="${y}" ${y===anoSelecionado?'selected':''}>${y}</option>`).join('')}
        </select>
      </label>
      <div class="grid2">
        ${[1,2,3,4].map(b=>{
          const [defStart, defEnd] = bimestreRange(anoSelecionado, b);
          return `
            <div>
              <div class="label-mini" style="margin-bottom:4px;">${b}º Bimestre</div>
              <div style="display:flex; gap:8px; align-items:center;">
                <input type="date" id="cal-bim-${b}-start" value="${defStart}">
                <span style="color:var(--dim);">até</span>
                <input type="date" id="cal-bim-${b}-end" value="${defEnd}">
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <button class="btn btn-gold" id="btn-save-calendario-bimestres" style="margin-top:14px;">Salvar calendário de ${anoSelecionado}</button>
      <div id="cal-bim-saved-msg" style="display:none; margin-top:8px; font-size:12.5px; color:var(--green);">✅ Calendário salvo.</div>
    </div>
  `;
}
function freqLabel(pct){
  if(pct>=90) return 'assídua e regular, evidenciando comprometimento com sua rotina escolar';
  if(pct>=75) return 'regular, com ausências pontuais que não comprometeram significativamente o acompanhamento pedagógico';
  if(pct>=50) return 'irregular, com faltas recorrentes que podem comprometer a continuidade do processo de ensino-aprendizagem, sendo recomendável investigação junto à família';
  return 'descontínua, com número elevado de ausências, o que demanda articulação urgente com a família e a equipe multidisciplinar para investigação das causas e definição de estratégias de reengajamento';
}
function desempenhoLabel(pct){
  if(pct>=80) return 'consistente e progressivo, com indícios claros de avanço na autonomia para a realização das atividades propostas';
  if(pct>=50) return 'satisfatório, com engajamento em parte significativa das atividades propostas, ainda dependendo de mediação pontual em determinados momentos';
  if(pct>=25) return 'em desenvolvimento inicial, necessitando de suporte contínuo e mediação constante para a realização das propostas pedagógicas';
  return 'incipiente, demandando intensificação do suporte individualizado e revisão das estratégias de mediação utilizadas nas atividades propostas';
}
function competenciasRelevantes(pctPresenca, pctReal){
  const comp = [];
  comp.push('Competência Geral 8 (Autoconhecimento e Autocuidado)');
  comp.push('Competência Geral 9 (Empatia e Cooperação)');
  if(pctPresenca>=75) comp.push('Competência Geral 10 (Responsabilidade e Cidadania)');
  if(pctReal>=50) comp.push('Competência Geral 4 (Comunicação)');
  return comp;
}
function cidContext(cid){
  if(!cid || !cid.trim()) return '';
  const c = cid.trim().toUpperCase();
  const map = [
    [/^F7[0-9]/, 'É fundamental a adequação das estratégias pedagógicas ao ritmo de aprendizagem do(a) estudante, com ênfase no desenvolvimento da autonomia e das habilidades funcionais no cotidiano escolar.'],
    [/^F84/, 'As práticas pedagógicas devem priorizar rotina estruturada, comunicação clara e apoio à regulação sensorial e social.'],
    [/^F90/, 'Recomendam-se estratégias de organização, fragmentação das tarefas e reforço positivo contínuo.'],
    [/^F80/, 'Recomenda-se o uso de recursos de apoio à comunicação e tempo ampliado para resposta.'],
    [/^F81/, 'Recomenda-se a adaptação de materiais de leitura, escrita ou cálculo conforme a necessidade específica.'],
    [/^F82/, 'É importante o uso de atividades de coordenação motora adaptadas e tempo ampliado para tarefas que exijam planejamento motor.'],
    [/^F83/, 'As estratégias pedagógicas devem combinar apoios de linguagem, leitura/escrita e organização motora, conforme as áreas afetadas.'],
    [/^F9[12345]/, 'Recomenda-se acompanhamento próximo do comportamento e das emoções, com combinados claros, previsibilidade de rotina e mediação constante.'],
    [/^G40/, 'É importante manter um ambiente seguro e comunicação constante com a família sobre eventuais episódios.'],
    [/^G8[012]/, 'São essenciais as adaptações relacionadas à mobilidade, à comunicação e ao acesso físico às atividades propostas.'],
    [/^G9[13]/, 'É essencial atenção redobrada ao desenvolvimento cognitivo e motor, com apoio individualizado e comunicação constante com a equipe de saúde e a família.'],
    [/^Q90/, 'É relevante o uso de recursos visuais, repetição estruturada e valorização das conquistas individuais ao longo do processo de aprendizagem.'],
    [/^Q05/, 'São essenciais as adaptações relacionadas à mobilidade e à acessibilidade física do ambiente escolar.'],
    [/^Q(87|99|77)/, 'É importante uma abordagem individualizada, com apoio pedagógico e adaptações conforme as necessidades específicas apresentadas pelo(a) estudante.'],
    [/^H9[01]/, 'É necessário o uso de recursos visuais e, quando aplicável, de Libras como forma de comunicação.'],
    [/^H54/, 'São necessárias adaptações táteis e sonoras nos materiais e nas atividades propostas.'],
    [/^E(70|84)/, 'É importante o acompanhamento próximo das condições de saúde do(a) estudante, com atenção a fadiga, rotina alimentar (quando aplicável) e adequações no ritmo das atividades.'],
    [/^R62/, 'É fundamental o suporte individualizado e a observação contínua do desenvolvimento, com estratégias adaptadas ao ritmo próprio do(a) estudante.'],
    [/^M4[01]/, 'É importante atenção à postura durante as atividades e adaptação do mobiliário quando necessário.'],
  ];
  for(const [re, txt] of map){ if(re.test(c)) return txt; }
  return `As estratégias pedagógicas devem ser adaptadas conforme as necessidades individuais do(a) estudante.`;
}
function estrategiasAdaptacao(cid){
  const c=(cid||'').toUpperCase();
  if(/^F7[0-9]/.test(c)) return 'materiais concretos, atividades práticas e visuais, linguagem simples e objetiva, repetição estruturada, tempo ampliado e mediação individualizada constante, com foco no desenvolvimento de habilidades funcionais e na autonomia';
  if(/^F84/.test(c)) return 'rotina estruturada e previsível, comunicação clara e objetiva, apoio visual (agenda visual, pictogramas), redução de estímulos sensoriais excessivos e mediação individualizada para favorecer a regulação emocional e a participação social';
  if(/^F90/.test(c)) return 'fragmentação das tarefas em etapas curtas, instruções objetivas, reforço positivo contínuo, pausas programadas e organização visual do tempo e das atividades';
  if(/^F80/.test(c)) return 'apoio à comunicação (recursos visuais, gestuais ou alternativos), repetição e modelagem da linguagem, tempo ampliado para resposta e valorização de todas as formas de expressão do(a) estudante';
  if(/^F81/.test(c)) return 'adaptação de materiais de leitura e escrita, uso de recursos multissensoriais, tempo ampliado, avaliação processual e valorização das estratégias próprias de aprendizagem do(a) estudante';
  if(/^F82/.test(c)) return 'atividades de coordenação motora fina e ampla adaptadas, tempo ampliado para tarefas manuais, materiais adaptados (lápis engrossado, tesoura adaptada) e valorização do progresso motor individual';
  if(/^F83/.test(c)) return 'combinação de apoios de linguagem, leitura/escrita e organização motora, com mediação constante e avaliação processual conforme as áreas específicas afetadas';
  if(/^F9[12345]/.test(c)) return 'combinados claros de convivência, rotina previsível, mediação constante do comportamento e das emoções, reforço positivo e comunicação próxima com a família';
  if(/^G40/.test(c)) return 'ambiente seguro, atenção às condições de segurança durante as atividades, comunicação com a família sobre crises e retomada gradual das atividades após eventuais episódios';
  if(/^G8[012]/.test(c)) return 'adaptações relacionadas à mobilidade e ao posicionamento, recursos de acessibilidade física, apoio físico quando necessário e adequação dos materiais para a execução motora das atividades';
  if(/^G9[13]/.test(c)) return 'acompanhamento individualizado do desenvolvimento cognitivo e motor, apoio constante nas atividades e comunicação próxima com a equipe de saúde e a família';
  if(/^Q05/.test(c)) return 'adaptações relacionadas à mobilidade, acessibilidade física do ambiente e adequação de materiais e mobiliário';
  if(/^Q(87|99|77)/.test(c)) return 'abordagem individualizada com apoio pedagógico e mediação constante, com adaptações definidas conforme as necessidades específicas apresentadas';
  if(/^H9[01]/.test(c)) return 'uso de recursos visuais, apoio de Libras quando aplicável, posicionamento estratégico em sala e comunicação visual clara das instruções';
  if(/^H54/.test(c)) return 'materiais em Braille ou ampliados quando aplicável, descrição verbal das atividades visuais, recursos táteis e sonoros e organização física do espaço para autonomia de locomoção';
  if(/^Q90/.test(c)) return 'uso de recursos visuais, repetição estruturada, tempo ampliado, valorização das conquistas individuais e atividades que favoreçam a coordenação motora e a autonomia';
  if(/^E(70|84)/.test(c)) return 'atenção à rotina e às condições de saúde do(a) estudante, ajuste do ritmo das atividades conforme necessário e comunicação próxima com a família';
  if(/^R62/.test(c)) return 'suporte individualizado, observação contínua do desenvolvimento e estratégias adaptadas ao ritmo próprio do(a) estudante';
  if(/^M4[01]/.test(c)) return 'atenção à postura durante as atividades, pausas para alongamento quando necessário e adaptação do mobiliário';
  return 'recursos e estratégias adaptados às necessidades específicas do(a) estudante, com mediação individualizada, linguagem acessível e avaliação processual e formativa';
}

const BNCC_SKILLS = {"Corpo, gestos e movimentos":[{"codigo":"EI01CG01","texto":"Movimentar as partes do corpo para exprimir corporalmente emoções, necessidades e desejos.","et":"EI"},{"codigo":"EI01CG02","texto":"Experimentar as possibilidades corporais nas brincadeiras e interações em ambientes acolhedores e desafiantes.","et":"EI"},{"codigo":"EI01CG03","texto":"Imitar gestos e movimentos de outras crianças, adultos e animais.","et":"EI"},{"codigo":"EI01CG04","texto":"Participar do cuidado do seu corpo e da promoção do seu bem-estar.","et":"EI"},{"codigo":"EI01CG05","texto":"Utilizar os movimentos de preensão, encaixe e lançamento, ampliando suas possibilidades de manuseio de diferentes materiais e objetos.","et":"EI"},{"codigo":"EI02CG01","texto":"Apropriar-se de gestos e movimentos de sua cultura no cuidado de si e nos jogos e brincadeiras.","et":"EI"},{"codigo":"EI02CG02","texto":"Deslocar seu corpo no espaço, orientando-se por noções como em frente, atrás, no alto, embaixo, dentro, fora etc., ao se envolver em brincadeiras e atividades de diferentes naturezas.","et":"EI"},{"codigo":"EI02CG03","texto":"Explorar formas de deslocamento no espaço (pular, saltar, dançar), combinando movimentos e seguindo orientações.","et":"EI"},{"codigo":"EI02CG04","texto":"Demonstrar progressiva independência no cuidado do seu corpo.","et":"EI"},{"codigo":"EI02CG05","texto":"Desenvolver progressivamente as habilidades manuais, adquirindo controle para desenhar, pintar, rasgar, folhear, entre outros.","et":"EI"},{"codigo":"EI03CG01","texto":"Criar com o corpo formas diversificadas de expressão de sentimentos, sensações e emoções, tanto nas situações do cotidiano quanto em brincadeiras, dança, teatro, música.","et":"EI"},{"codigo":"EI03CG02","texto":"Demonstrar controle e adequação do uso de seu corpo em brincadeiras e jogos, escuta e reconto de histórias, atividades artísticas, entre outras possibilidades.","et":"EI"},{"codigo":"EI03CG03","texto":"Criar movimentos, gestos, olhares e mímicas em brincadeiras, jogos e atividades artísticas como dança, teatro e música.","et":"EI"},{"codigo":"EI03CG04","texto":"Adotar hábitos de autocuidado relacionados a higiene, alimentação, conforto e aparência.","et":"EI"},{"codigo":"EI03CG05","texto":"Coordenar suas habilidades manuais no atendimento adequado a seus interesses e necessidades em situações diversas.","et":"EI"}],"Escuta, fala, pensamento e imaginação":[{"codigo":"EI01EF01","texto":"Reconhecer quando é chamado por seu nome e reconhecer os nomes de pessoas com quem convive.","et":"EI"},{"codigo":"EI01EF02","texto":"Demonstrar interesse ao ouvir a leitura de poemas e a apresentação de músicas.","et":"EI"},{"codigo":"EI01EF03","texto":"Demonstrar interesse ao ouvir histórias lidas ou contadas, observando ilustrações e os movimentos de leitura do adulto-leitor (modo de segurar o portador e de virar as páginas).","et":"EI"},{"codigo":"EI01EF04","texto":"Reconhecer elementos das ilustrações de histórias, apontando-os, a pedido do adulto-leitor.","et":"EI"},{"codigo":"EI01EF05","texto":"Imitar as variações de entonação e gestos realizados pelos adultos, ao ler histórias e ao cantar.","et":"EI"},{"codigo":"EI01EF06","texto":"Comunicar-se com outras pessoas usando movimentos, gestos, balbucios, fala e outras formas de expressão.","et":"EI"},{"codigo":"EI01EF07","texto":"Conhecer e manipular materiais impressos e audiovisuais em diferentes portadores (livro, revista, gibi, jornal, cartaz, CD, tablet etc.).","et":"EI"},{"codigo":"EI01EF08","texto":"Participar de situações de escuta de textos em diferentes gêneros textuais (poemas, fábulas, contos, receitas, quadrinhos, anúncios etc.).","et":"EI"},{"codigo":"EI01EF09","texto":"Conhecer e manipular diferentes instrumentos e suportes de escrita.","et":"EI"},{"codigo":"EI02EF01","texto":"Dialogar com crianças e adultos, expressando seus desejos, necessidades, sentimentos e opiniões.","et":"EI"},{"codigo":"EI02EF02","texto":"Identificar e criar diferentes sons e reconhecer rimas e aliterações em cantigas de roda e textos poéticos.","et":"EI"},{"codigo":"EI02EF03","texto":"Demonstrar interesse e atenção ao ouvir a leitura de histórias e outros textos, diferenciando escrita de ilustrações, e acompanhando, com orientação do adulto-leitor, a direção da leitura (de cima para baixo, da esquerda para a direita).","et":"EI"},{"codigo":"EI02EF04","texto":"Formular e responder perguntas sobre fatos da história narrada, identificando cenários, personagens e principais acontecimentos.","et":"EI"},{"codigo":"EI02EF05","texto":"Relatar experiências e fatos acontecidos, histórias ouvidas, filmes ou peças teatrais assistidos etc.","et":"EI"},{"codigo":"EI02EF06","texto":"Criar e contar histórias oralmente, com base em imagens ou temas sugeridos.","et":"EI"},{"codigo":"EI02EF07","texto":"Manusear diferentes portadores textuais, demonstrando reconhecer seus usos sociais.","et":"EI"},{"codigo":"EI02EF08","texto":"Manipular textos e participar de situações de escuta para ampliar seu contato com diferentes gêneros textuais (parlendas, histórias de aventura, tirinhas, cartazes de sala, cardápios, notícias etc.).","et":"EI"},{"codigo":"EI02EF09","texto":"Manusear diferentes instrumentos e suportes de escrita para desenhar, traçar letras e outros sinais gráficos.","et":"EI"},{"codigo":"EI03EF01","texto":"Expressar ideias, desejos e sentimentos sobre suas vivências, por meio da linguagem oral e escrita (escrita espontânea), de fotos, desenhos e outras formas de expressão.","et":"EI"},{"codigo":"EI03EF02","texto":"Inventar brincadeiras cantadas, poemas e canções, criando rimas, aliterações e ritmos.","et":"EI"},{"codigo":"EI03EF03","texto":"Escolher e folhear livros, procurando orientar-se por temas e ilustrações e tentando identificar palavras conhecidas.","et":"EI"},{"codigo":"EI03EF04","texto":"Recontar histórias ouvidas e planejar coletivamente roteiros de vídeos e de encenações, definindo os contextos, os personagens, a estrutura da história.","et":"EI"},{"codigo":"EI03EF05","texto":"Recontar histórias ouvidas para produção de reconto escrito, tendo o professor como escriba.","et":"EI"},{"codigo":"EI03EF06","texto":"Produzir suas próprias histórias orais e escritas (escrita espontânea), em situações com função social significativa.","et":"EI"},{"codigo":"EI03EF07","texto":"Levantar hipóteses sobre gêneros textuais veiculados em portadores conhecidos, recorrendo a estratégias de observação gráfica e/ou de leitura.","et":"EI"},{"codigo":"EI03EF08","texto":"Selecionar livros e textos de gêneros conhecidos para a leitura de um adulto e/ou para sua própria leitura (partindo de seu repertório sobre esses textos, como a recuperação pela memória, pela leitura das ilustrações etc.).","et":"EI"},{"codigo":"EI03EF09","texto":"Levantar hipóteses em relação à linguagem escrita, realizando registros de palavras e textos, por meio de escrita espontânea.","et":"EI"}],"O eu, o outro e o nós":[{"codigo":"EI01EO01","texto":"Perceber que suas ações têm efeitos nas outras crianças e nos adultos.","et":"EI"},{"codigo":"EI01EO02","texto":"Perceber as possibilidades e os limites de seu corpo nas brincadeiras e interações das quais participa.","et":"EI"},{"codigo":"EI01EO03","texto":"Interagir com crianças da mesma faixa etária e adultos ao explorar espaços, materiais, objetos, brinquedos.","et":"EI"},{"codigo":"EI01EO04","texto":"Comunicar necessidades, desejos e emoções, utilizando gestos, balbucios, palavras.","et":"EI"},{"codigo":"EI01EO05","texto":"Reconhecer seu corpo e expressar suas sensações em momentos de alimentação, higiene, brincadeira e descanso.","et":"EI"},{"codigo":"EI01EO06","texto":"Interagir com outras crianças da mesma faixa etária e adultos, adaptando-se ao convívio social.","et":"EI"},{"codigo":"EI02EO01","texto":"Demonstrar atitudes de cuidado e solidariedade na interação com crianças e adultos.","et":"EI"},{"codigo":"EI02EO02","texto":"Demonstrar imagem positiva de si e confiança em sua capacidade para enfrentar dificuldades e desafios.","et":"EI"},{"codigo":"EI02EO03","texto":"Compartilhar os objetos e os espaços com crianças da mesma faixa etária e adultos.","et":"EI"},{"codigo":"EI02EO04","texto":"Comunicar-se com os colegas e os adultos, buscando compreendê-los e fazendo-se compreender.","et":"EI"},{"codigo":"EI02EO05","texto":"Perceber que as pessoas têm características físicas diferentes, respeitando essas diferenças.","et":"EI"},{"codigo":"EI02EO06","texto":"Respeitar regras básicas de convívio social nas interações e brincadeiras.","et":"EI"},{"codigo":"EI02EO07","texto":"Resolver conflitos nas interações e brincadeiras, com a orientação de um adulto.","et":"EI"},{"codigo":"EI03EO01","texto":"Demonstrar empatia pelos outros, percebendo que as pessoas têm diferentes sentimentos, necessidades e maneiras de pensar e agir.","et":"EI"},{"codigo":"EI03EO02","texto":"Agir de maneira independente, com confiança em suas capacidades, reconhecendo suas conquistas e limitações.","et":"EI"},{"codigo":"EI03EO03","texto":"Ampliar as relações interpessoais, desenvolvendo atitudes de participação e cooperação.","et":"EI"},{"codigo":"EI03EO04","texto":"Comunicar suas ideias e sentimentos a pessoas e grupos diversos.","et":"EI"},{"codigo":"EI03EO05","texto":"Demonstrar valorização das características de seu corpo e respeitar as características dos outros (crianças e adultos) com os quais convive.","et":"EI"},{"codigo":"EI03EO06","texto":"Manifestar interesse e respeito por diferentes culturas e modos de vida.","et":"EI"},{"codigo":"EI03EO07","texto":"Usar estratégias pautadas no respeito mútuo para lidar com conflitos nas interações com crianças e adultos.","et":"EI"}],"Espaços, tempos, quantidades, relações e transformações":[{"codigo":"EI01ET01","texto":"Explorar e descobrir as propriedades de objetos e materiais (odor, cor, sabor, temperatura).","et":"EI"},{"codigo":"EI01ET02","texto":"Explorar relações de causa e efeito (transbordar, tingir, misturar, mover e remover etc.) na interação com o mundo físico.","et":"EI"},{"codigo":"EI01ET03","texto":"Explorar o ambiente pela ação e observação, manipulando, experimentando e fazendo descobertas.","et":"EI"},{"codigo":"EI01ET04","texto":"Manipular, experimentar, arrumar e explorar o espaço por meio de experiências de deslocamentos de si e dos objetos.","et":"EI"},{"codigo":"EI01ET05","texto":"Manipular materiais diversos e variados para comparar as diferenças e semelhanças entre eles.","et":"EI"},{"codigo":"EI01ET06","texto":"Vivenciar diferentes ritmos, velocidades e fluxos nas interações e brincadeiras (em danças, balanços, escorregadores etc.).","et":"EI"},{"codigo":"EI02ET01","texto":"Explorar e descrever semelhanças e diferenças entre as características e propriedades dos objetos (textura, massa, tamanho).","et":"EI"},{"codigo":"EI02ET02","texto":"Observar, relatar e descrever incidentes do cotidiano e fenômenos naturais (luz solar, vento, chuva etc.).","et":"EI"},{"codigo":"EI02ET03","texto":"Compartilhar, com outras crianças, situações de cuidado de plantas e animais nos espaços da instituição e fora dela.","et":"EI"},{"codigo":"EI02ET04","texto":"Identificar relações espaciais (dentro e fora, em cima, embaixo, acima, abaixo, entre e do lado) e temporais (antes, durante e depois).","et":"EI"},{"codigo":"EI02ET05","texto":"Classificar objetos, considerando determinado atributo (tamanho, peso, cor, forma etc.).","et":"EI"},{"codigo":"EI02ET06","texto":"Utilizar conceitos básicos de tempo (agora, antes, durante, depois, ontem, hoje, amanhã, lento, rápido, depressa, devagar).","et":"EI"},{"codigo":"EI02ET07","texto":"Contar oralmente objetos, pessoas, livros etc., em contextos diversos.","et":"EI"},{"codigo":"EI02ET08","texto":"Registrar com números a quantidade de crianças (meninas e meninos, presentes e ausentes) e a quantidade de objetos da mesma natureza (bonecas, bolas, livros etc.).","et":"EI"},{"codigo":"EI03ET01","texto":"Estabelecer relações de comparação entre objetos, observando suas propriedades.","et":"EI"},{"codigo":"EI03ET02","texto":"Observar e descrever mudanças em diferentes materiais, resultantes de ações sobre eles, em experimentos envolvendo fenômenos naturais e artificiais.","et":"EI"},{"codigo":"EI03ET03","texto":"Identificar e selecionar fontes de informações, para responder a questões sobre a natureza, seus fenômenos, sua conservação.","et":"EI"},{"codigo":"EI03ET04","texto":"Registrar observações, manipulações e medidas, usando múltiplas linguagens (desenho, registro por números ou escrita espontânea), em diferentes suportes.","et":"EI"},{"codigo":"EI03ET05","texto":"Classificar objetos e figuras de acordo com suas semelhanças e diferenças.","et":"EI"},{"codigo":"EI03ET06","texto":"Relatar fatos importantes sobre seu nascimento e desenvolvimento, a história dos seus familiares e da sua comunidade.","et":"EI"},{"codigo":"EI03ET07","texto":"Relacionar números às suas respectivas quantidades e identificar o antes, o depois e o entre em uma sequência.","et":"EI"},{"codigo":"EI03ET08","texto":"Expressar medidas (peso, altura etc.), construindo gráficos básicos.","et":"EI"}],"Traços, sons, cores e formas":[{"codigo":"EI01TS01","texto":"Explorar sons produzidos com o próprio corpo e com objetos do ambiente.","et":"EI"},{"codigo":"EI01TS02","texto":"Traçar marcas gráficas, em diferentes suportes, usando instrumentos riscantes e tintas.","et":"EI"},{"codigo":"EI01TS03","texto":"Explorar diferentes fontes sonoras e materiais para acompanhar brincadeiras cantadas, canções, músicas e melodias.","et":"EI"},{"codigo":"EI02TS01","texto":"Criar sons com materiais, objetos e instrumentos musicais, para acompanhar diversos ritmos de música.","et":"EI"},{"codigo":"EI02TS02","texto":"Utilizar materiais variados com possibilidades de manipulação (argila, massa de modelar), explorando cores, texturas, superfícies, planos, formas e volumes ao criar objetos tridimensionais.","et":"EI"},{"codigo":"EI02TS03","texto":"Utilizar diferentes fontes sonoras disponíveis no ambiente em brincadeiras cantadas, canções, músicas e melodias.","et":"EI"},{"codigo":"EI03TS01","texto":"Utilizar sons produzidos por materiais, objetos e instrumentos musicais durante brincadeiras de faz de conta, encenações, criações musicais, festas.","et":"EI"},{"codigo":"EI03TS02","texto":"Expressar-se livremente por meio de desenho, pintura, colagem, dobradura e escultura, criando produções bidimensionais e tridimensionais.","et":"EI"},{"codigo":"EI03TS03","texto":"Reconhecer as qualidades do som (intensidade, duração, altura e timbre), utilizando-as em suas produções sonoras e ao ouvir músicas e sons.","et":"EI"}],"Língua Portuguesa":[{"codigo":"EF01LP01","texto":"Reconhecer que textos são lidos e escritos da esquerda para a direita e de cima para baixo da página.","et":"EF","anos":[1]},{"codigo":"EF01LP02","texto":"Escrever, espontaneamente ou por ditado, palavras e frases de forma alfabética – usando letras/grafemas que representem fonemas.","et":"EF","anos":[1]},{"codigo":"EF01LP03","texto":"Observar escritas convencionais, comparando-as às suas produções escritas, percebendo semelhanças e diferenças.","et":"EF","anos":[1]},{"codigo":"EF01LP04","texto":"Distinguir as letras do alfabeto de outros sinais gráficos.","et":"EF","anos":[1]},{"codigo":"EF01LP05","texto":"Reconhecer o sistema de escrita alfabética como representação dos sons da fala.","et":"EF","anos":[1]},{"codigo":"EF01LP06","texto":"Segmentar oralmente palavras em sílabas.","et":"EF","anos":[1]},{"codigo":"EF01LP07","texto":"Identificar fonemas e sua representação por letras.","et":"EF","anos":[1]},{"codigo":"EF01LP08","texto":"Relacionar elementos sonoros (sílabas, fonemas, partes de palavras) com sua representação escrita.","et":"EF","anos":[1]},{"codigo":"EF01LP09","texto":"Comparar palavras, identificando semelhanças e diferenças entre sons de sílabas iniciais.","et":"EF","anos":[1]},{"codigo":"EF01LP10","texto":"Nomear as letras do alfabeto e recitá-lo na ordem das letras.","et":"EF","anos":[1]},{"codigo":"EF01LP11","texto":"Conhecer, diferenciar e relacionar letras em formato imprensa e cursiva, maiúsculas e minúsculas.","et":"EF","anos":[1]},{"codigo":"EF01LP12","texto":"Reconhecer a separação das palavras, na escrita, por espaços em branco.","et":"EF","anos":[1]},{"codigo":"EF01LP13","texto":"Comparar palavras, identificando semelhanças e diferenças entre sons de sílabas mediais e finais.","et":"EF","anos":[1]},{"codigo":"EF01LP14","texto":"Identificar outros sinais no texto além das letras, como pontos finais, de interrogação e exclamação e seus efeitos na entonação.","et":"EF","anos":[1]},{"codigo":"EF01LP15","texto":"Agrupar palavras pelo critério de aproximação de significado (sinonímia) e separar palavras pelo critério de oposição de significado (antonímia).","et":"EF","anos":[1]},{"codigo":"EF01LP16","texto":"Ler e compreender, em colaboração com os colegas e com a ajuda do professor, quadras, quadrinhas, parlendas, trava-línguas, dentre outros gêneros do campo da vida cotidiana, considerando a situação comunicativa e o tema/assunto do texto e relacionando sua forma de organização à sua finalidade.","et":"EF","anos":[1]},{"codigo":"EF01LP17","texto":"Planejar e produzir, em colaboração com os colegas e com a ajuda do professor, listas, agendas, calendários, avisos, convites, receitas, instruções de montagem e legendas para álbuns, fotos ou ilustrações (digitais ou impressos), dentre outros gêneros do campo da vida cotidiana, considerando a situação comunicativa e o tema/assunto/ finalidade do texto.","et":"EF","anos":[1]},{"codigo":"EF01LP18","texto":"Registrar, em colaboração com os colegas e com a ajuda do professor, cantigas, quadras, quadrinhas, parlendas, trava-línguas, dentre outros gêneros do campo da vida cotidiana, considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[1]},{"codigo":"EF01LP19","texto":"Recitar parlendas, quadras, quadrinhas, trava-línguas, com entonação adequada e observando as rimas.","et":"EF","anos":[1]},{"codigo":"EF01LP20","texto":"Identificar e reproduzir, em listas, agendas, calendários, regras, avisos, convites, receitas, instruções de montagem e legendas para álbuns, fotos ou ilustrações (digitais ou impressos), a formatação e diagramação específica de cada um desses gêneros.","et":"EF","anos":[1]},{"codigo":"EF01LP21","texto":"Escrever, em colaboração com os colegas e com a ajuda do professor, listas de regras e regulamentos que organizam a vida na comunidade escolar, dentre outros gêneros do campo da atuação cidadã, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[1]},{"codigo":"EF01LP22","texto":"Planejar e produzir, em colaboração com os colegas e com a ajuda do professor, diagramas, entrevistas, curiosidades, dentre outros gêneros do campo investigativo, digitais ou impressos, considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[1]},{"codigo":"EF01LP23","texto":"Planejar e produzir, em colaboração com os colegas e com a ajuda do professor, entrevistas, curiosidades, dentre outros gêneros do campo investigativo, que possam ser repassados oralmente por meio de ferramentas digitais, em áudio ou vídeo, considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[1]},{"codigo":"EF01LP24","texto":"Identificar e reproduzir, em enunciados de tarefas escolares, diagramas, entrevistas, curiosidades, digitais ou impressos, a formatação e diagramação específica de cada um desses gêneros, inclusive em suas versões orais.","et":"EF","anos":[1]},{"codigo":"EF01LP25","texto":"Produzir, tendo o professor como escriba, recontagens de histórias lidas pelo professor, histórias imaginadas ou baseadas em livros de imagens, observando a forma de composição de textos narrativos (personagens, enredo, tempo e espaço).","et":"EF","anos":[1]},{"codigo":"EF01LP26","texto":"Identificar elementos de uma narrativa lida ou escutada, incluindo personagens, enredo, tempo e espaço.","et":"EF","anos":[1]},{"codigo":"EF12LP01","texto":"Ler palavras novas com precisão na decodificação, no caso de palavras de uso frequente, ler globalmente, por memorização.","et":"EF","anos":[1,2]},{"codigo":"EF12LP02","texto":"Buscar, selecionar e ler, com a mediação do professor (leitura compartilhada), textos que circulam em meios impressos ou digitais, de acordo com as necessidades e interesses.","et":"EF","anos":[1,2]},{"codigo":"EF12LP03","texto":"Copiar textos breves, mantendo suas características e voltando para o texto sempre que tiver dúvidas sobre sua distribuição gráfica, espaçamento entre as palavras, escrita das palavras e pontuação.","et":"EF","anos":[1,2]},{"codigo":"EF12LP04","texto":"Ler e compreender, em colaboração com os colegas e com a ajuda do professor ou já com certa autonomia, listas, agendas, calendários, avisos, convites, receitas, instruções de montagem (digitais ou impressos), dentre outros gêneros do campo da vida cotidiana, considerando a situação comunicativa e o tema/assunto do texto e relacionando sua forma de organização à sua finalidade.","et":"EF","anos":[1,2]},{"codigo":"EF12LP05","texto":"Planejar e produzir, em colaboração com os colegas e com a ajuda do professor, (re)contagens de histórias, poemas e outros textos versificados (letras de canção, quadrinhas, cordel), poemas visuais, tiras e histórias em quadrinhos, dentre outros gêneros do campo artístico-literário, considerando a situação comunicativa e a finalidade do texto.","et":"EF","anos":[1,2]},{"codigo":"EF12LP06","texto":"Planejar e produzir, em colaboração com os colegas e com a ajuda do professor, recados, avisos, convites, receitas, instruções de montagem, dentre outros gêneros do campo da vida cotidiana, que possam ser repassados oralmente por meio de ferramentas digitais, em áudio ou vídeo, considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[1,2]},{"codigo":"EF12LP07","texto":"Identificar e (re)produzir, em cantiga, quadras, quadrinhas, parlendas, trava-línguas e canções, rimas, aliterações, assonâncias, o ritmo de fala relacionado ao ritmo e à melodia das músicas e seus efeitos de sentido.","et":"EF","anos":[1,2]},{"codigo":"EF12LP08","texto":"Ler e compreender, em colaboração com os colegas e com a ajuda do professor, fotolegendas em notícias, manchetes e lides em notícias, álbum de fotos digital noticioso e notícias curtas para público infantil, dentre outros gêneros do campo jornalístico, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[1,2]},{"codigo":"EF12LP09","texto":"Ler e compreender, em colaboração com os colegas e com a ajuda do professor, slogans, anúncios publicitários e textos de campanhas de conscientização destinados ao público infantil, dentre outros gêneros do campo publicitário, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[1,2]},{"codigo":"EF12LP10","texto":"Ler e compreender, em colaboração com os colegas e com a ajuda do professor, cartazes, avisos, folhetos, regras e regulamentos que organizam a vida na comunidade escolar, dentre outros gêneros do campo da atuação cidadã, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[1,2]},{"codigo":"EF12LP11","texto":"Escrever, em colaboração com os colegas e com a ajuda do professor, fotolegendas em notícias, manchetes e lides em notícias, álbum de fotos digital noticioso e notícias curtas para público infantil, digitais ou impressos, dentre outros gêneros do campo jornalístico, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[1,2]},{"codigo":"EF12LP12","texto":"Escrever, em colaboração com os colegas e com a ajuda do professor, slogans, anúncios publicitários e textos de campanhas de conscientização destinados ao público infantil, dentre outros gêneros do campo publicitário, considerando a situação comunicativa e o tema/ assunto/finalidade do texto.","et":"EF","anos":[1,2]},{"codigo":"EF12LP13","texto":"Planejar, em colaboração com os colegas e com a ajuda do professor, slogans e peça de campanha de conscientização destinada ao público infantil que possam ser repassados oralmente por meio de ferramentas digitais, em áudio ou vídeo, considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[1,2]},{"codigo":"EF12LP14","texto":"Identificar e reproduzir, em fotolegendas de notícias, álbum de fotos digital noticioso, cartas de leitor (revista infantil), digitais ou impressos, a formatação e diagramação específica de cada um desses gêneros, inclusive em suas versões orais.","et":"EF","anos":[1,2]},{"codigo":"EF12LP15","texto":"Identificar a forma de composição de slogans publicitários.","et":"EF","anos":[1,2]},{"codigo":"EF12LP16","texto":"Identificar e reproduzir, em anúncios publicitários e textos de campanhas de conscientização destinados ao público infantil (orais e escritos, digitais ou impressos), a formatação e diagramação específica de cada um desses gêneros, inclusive o uso de imagens.","et":"EF","anos":[1,2]},{"codigo":"EF12LP17","texto":"Ler e compreender, em colaboração com os colegas e com a ajuda do professor, enunciados de tarefas escolares, diagramas, curiosidades, pequenos relatos de experimentos, entrevistas, verbetes de enciclopédia infantil, entre outros gêneros do campo investigativo, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[1,2]},{"codigo":"EF12LP18","texto":"Apreciar poemas e outros textos versificados, observando rimas, sonoridades, jogos de palavras, reconhecendo seu pertencimento ao mundo imaginário e sua dimensão de encantamento, jogo e fruição.","et":"EF","anos":[1,2]},{"codigo":"EF12LP19","texto":"Reconhecer, em textos versificados, rimas, sonoridades, jogos de palavras, palavras, expressões, comparações, relacionando-as com sensações e associações.","et":"EF","anos":[1,2]},{"codigo":"EF15LP01","texto":"Identificar a função social de textos que circulam em campos da vida social dos quais participa cotidianamente (a casa, a rua, a comunidade, a escola) e nas mídias impressa, de massa e digital, reconhecendo para que foram produzidos, onde circulam, quem os produziu e a quem se destinam.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP02","texto":"Estabelecer expectativas em relação ao texto que vai ler (pressuposições antecipadoras dos sentidos, da forma e da função social do texto), apoiando-se em seus conhecimentos prévios sobre as condições de produção e recepção desse texto, o gênero, o suporte e o universo temático, bem como sobre saliências textuais, recursos gráficos, imagens, dados da própria obra (índice, prefácio etc.), confirmando antecipações e inferências realizadas antes e durante a leitura de textos, checando a adequação das hipóteses realizadas.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP03","texto":"Localizar informações explícitas em textos.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP04","texto":"Identificar o efeito de sentido produzido pelo uso de recursos expressivos gráfico-visuais em textos multissemióticos.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP05","texto":"Planejar, com a ajuda do professor, o texto que será produzido, considerando a situação comunicativa, os interlocutores (quem escreve/para quem escreve); a finalidade ou o propósito (escrever para quê); a circulação (onde o texto vai circular); o suporte (qual é o portador do texto); a linguagem, organização e forma do texto e seu tema, pesquisando em meios impressos ou digitais, sempre que for preciso, informações necessárias à produção do texto, organizando em tópicos os dados e as fontes pesquisadas.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP06","texto":"Reler e revisar o texto produzido com a ajuda do professor e a colaboração dos colegas, para corrigi-lo e aprimorá-lo, fazendo cortes, acréscimos, reformulações, correções de ortografia e pontuação.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP07","texto":"Editar a versão final do texto, em colaboração com os colegas e com a ajuda do professor, ilustrando, quando for o caso, em suporte adequado, manual ou digital.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP08","texto":"Utilizar software, inclusive programas de edição de texto, para editar e publicar os textos produzidos, explorando os recursos multissemióticos disponíveis.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP09","texto":"Expressar-se em situações de intercâmbio oral com clareza, preocupando-se em ser compreendido pelo interlocutor e usando a palavra com tom de voz audível, boa articulação e ritmo adequado.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP10","texto":"Escutar, com atenção, falas de professores e colegas, formulando perguntas pertinentes ao tema e solicitando esclarecimentos sempre que necessário.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP11","texto":"Reconhecer características da conversação espontânea presencial, respeitando os turnos de fala, selecionando e utilizando, durante a conversação, formas de tratamento adequadas, de acordo com a situação e a posição do interlocutor.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP12","texto":"Atribuir significado a aspectos não linguísticos (paralinguísticos) observados na fala, como direção do olhar, riso, gestos, movimentos da cabeça (de concordância ou discordância), expressão corporal, tom de voz.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP13","texto":"Identificar finalidades da interação oral em diferentes contextos comunicativos (solicitar informações, apresentar opiniões, informar, relatar experiências etc.).","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP14","texto":"Construir o sentido de histórias em quadrinhos e tirinhas, relacionando imagens e palavras e interpretando recursos gráficos (tipos de balões, de letras, onomatopeias).","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP15","texto":"Reconhecer que os textos literários fazem parte do mundo do imaginário e apresentam uma dimensão lúdica, de encantamento, valorizando-os, em sua diversidade cultural, como patrimônio artístico da humanidade.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP16","texto":"Ler e compreender, em colaboração com os colegas e com a ajuda do professor e, mais tarde, de maneira autônoma, textos narrativos de maior porte como contos (populares, de fadas, acumulativos, de assombração etc.) e crônicas.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP17","texto":"Apreciar poemas visuais e concretos, observando efeitos de sentido criados pelo formato do texto na página, distribuição e diagramação das letras, pelas ilustrações e por outros efeitos visuais.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP18","texto":"Relacionar texto com ilustrações e outros recursos gráficos.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15LP19","texto":"Recontar oralmente, com e sem apoio de imagem, textos literários lidos pelo professor.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF02LP01","texto":"Utilizar, ao produzir o texto, grafia correta de palavras conhecidas ou com estruturas silábicas já dominadas, letras maiúsculas em início de frases e em substantivos próprios, segmentação entre as palavras, ponto final, ponto de interrogação e ponto de exclamação.","et":"EF","anos":[2]},{"codigo":"EF02LP02","texto":"Segmentar palavras em sílabas e remover e substituir sílabas iniciais, mediais ou finais para criar novas palavras.","et":"EF","anos":[2]},{"codigo":"EF02LP03","texto":"Ler e escrever palavras com correspondências regulares diretas entre letras e fonemas (f, v, t, d, p, b) e correspondências regulares contextuais (c e q; e e o, em posição átona em final de palavra).","et":"EF","anos":[2]},{"codigo":"EF02LP04","texto":"Ler e escrever corretamente palavras com sílabas CV, V, CVC, CCV, identificando que existem vogais em todas as sílabas.","et":"EF","anos":[2]},{"codigo":"EF02LP05","texto":"Ler e escrever corretamente palavras com marcas de nasalidade (til, m, n).","et":"EF","anos":[2]},{"codigo":"EF02LP06","texto":"Perceber o princípio acrofônico que opera nos nomes das letras do alfabeto.","et":"EF","anos":[2]},{"codigo":"EF02LP07","texto":"Escrever palavras, frases, textos curtos nas formas imprensa e cursiva.","et":"EF","anos":[2]},{"codigo":"EF02LP08","texto":"Segmentar corretamente as palavras ao escrever frases e textos.","et":"EF","anos":[2]},{"codigo":"EF02LP09","texto":"Usar adequadamente ponto final, ponto de interrogação e ponto de exclamação.","et":"EF","anos":[2]},{"codigo":"EF02LP10","texto":"Identificar sinônimos de palavras de texto lido, determinando a diferença de sentido entre eles, e formar antônimos de palavras encontradas em texto lido pelo acréscimo do prefixo de negação in-/im-.","et":"EF","anos":[2]},{"codigo":"EF02LP11","texto":"Formar o aumentativo e o diminutivo de palavras com os sufixos -ão e -inho/-zinho.","et":"EF","anos":[2]},{"codigo":"EF02LP12","texto":"Ler e compreender com certa autonomia cantigas, letras de canção, dentre outros gêneros do campo da vida cotidiana, considerando a situação comunicativa e o tema/assunto do texto e relacionando sua forma de organização à sua finalidade.","et":"EF","anos":[2]},{"codigo":"EF02LP13","texto":"Planejar e produzir bilhetes e cartas, em meio impresso e/ou digital, dentre outros gêneros do campo da vida cotidiana, considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[2]},{"codigo":"EF02LP14","texto":"Planejar e produzir pequenos relatos de observação de processos, de fatos, de experiências pessoais, mantendo as características do gênero, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[2]},{"codigo":"EF02LP15","texto":"Cantar cantigas e canções, obedecendo ao ritmo e à melodia.","et":"EF","anos":[2]},{"codigo":"EF02LP16","texto":"Identificar e reproduzir, em bilhetes, recados, avisos, cartas, e-mails, receitas (modo de fazer), relatos (digitais ou impressos), a formatação e diagramação específica de cada um desses gêneros.","et":"EF","anos":[2]},{"codigo":"EF02LP17","texto":"Identificar e reproduzir, em relatos de experiências pessoais, a sequência dos fatos, utilizando expressões que marquem a passagem do tempo (“antes”, “depois”, “ontem”, “hoje”, “amanhã”, “outro dia”, “antigamente”, “há muito tempo” etc.), e o nível de informatividade necessário.","et":"EF","anos":[2]},{"codigo":"EF02LP18","texto":"Planejar e produzir cartazes e folhetos para divulgar eventos da escola ou da comunidade, utilizando linguagem persuasiva e elementos textuais e visuais (tamanho da letra, leiaute, imagens) adequados ao gênero, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[2]},{"codigo":"EF02LP19","texto":"Planejar e produzir, em colaboração com os colegas e com a ajuda do professor, notícias curtas para público infantil, para compor jornal falado que possa ser repassado oralmente ou em meio digital, em áudio ou vídeo, dentre outros gêneros do campo jornalístico, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[2]},{"codigo":"EF02LP20","texto":"Reconhecer a função de textos utilizados para apresentar informações coletadas em atividades de pesquisa (enquetes, pequenas entrevistas, registros de experimentações).","et":"EF","anos":[2]},{"codigo":"EF02LP21","texto":"Explorar, com a mediação do professor, textos informativos de diferentes ambientes digitais de pesquisa, conhecendo suas possibilidades.","et":"EF","anos":[2]},{"codigo":"EF02LP22","texto":"Planejar e produzir, em colaboração com os colegas e com a ajuda do professor, pequenos relatos de experimentos, entrevistas, verbetes de enciclopédia infantil, dentre outros gêneros do campo investigativo, digitais ou impressos, considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[2]},{"codigo":"EF02LP23","texto":"Planejar e produzir, com certa autonomia, pequenos registros de observação de resultados de pesquisa, coerentes com um tema investigado.","et":"EF","anos":[2]},{"codigo":"EF02LP24","texto":"Planejar e produzir, em colaboração com os colegas e com a ajuda do professor, relatos de experimentos, registros de observação, entrevistas, dentre outros gêneros do campo investigativo, que possam ser repassados oralmente por meio de ferramentas digitais, em áudio ou vídeo, considerando a situação comunicativa e o tema/assunto/ finalidade do texto.","et":"EF","anos":[2]},{"codigo":"EF02LP25","texto":"Identificar e reproduzir, em relatos de experimentos, entrevistas, verbetes de enciclopédia infantil, digitais ou impressos, a formatação e diagramação específica de cada um desses gêneros, inclusive em suas versões orais.","et":"EF","anos":[2]},{"codigo":"EF02LP26","texto":"Ler e compreender, com certa autonomia, textos literários, de gêneros variados, desenvolvendo o gosto pela leitura.","et":"EF","anos":[2]},{"codigo":"EF02LP27","texto":"Reescrever textos narrativos literários lidos pelo professor.","et":"EF","anos":[2]},{"codigo":"EF02LP28","texto":"Reconhecer o conflito gerador de uma narrativa ficcional e sua resolução, além de palavras, expressões e frases que caracterizam personagens e ambientes.","et":"EF","anos":[2]},{"codigo":"EF02LP29","texto":"Observar, em poemas visuais, o formato do texto na página, as ilustrações e outros efeitos visuais.","et":"EF","anos":[2]},{"codigo":"EF03LP01","texto":"Ler e escrever palavras com correspondências regulares contextuais entre grafemas e fonemas – c/qu; g/gu; r/rr; s/ss; o (e não u) e e (e não i) em sílaba átona em final de palavra – e com marcas de nasalidade (til, m, n).","et":"EF","anos":[3]},{"codigo":"EF03LP02","texto":"Ler e escrever corretamente palavras com sílabas CV, V, CVC, CCV, VC, VV, CVV, identificando que existem vogais em todas as sílabas.","et":"EF","anos":[3]},{"codigo":"EF03LP03","texto":"Ler e escrever corretamente palavras com os dígrafos lh, nh, ch.","et":"EF","anos":[3]},{"codigo":"EF03LP04","texto":"Usar acento gráfico (agudo ou circunflexo) em monossílabos tônicos terminados em a, e, o e em palavras oxítonas terminadas em a, e, o, seguidas ou não de s.","et":"EF","anos":[3]},{"codigo":"EF03LP05","texto":"Identificar o número de sílabas de palavras, classificando-as em monossílabas, dissílabas, trissílabas e polissílabas.","et":"EF","anos":[3]},{"codigo":"EF03LP06","texto":"Identificar a sílaba tônica em palavras, classificando-as em oxítonas, paroxítonas e proparoxítonas.","et":"EF","anos":[3]},{"codigo":"EF03LP07","texto":"Identificar a função na leitura e usar na escrita ponto final, ponto de interrogação, ponto de exclamação e, em diálogos (discurso direto), dois-pontos e travessão.","et":"EF","anos":[3]},{"codigo":"EF03LP08","texto":"Identificar e diferenciar, em textos, substantivos e verbos e suas funções na oração: agente, ação, objeto da ação.","et":"EF","anos":[3]},{"codigo":"EF03LP09","texto":"Identificar, em textos, adjetivos e sua função de atribuição de propriedades aos substantivos.","et":"EF","anos":[3]},{"codigo":"EF03LP10","texto":"Reconhecer prefixos e sufixos produtivos na formação de palavras derivadas de substantivos, de adjetivos e de verbos, utilizando-os para compreender palavras e para formar novas palavras.","et":"EF","anos":[3]},{"codigo":"EF03LP11","texto":"Ler e compreender, com autonomia, textos injuntivos instrucionais (receitas, instruções de montagem etc.), com a estrutura própria desses textos (verbos imperativos, indicação de passos a ser seguidos) e mesclando palavras, imagens e recursos gráfico-visuais, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[3]},{"codigo":"EF03LP12","texto":"Ler e compreender, com autonomia, cartas pessoais e diários, com expressão de sentimentos e opiniões, dentre outros gêneros do campo da vida cotidiana, de acordo com as convenções do gênero carta e considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[3]},{"codigo":"EF03LP13","texto":"Planejar e produzir cartas pessoais e diários, com expressão de sentimentos e opiniões, dentre outros gêneros do campo da vida cotidiana, de acordo com as convenções dos gêneros carta e diário e considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[3]},{"codigo":"EF03LP14","texto":"Planejar e produzir textos injuntivos instrucionais, com a estrutura própria desses textos (verbos imperativos, indicação de passos a ser seguidos) e mesclando palavras, imagens e recursos gráfico-visuais, considerando a situação comunicativa e o tema/ assunto do texto.","et":"EF","anos":[3]},{"codigo":"EF03LP15","texto":"Assistir, em vídeo digital, a programa de culinária infantil e, a partir dele, planejar e produzir receitas em áudio ou vídeo.","et":"EF","anos":[3]},{"codigo":"EF03LP16","texto":"Identificar e reproduzir, em textos injuntivos instrucionais (receitas, instruções de montagem, digitais ou impressos), a formatação própria desses textos (verbos imperativos, indicação de passos a ser seguidos) e a diagramação específica dos textos desses gêneros (lista de ingredientes ou materiais e instruções de execução – \"modo de fazer\").","et":"EF","anos":[3]},{"codigo":"EF03LP17","texto":"Identificar e reproduzir, em gêneros epistolares e diários, a formatação própria desses textos (relatos de acontecimentos, expressão de vivências, emoções, opiniões ou críticas) e a diagramação específica dos textos desses gêneros (data, saudação, corpo do texto, despedida, assinatura).","et":"EF","anos":[3]},{"codigo":"EF03LP18","texto":"Ler e compreender, com autonomia, cartas dirigidas a veículos da mídia impressa ou digital (cartas de leitor e de reclamação a jornais, revistas) e notícias, dentre outros gêneros do campo jornalístico, de acordo com as convenções do gênero carta e considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[3]},{"codigo":"EF03LP19","texto":"Identificar e discutir o propósito do uso de recursos de persuasão (cores, imagens, escolha de palavras, jogo de palavras, tamanho de letras) em textos publicitários e de propaganda, como elementos de convencimento.","et":"EF","anos":[3]},{"codigo":"EF03LP20","texto":"Produzir cartas dirigidas a veículos da mídia impressa ou digital (cartas do leitor ou de reclamação a jornais ou revistas), dentre outros gêneros do campo político-cidadão, com opiniões e críticas, de acordo com as convenções do gênero carta e considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[3]},{"codigo":"EF03LP21","texto":"Produzir anúncios publicitários, textos de campanhas de conscientização destinados ao público infantil, observando os recursos de persuasão utilizados nos textos publicitários e de propaganda (cores, imagens, slogan, escolha de palavras, jogo de palavras, tamanho e tipo de letras, diagramação).","et":"EF","anos":[3]},{"codigo":"EF03LP22","texto":"Planejar e produzir, em colaboração com os colegas, telejornal para público infantil com algumas notícias e textos de campanhas que possam ser repassados oralmente ou em meio digital, em áudio ou vídeo, considerando a situação comunicativa, a organização específica da fala nesses gêneros e o tema/assunto/ finalidade dos textos.","et":"EF","anos":[3]},{"codigo":"EF03LP23","texto":"Analisar o uso de adjetivos em cartas dirigidas a veículos da mídia impressa ou digital (cartas do leitor ou de reclamação a jornais ou revistas), digitais ou impressas.","et":"EF","anos":[3]},{"codigo":"EF03LP24","texto":"Ler/ouvir e compreender, com autonomia, relatos de observações e de pesquisas em fontes de informações, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[3]},{"codigo":"EF03LP25","texto":"Planejar e produzir textos para apresentar resultados de observações e de pesquisas em fontes de informações, incluindo, quando pertinente, imagens, diagramas e gráficos ou tabelas simples, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[3]},{"codigo":"EF03LP26","texto":"Identificar e reproduzir, em relatórios de observação e pesquisa, a formatação e diagramação específica desses gêneros (passos ou listas de itens, tabelas, ilustrações, gráficos, resumo dos resultados), inclusive em suas versões orais.","et":"EF","anos":[3]},{"codigo":"EF03LP27","texto":"Recitar cordel e cantar repentes e emboladas, observando as rimas e obedecendo ao ritmo e à melodia.","et":"EF","anos":[3]},{"codigo":"EF35LP01","texto":"Ler e compreender, silenciosamente e, em seguida, em voz alta, com autonomia e fluência, textos curtos com nível de textualidade adequado.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP02","texto":"Selecionar livros da biblioteca e/ou do cantinho de leitura da sala de aula e/ou disponíveis em meios digitais para leitura individual, justificando a escolha e compartilhando com os colegas sua opinião, após a leitura.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP03","texto":"Identificar a ideia central do texto, demonstrando compreensão global.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP04","texto":"Inferir informações implícitas nos textos lidos.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP05","texto":"Inferir o sentido de palavras ou expressões desconhecidas em textos, com base no contexto da frase ou do texto.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP06","texto":"Recuperar relações entre partes de um texto, identificando substituições lexicais (de substantivos por sinônimos) ou pronominais (uso de pronomes anafóricos – pessoais, possessivos, demonstrativos) que contribuem para a continuidade do texto.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP07","texto":"Utilizar, ao produzir um texto, conhecimentos linguísticos e gramaticais, tais como ortografia, regras básicas de concordância nominal e verbal, pontuação (ponto final, ponto de exclamação, ponto de interrogação, vírgulas em enumerações) e pontuação do discurso direto, quando for o caso.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP08","texto":"Utilizar, ao produzir um texto, recursos de referenciação (por substituição lexical ou por pronomes pessoais, possessivos e demonstrativos), vocabulário apropriado ao gênero, recursos de coesão pronominal (pronomes anafóricos) e articuladores de relações de sentido (tempo, causa, oposição, conclusão, comparação), com nível suficiente de informatividade.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP09","texto":"Organizar o texto em unidades de sentido, dividindo-o em parágrafos segundo as normas gráficas e de acordo com as características do gênero textual.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP10","texto":"Identificar gêneros do discurso oral, utilizados em diferentes situações e contextos comunicativos, e suas características linguístico-expressivas e composicionais (conversação espontânea, conversação telefônica, entrevistas pessoais, entrevistas no rádio ou na TV, debate, noticiário de rádio e TV, narração de jogos esportivos no rádio e TV, aula, debate etc.).","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP11","texto":"Ouvir gravações, canções, textos falados em diferentes variedades linguísticas, identificando características regionais, urbanas e rurais da fala e respeitando as diversas variedades linguísticas como características do uso da língua por diferentes grupos regionais ou diferentes culturas locais, rejeitando preconceitos linguísticos.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP12","texto":"Recorrer ao dicionário para esclarecer dúvida sobre a escrita de palavras, especialmente no caso de palavras com relações irregulares fonema-grafema.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP13","texto":"Memorizar a grafia de palavras de uso frequente nas quais as relações fonema-grafema são irregulares e com h inicial que não representa fonema.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP14","texto":"Identificar em textos e usar na produção textual pronomes pessoais, possessivos e demonstrativos, como recurso coesivo anafórico.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP15","texto":"Opinar e defender ponto de vista sobre tema polêmico relacionado a situações vivenciadas na escola e/ou na comunidade, utilizando registro formal e estrutura adequada à argumentação, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP16","texto":"Identificar e reproduzir, em notícias, manchetes, lides e corpo de notícias simples para público infantil e cartas de reclamação (revista infantil), digitais ou impressos, a formatação e diagramação específica de cada um desses gêneros, inclusive em suas versões orais.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP17","texto":"Buscar e selecionar, com o apoio do professor, informações de interesse sobre fenômenos sociais e naturais, em textos que circulam em meios impressos ou digitais.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP18","texto":"Escutar, com atenção, apresentações de trabalhos realizadas por colegas, formulando perguntas pertinentes ao tema e solicitando esclarecimentos sempre que necessário.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP19","texto":"Recuperar as ideias principais em situações formais de escuta de exposições, apresentações e palestras.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP20","texto":"Expor trabalhos ou pesquisas escolares, em sala de aula, com apoio de recursos multissemióticos (imagens, diagrama, tabelas etc.), orientando-se por roteiro escrito, planejando o tempo de fala e adequando a linguagem à situação comunicativa.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP21","texto":"Ler e compreender, de forma autônoma, textos literários de diferentes gêneros e extensões, inclusive aqueles sem ilustrações, estabelecendo preferências por gêneros, temas, autores.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP22","texto":"Perceber diálogos em textos narrativos, observando o efeito de sentido de verbos de enunciação e, se for o caso, o uso de variedades linguísticas no discurso direto.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP23","texto":"Apreciar poemas e outros textos versificados, observando rimas, aliterações e diferentes modos de divisão dos versos, estrofes e refrões e seu efeito de sentido.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP24","texto":"Identificar funções do texto dramático (escrito para ser encenado) e sua organização por meio de diálogos entre personagens e marcadores das falas das personagens e de cena.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP25","texto":"Criar narrativas ficcionais, com certa autonomia, utilizando detalhes descritivos, sequências de eventos e imagens apropriadas para sustentar o sentido do texto, e marcadores de tempo, espaço e de fala de personagens.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP26","texto":"Ler e compreender, com certa autonomia, narrativas ficcionais que apresentem cenários e personagens, observando os elementos da estrutura narrativa: enredo, tempo, espaço, personagens, narrador e a construção do discurso indireto e discurso direto.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP27","texto":"Ler e compreender, com certa autonomia, textos em versos, explorando rimas, sons e jogos de palavras, imagens poéticas (sentidos figurados) e recursos visuais e sonoros.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP28","texto":"Declamar poemas, com entonação, postura e interpretação adequadas.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP29","texto":"Identificar, em narrativas, cenário, personagem central, conflito gerador, resolução e o ponto de vista com base no qual histórias são narradas, diferenciando narrativas em primeira e terceira pessoas.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP30","texto":"Diferenciar discurso indireto e discurso direto, determinando o efeito de sentido de verbos de enunciação e explicando o uso de variedades linguísticas no discurso direto, quando for o caso.","et":"EF","anos":[3,4,5]},{"codigo":"EF35LP31","texto":"Identificar, em textos versificados, efeitos de sentido decorrentes do uso de recursos rítmicos e sonoros e de metáforas.","et":"EF","anos":[3,4,5]},{"codigo":"EF04LP01","texto":"Grafar palavras utilizando regras de correspondência fonema-grafema regulares diretas e contextuais.","et":"EF","anos":[4]},{"codigo":"EF04LP02","texto":"Ler e escrever, corretamente, palavras com sílabas VV e CVV em casos nos quais a combinação VV (ditongo) é reduzida na língua oral (ai, ei, ou).","et":"EF","anos":[4]},{"codigo":"EF04LP03","texto":"Localizar palavras no dicionário para esclarecer significados, reconhecendo o significado mais plausível para o contexto que deu origem à consulta.","et":"EF","anos":[4]},{"codigo":"EF04LP04","texto":"Usar acento gráfico (agudo ou circunflexo) em paroxítonas terminadas em -i(s), -l, -r, -ão(s).","et":"EF","anos":[4]},{"codigo":"EF04LP05","texto":"Identificar a função na leitura e usar, adequadamente, na escrita ponto final, de interrogação, de exclamação, dois-pontos e travessão em diálogos (discurso direto), vírgula em enumerações e em separação de vocativo e de aposto.","et":"EF","anos":[4]},{"codigo":"EF04LP06","texto":"Identificar em textos e usar na produção textual a concordância entre substantivo ou pronome pessoal e verbo (concordância verbal).","et":"EF","anos":[4]},{"codigo":"EF04LP07","texto":"Identificar em textos e usar na produção textual a concordância entre artigo, substantivo e adjetivo (concordância no grupo nominal).","et":"EF","anos":[4]},{"codigo":"EF04LP08","texto":"Reconhecer e grafar, corretamente, palavras derivadas com os sufixos -agem, -oso, -eza, -izar/-isar (regulares morfológicas).","et":"EF","anos":[4]},{"codigo":"EF04LP09","texto":"Ler e compreender, com autonomia, boletos, faturas e carnês, dentre outros gêneros do campo da vida cotidiana, de acordo com as convenções do gênero (campos, itens elencados, medidas de consumo, código de barras) e considerando a situação comunicativa e a finalidade do texto.","et":"EF","anos":[4]},{"codigo":"EF04LP10","texto":"Ler e compreender, com autonomia, cartas pessoais de reclamação, dentre outros gêneros do campo da vida cotidiana, de acordo com as convenções do gênero carta e considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[4]},{"codigo":"EF04LP11","texto":"Planejar e produzir, com autonomia, cartas pessoais de reclamação, dentre outros gêneros do campo da vida cotidiana, de acordo com as convenções do gênero carta e com a estrutura própria desses textos (problema, opinião, argumentos), considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[4]},{"codigo":"EF04LP12","texto":"Assistir, em vídeo digital, a programa infantil com instruções de montagem, de jogos e brincadeiras e, a partir dele, planejar e produzir tutoriais em áudio ou vídeo.","et":"EF","anos":[4]},{"codigo":"EF04LP13","texto":"Identificar e reproduzir, em textos injuntivos instrucionais (instruções de jogos digitais ou impressos), a formatação própria desses textos (verbos imperativos, indicação de passos a ser seguidos) e formato específico dos textos orais ou escritos desses gêneros (lista/ apresentação de materiais e instruções/passos de jogo).","et":"EF","anos":[4]},{"codigo":"EF04LP14","texto":"Identificar, em notícias, fatos, participantes, local e momento/tempo da ocorrência do fato noticiado.","et":"EF","anos":[4]},{"codigo":"EF04LP15","texto":"Distinguir fatos de opiniões/sugestões em textos (informativos, jornalísticos, publicitários etc.).","et":"EF","anos":[4]},{"codigo":"EF04LP16","texto":"Produzir notícias sobre fatos ocorridos no universo escolar, digitais ou impressas, para o jornal da escola, noticiando os fatos e seus atores e comentando decorrências, de acordo com as convenções do gênero notícia e considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[4]},{"codigo":"EF04LP17","texto":"Produzir jornais radiofônicos ou televisivos e entrevistas veiculadas em rádio, TV e na internet, orientando-se por roteiro ou texto e demonstrando conhecimento dos gêneros jornal falado/televisivo e entrevista.","et":"EF","anos":[4]},{"codigo":"EF04LP18","texto":"Analisar o padrão entonacional e a expressão facial e corporal de âncoras de jornais radiofônicos ou televisivos e de entrevistadores/entrevistados.","et":"EF","anos":[4]},{"codigo":"EF04LP19","texto":"Ler e compreender textos expositivos de divulgação científica para crianças, considerando a situação comunicativa e o tema/ assunto do texto.","et":"EF","anos":[4]},{"codigo":"EF04LP20","texto":"Reconhecer a função de gráficos, diagramas e tabelas em textos, como forma de apresentação de dados e informações.","et":"EF","anos":[4]},{"codigo":"EF04LP21","texto":"Planejar e produzir textos sobre temas de interesse, com base em resultados de observações e pesquisas em fontes de informações impressas ou eletrônicas, incluindo, quando pertinente, imagens e gráficos ou tabelas simples, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[4]},{"codigo":"EF04LP22","texto":"Planejar e produzir, com certa autonomia, verbetes de enciclopédia infantil, digitais ou impressos, considerando a situação comunicativa e o tema/ assunto/finalidade do texto.","et":"EF","anos":[4]},{"codigo":"EF04LP23","texto":"Identificar e reproduzir, em verbetes de enciclopédia infantil, digitais ou impressos, a formatação e diagramação específica desse gênero (título do verbete, definição, detalhamento, curiosidades), considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[4]},{"codigo":"EF04LP24","texto":"Identificar e reproduzir, em seu formato, tabelas, diagramas e gráficos em relatórios de observação e pesquisa, como forma de apresentação de dados e informações.","et":"EF","anos":[4]},{"codigo":"EF04LP25","texto":"Representar cenas de textos dramáticos, reproduzindo as falas das personagens, de acordo com as rubricas de interpretação e movimento indicadas pelo autor.","et":"EF","anos":[4]},{"codigo":"EF04LP26","texto":"Observar, em poemas concretos, o formato, a distribuição e a diagramação das letras do texto na página.","et":"EF","anos":[4]},{"codigo":"EF04LP27","texto":"Identificar, em textos dramáticos, marcadores das falas das personagens e de cena.","et":"EF","anos":[4]},{"codigo":"EF05LP01","texto":"Grafar palavras utilizando regras de correspondência fonema-grafema regulares, contextuais e morfológicas e palavras de uso frequente com correspondências irregulares.","et":"EF","anos":[5]},{"codigo":"EF05LP02","texto":"Identificar o caráter polissêmico das palavras (uma mesma palavra com diferentes significados, de acordo com o contexto de uso), comparando o significado de determinados termos utilizados nas áreas científicas com esses mesmos termos utilizados na linguagem usual.","et":"EF","anos":[5]},{"codigo":"EF05LP03","texto":"Acentuar corretamente palavras oxítonas, paroxítonas e proparoxítonas.","et":"EF","anos":[5]},{"codigo":"EF05LP04","texto":"Diferenciar, na leitura de textos, vírgula, ponto e vírgula, dois-pontos e reconhecer, na leitura de textos, o efeito de sentido que decorre do uso de reticências, aspas, parênteses.","et":"EF","anos":[5]},{"codigo":"EF05LP05","texto":"Identificar a expressão de presente, passado e futuro em tempos verbais do modo indicativo.","et":"EF","anos":[5]},{"codigo":"EF05LP06","texto":"Flexionar, adequadamente, na escrita e na oralidade, os verbos em concordância com pronomes pessoais/nomes sujeitos da oração.","et":"EF","anos":[5]},{"codigo":"EF05LP07","texto":"Identificar, em textos, o uso de conjunções e a relação que estabelecem entre partes do texto: adição, oposição, tempo, causa, condição, finalidade.","et":"EF","anos":[5]},{"codigo":"EF05LP08","texto":"Diferenciar palavras primitivas, derivadas e compostas, e derivadas por adição de prefixo e de sufixo.","et":"EF","anos":[5]},{"codigo":"EF05LP09","texto":"Ler e compreender, com autonomia, textos instrucional de regras de jogo, dentre outros gêneros do campo da vida cotidiana, de acordo com as convenções do gênero e considerando a situação comunicativa e a finalidade do texto.","et":"EF","anos":[5]},{"codigo":"EF05LP10","texto":"Ler e compreender, com autonomia, anedotas, piadas e cartuns, dentre outros gêneros do campo da vida cotidiana, de acordo com as convenções do gênero e considerando a situação comunicativa e a finalidade do texto.","et":"EF","anos":[5]},{"codigo":"EF05LP11","texto":"Registrar, com autonomia, anedotas, piadas e cartuns, dentre outros gêneros do campo da vida cotidiana, de acordo com as convenções do gênero e considerando a situação comunicativa e a finalidade do texto.","et":"EF","anos":[5]},{"codigo":"EF05LP12","texto":"Planejar e produzir, com autonomia, textos instrucionais de regras de jogo, dentre outros gêneros do campo da vida cotidiana, de acordo com as convenções do gênero e considerando a situação comunicativa e a finalidade do texto.","et":"EF","anos":[5]},{"codigo":"EF05LP13","texto":"Assistir, em vídeo digital, a postagem de vlog infantil de críticas de brinquedos e livros de literatura infantil e, a partir dele, planejar e produzir resenhas digitais em áudio ou vídeo.","et":"EF","anos":[5]},{"codigo":"EF05LP14","texto":"Identificar e reproduzir, em textos de resenha crítica de brinquedos ou livros de literatura infantil, a formatação própria desses textos (apresentação e avaliação do produto).","et":"EF","anos":[5]},{"codigo":"EF05LP15","texto":"Ler/assistir e compreender, com autonomia, notícias, reportagens, vídeos em vlogs argumentativos, dentre outros gêneros do campo político-cidadão, de acordo com as convenções dos gêneros e considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[5]},{"codigo":"EF05LP16","texto":"Comparar informações sobre um mesmo fato veiculadas em diferentes mídias e concluir sobre qual é mais confiável e por quê.","et":"EF","anos":[5]},{"codigo":"EF05LP17","texto":"Produzir roteiro para edição de uma reportagem digital sobre temas de interesse da turma, a partir de buscas de informações, imagens, áudios e vídeos na internet, de acordo com as convenções do gênero e considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[5]},{"codigo":"EF05LP18","texto":"Roteirizar, produzir e editar vídeo para vlogs argumentativos sobre produtos de mídia para público infantil (filmes, desenhos animados, HQs, games etc.), com base em conhecimentos sobre os mesmos, de acordo com as convenções do gênero e considerando a situação comunicativa e o tema/ assunto/finalidade do texto.","et":"EF","anos":[5]},{"codigo":"EF05LP19","texto":"Argumentar oralmente sobre acontecimentos de interesse social, com base em conhecimentos sobre fatos divulgados em TV, rádio, mídia impressa e digital, respeitando pontos de vista diferentes.","et":"EF","anos":[5]},{"codigo":"EF05LP20","texto":"Analisar a validade e força de argumentos em argumentações sobre produtos de mídia para público infantil (filmes, desenhos animados, HQs, games etc.), com base em conhecimentos sobre os mesmos.","et":"EF","anos":[5]},{"codigo":"EF05LP21","texto":"Analisar o padrão entonacional, a expressão facial e corporal e as escolhas de variedade e registro linguísticos de vloggers de vlogs opinativos ou argumentativos.","et":"EF","anos":[5]},{"codigo":"EF05LP22","texto":"Ler e compreender verbetes de dicionário, identificando a estrutura, as informações gramaticais (significado de abreviaturas) e as informações semânticas.","et":"EF","anos":[5]},{"codigo":"EF05LP23","texto":"Comparar informações apresentadas em gráficos ou tabelas.","et":"EF","anos":[5]},{"codigo":"EF05LP24","texto":"Planejar e produzir texto sobre tema de interesse, organizando resultados de pesquisa em fontes de informação impressas ou digitais, incluindo imagens e gráficos ou tabelas, considerando a situação comunicativa e o tema/assunto do texto.","et":"EF","anos":[5]},{"codigo":"EF05LP25","texto":"Planejar e produzir, com certa autonomia, verbetes de dicionário, digitais ou impressos, considerando a situação comunicativa e o tema/assunto/finalidade do texto.","et":"EF","anos":[5]},{"codigo":"EF05LP26","texto":"Utilizar, ao produzir o texto, conhecimentos linguísticos e gramaticais: regras sintáticas de concordância nominal e verbal, convenções de escrita de citações, pontuação (ponto final, dois-pontos, vírgulas em enumerações) e regras ortográficas.","et":"EF","anos":[5]},{"codigo":"EF05LP27","texto":"Utilizar, ao produzir o texto, recursos de coesão pronominal (pronomes anafóricos) e articuladores de relações de sentido (tempo, causa, oposição, conclusão, comparação), com nível adequado de informatividade.","et":"EF","anos":[5]},{"codigo":"EF05LP28","texto":"Observar, em ciberpoemas e minicontos infantis em mídia digital, os recursos multissemióticos presentes nesses textos digitais.","et":"EF","anos":[5]},{"codigo":"EF06LP01","texto":"Reconhecer a impossibilidade de uma neutralidade absoluta no relato de fatos e identificar diferentes graus de parcialidade/ imparcialidade dados pelo recorte feito e pelos efeitos de sentido advindos de escolhas feitas pelo autor, de forma a poder desenvolver uma atitude crítica frente aos textos jornalísticos e tornar-se consciente das escolhas feitas enquanto produtor de textos.","et":"EF","anos":[6]},{"codigo":"EF06LP02","texto":"Estabelecer relação entre os diferentes gêneros jornalísticos, compreendendo a centralidade da notícia.","et":"EF","anos":[6]},{"codigo":"EF06LP03","texto":"Analisar diferenças de sentido entre palavras de uma série sinonímica.","et":"EF","anos":[6]},{"codigo":"EF06LP04","texto":"Analisar a função e as flexões de substantivos e adjetivos e de verbos nos modos Indicativo, Subjuntivo e Imperativo: afirmativo e negativo.","et":"EF","anos":[6]},{"codigo":"EF06LP05","texto":"Identificar os efeitos de sentido dos modos verbais, considerando o gênero textual e a intenção comunicativa.","et":"EF","anos":[6]},{"codigo":"EF06LP06","texto":"Empregar, adequadamente, as regras de concordância nominal (relações entre os substantivos e seus determinantes) e as regras de concordância verbal (relações entre o verbo e o sujeito simples e composto).","et":"EF","anos":[6]},{"codigo":"EF06LP07","texto":"Identificar, em textos, períodos compostos por orações separadas por vírgula sem a utilização de conectivos, nomeando-os como períodos compostos por coordenação.","et":"EF","anos":[6]},{"codigo":"EF06LP08","texto":"Identificar, em texto ou sequência textual, orações como unidades constituídas em torno de um núcleo verbal e períodos como conjunto de orações conectadas.","et":"EF","anos":[6]},{"codigo":"EF06LP09","texto":"Classificar, em texto ou sequência textual, os períodos simples compostos.","et":"EF","anos":[6]},{"codigo":"EF06LP10","texto":"Identificar sintagmas nominais e verbais como constituintes imediatos da oração.","et":"EF","anos":[6]},{"codigo":"EF06LP11","texto":"Utilizar, ao produzir texto, conhecimentos linguísticos e gramaticais: tempos verbais, concordância nominal e verbal, regras ortográficas, pontuação etc.","et":"EF","anos":[6]},{"codigo":"EF06LP12","texto":"Utilizar, ao produzir texto, recursos de coesão referencial (nome e pronomes), recursos semânticos de sinonímia, antonímia e homonímia e mecanismos de representação de diferentes vozes (discurso direto e indireto).","et":"EF","anos":[6]},{"codigo":"EF67LP01","texto":"Analisar a estrutura e funcionamento dos hiperlinks em textos noticiosos publicados na Web e vislumbrar possibilidades de uma escrita hipertextual.","et":"EF","anos":[6,7]},{"codigo":"EF67LP02","texto":"Explorar o espaço reservado ao leitor nos jornais, revistas, impressos e on-line, sites noticiosos etc., destacando notícias, fotorreportagens, entrevistas, charges, assuntos, temas, debates em foco, posicionando-se de maneira ética e respeitosa frente a esses textos e opiniões a eles relacionadas, e publicar notícias, notas jornalísticas, fotorreportagem de interesse geral nesses espaços do leitor.","et":"EF","anos":[6,7]},{"codigo":"EF67LP03","texto":"Comparar informações sobre um mesmo fato divulgadas em diferentes veículos e mídias, analisando e avaliando a confiabilidade.","et":"EF","anos":[6,7]},{"codigo":"EF67LP04","texto":"Distinguir, em segmentos descontínuos de textos, fato da opinião enunciada em relação a esse mesmo fato.","et":"EF","anos":[6,7]},{"codigo":"EF67LP05","texto":"Identificar e avaliar teses/opiniões/posicionamentos explícitos e argumentos em textos argumentativos (carta de leitor, comentário, artigo de opinião, resenha crítica etc.), manifestando concordância ou discordância.","et":"EF","anos":[6,7]},{"codigo":"EF67LP06","texto":"Identificar os efeitos de sentido provocados pela seleção lexical, topicalização de elementos e seleção e hierarquização de informações, uso de 3ª pessoa etc.","et":"EF","anos":[6,7]},{"codigo":"EF67LP07","texto":"Identificar o uso de recursos persuasivos em textos argumentativos diversos (como a elaboração do título, escolhas lexicais, construções metafóricas, a explicitação ou a ocultação de fontes de informação) e perceber seus efeitos de sentido.","et":"EF","anos":[6,7]},{"codigo":"EF67LP08","texto":"Identificar os efeitos de sentido devidos à escolha de imagens estáticas, sequenciação ou sobreposição de imagens, definição de figura/fundo, ângulo, profundidade e foco, cores/tonalidades, relação com o escrito (relações de reiteração, complementação ou oposição) etc. em notícias, reportagens, fotorreportagens, foto-denúncias, memes, gifs, anúncios publicitários e propagandas publicados em jornais, revistas, sites na internet etc.","et":"EF","anos":[6,7]},{"codigo":"EF67LP09","texto":"Planejar notícia impressa e para circulação em outras mídias (rádio ou TV/vídeo), tendo em vista as condições de produção, do texto – objetivo, leitores/espectadores, veículos e mídia de circulação etc. –, a partir da escolha do fato a ser noticiado (de relevância para a turma, escola ou comunidade), do levantamento de dados e informações sobre o fato – que pode envolver entrevistas com envolvidos ou com especialistas, consultas a fontes, análise de documentos, cobertura de eventos etc.–, do registro dessas informações e dados, da escolha de fotos ou imagens a produzir ou a utilizar etc. e a previsão de uma estrutura hipertextual (no caso de publicação em sites ou blogs noticiosos).","et":"EF","anos":[6,7]},{"codigo":"EF67LP10","texto":"Produzir notícia impressa tendo em vista características do gênero – título ou manchete com verbo no tempo presente, linha fina (opcional), lide, progressão dada pela ordem decrescente de importância dos fatos, uso de 3ª pessoa, de palavras que indicam precisão –, e o estabelecimento adequado de coesão e produzir notícia para TV, rádio e internet, tendo em vista, além das características do gênero, os recursos de mídias disponíveis e o manejo de recursos de captação e edição de áudio e imagem.","et":"EF","anos":[6,7]},{"codigo":"EF67LP11","texto":"Planejar resenhas, vlogs, vídeos e podcasts variados, e textos e vídeos de apresentação e apreciação próprios das culturas juvenis (algumas possibilidades: fanzines, fanclipes, e-zines, gameplay, detonado etc.), dentre outros, tendo em vista as condições de produção do texto – objetivo, leitores/espectadores, veículos e mídia de circulação etc. –, a partir da escolha de uma produção ou evento cultural para analisar – livro, filme, série, game, canção, videoclipe, fanclipe, show, saraus, slams etc. – da busca de informação sobre a produção ou evento escolhido, da síntese de informações sobre a obra/evento e do elenco/seleção de aspectos, elementos ou recursos que possam ser destacados positiva ou negativamente ou da roteirização do passo a passo do game para posterior gravação dos vídeos.","et":"EF","anos":[6,7]},{"codigo":"EF67LP12","texto":"Produzir resenhas críticas, vlogs, vídeos, podcasts variados e produções e gêneros próprios das culturas juvenis (algumas possibilidades: fanzines, fanclipes, e-zines, gameplay, detonado etc.), que apresentem/descrevam e/ou avaliem produções culturais (livro, filme, série, game, canção, disco, videoclipe etc.) ou evento (show, sarau, slam etc.), tendo em vista o contexto de produção dado, as características do gênero, os recursos das mídias envolvidas e a textualização adequada dos textos e/ou produções.","et":"EF","anos":[6,7]},{"codigo":"EF67LP13","texto":"Produzir, revisar e editar textos publicitários, levando em conta o contexto de produção dado, explorando recursos multissemióticos, relacionando elementos verbais e visuais, utilizando adequadamente estratégias discursivas de persuasão e/ou convencimento e criando título ou slogan que façam o leitor motivar-se a interagir com o texto produzido e se sinta atraído pelo serviço, ideia ou produto em questão.","et":"EF","anos":[6,7]},{"codigo":"EF67LP14","texto":"Definir o contexto de produção da entrevista (objetivos, o que se pretende conseguir, porque aquele entrevistado etc.), levantar informações sobre o entrevistado e sobre o acontecimento ou tema em questão, preparar o roteiro de perguntar e realizar entrevista oral com envolvidos ou especialistas relacionados com o fato noticiado ou com o tema em pauta, usando roteiro previamente elaborado e formulando outras perguntas a partir das respostas dadas e, quando for o caso, selecionar partes, transcrever e proceder a uma edição escrita do texto, adequando-o a seu contexto de publicação, à construção composicional do gênero e garantindo a relevância das informações mantidas e a continuidade temática.","et":"EF","anos":[6,7]},{"codigo":"EF67LP15","texto":"Identificar a proibição imposta ou o direito garantido, bem como as circunstâncias de sua aplicação, em artigos relativos a normas, regimentos escolares, regimentos e estatutos da sociedade civil, regulamentações para o mercado publicitário, Código de Defesa do Consumidor, Código Nacional de Trânsito, ECA, Constituição, dentre outros.","et":"EF","anos":[6,7]},{"codigo":"EF67LP16","texto":"Explorar e analisar espaços de reclamação de direitos e de envio de solicitações (tais como ouvidorias, SAC, canais ligados a órgãos públicos, plataformas do consumidor, plataformas de reclamação), bem como de textos pertencentes a gêneros que circulam nesses espaços, reclamação ou carta de reclamação, solicitação ou carta de solicitação, como forma de ampliar as possibilidades de produção desses textos em casos que remetam a reivindicações que envolvam a escola, a comunidade ou algum de seus membros como forma de se engajar na busca de solução de problemas pessoais, dos outros e coletivos.","et":"EF","anos":[6,7]},{"codigo":"EF67LP17","texto":"Analisar, a partir do contexto de produção, a forma de organização das cartas de solicitação e de reclamação (datação, forma de início, apresentação contextualizada do pedido ou da reclamação, em geral, acompanhada de explicações, argumentos e/ou relatos do problema, fórmula de finalização mais ou menos cordata, dependendo do tipo de carta e subscrição) e algumas das marcas linguísticas relacionadas à argumentação, explicação ou relato de fatos, como forma de possibilitar a escrita fundamentada de cartas como essas ou de postagens em canais próprios de reclamações e solicitações em situações que envolvam questões relativas à escola, à comunidade ou a algum dos seus membros.","et":"EF","anos":[6,7]},{"codigo":"EF67LP18","texto":"Identificar o objeto da reclamação e/ou da solicitação e sua sustentação, explicação ou justificativa, de forma a poder analisar a pertinência da solicitação ou justificação.","et":"EF","anos":[6,7]},{"codigo":"EF67LP19","texto":"Realizar levantamento de questões, problemas que requeiram a denúncia de desrespeito a direitos, reivindicações, reclamações, solicitações que contemplem a comunidade escolar ou algum de seus membros e examinar normas e legislações.","et":"EF","anos":[6,7]},{"codigo":"EF67LP20","texto":"Realizar pesquisa, a partir de recortes e questões definidos previamente, usando fontes indicadas e abertas.","et":"EF","anos":[6,7]},{"codigo":"EF67LP21","texto":"Divulgar resultados de pesquisas por meio de apresentações orais, painéis, artigos de divulgação científica, verbetes de enciclopédia, podcasts científicos etc.","et":"EF","anos":[6,7]},{"codigo":"EF67LP22","texto":"Produzir resumos, a partir das notas e/ou esquemas feitos, com o uso adequado de paráfrases e citações.","et":"EF","anos":[6,7]},{"codigo":"EF67LP23","texto":"Respeitar os turnos de fala, na participação em conversações e em discussões ou atividades coletivas, na sala de aula e na escola e formular perguntas coerentes e adequadas em momentos oportunos em situações de aulas, apresentação oral, seminário etc.","et":"EF","anos":[6,7]},{"codigo":"EF67LP24","texto":"Tomar nota de aulas, apresentações orais, entrevistas (ao vivo, áudio, TV, vídeo), identificando e hierarquizando as informações principais, tendo em vista apoiar o estudo e a produção de sínteses e reflexões pessoais ou outros objetivos em questão.","et":"EF","anos":[6,7]},{"codigo":"EF67LP25","texto":"Reconhecer e utilizar os critérios de organização tópica (do geral para o específico, do específico para o geral etc.), as marcas linguísticas dessa organização (marcadores de ordenação e enumeração, de explicação, definição e exemplificação, por exemplo) e os mecanismos de paráfrase, de maneira a organizar mais adequadamente a coesão e a progressão temática de seus textos.","et":"EF","anos":[6,7]},{"codigo":"EF67LP26","texto":"Reconhecer a estrutura de hipertexto em textos de divulgação científica e proceder à remissão a conceitos e relações por meio de notas de rodapés ou boxes.","et":"EF","anos":[6,7]},{"codigo":"EF67LP27","texto":"Analisar, entre os textos literários e entre estes e outras manifestações artísticas (como cinema, teatro, música, artes visuais e midiáticas), referências explícitas ou implícitas a outros textos, quanto aos temas, personagens e recursos literários e semióticos","et":"EF","anos":[6,7]},{"codigo":"EF67LP28","texto":"Ler, de forma autônoma, e compreender – selecionando procedimentos e estratégias de leitura adequados a diferentes objetivos e levando em conta características dos gêneros e suportes –, romances infantojuvenis, contos populares, contos de terror, lendas brasileiras, indígenas e africanas, narrativas de aventuras, narrativas de enigma, mitos, crônicas, autobiografias, histórias em quadrinhos, mangás, poemas de forma livre e fixa (como sonetos e cordéis), vídeo-poemas, poemas visuais, dentre outros, expressando avaliação sobre o texto lido e estabelecendo preferências por gêneros, temas, autores.","et":"EF","anos":[6,7]},{"codigo":"EF67LP29","texto":"Identificar, em texto dramático, personagem, ato, cena, fala e indicações cênicas e a organização do texto: enredo, conflitos, ideias principais, pontos de vista, universos de referência.","et":"EF","anos":[6,7]},{"codigo":"EF67LP30","texto":"Criar narrativas ficcionais, tais como contos populares, contos de suspense, mistério, terror, humor, narrativas de enigma, crônicas, histórias em quadrinhos, dentre outros, que utilizem cenários e personagens realistas ou de fantasia, observando os elementos da estrutura narrativa próprios ao gênero pretendido, tais como enredo, personagens, tempo, espaço e narrador, utilizando tempos verbais adequados à narração de fatos passados, empregando conhecimentos sobre diferentes modos de se iniciar uma história e de inserir os discursos direto e indireto.","et":"EF","anos":[6,7]},{"codigo":"EF67LP31","texto":"Criar poemas compostos por versos livres e de forma fixa (como quadras e sonetos), utilizando recursos visuais, semânticos e sonoros, tais como cadências, ritmos e rimas, e poemas visuais e vídeo-poemas, explorando as relações entre imagem e texto verbal, a distribuição da mancha gráfica (poema visual) e outros recursos visuais e sonoros.","et":"EF","anos":[6,7]},{"codigo":"EF67LP32","texto":"Escrever palavras com correção ortográfica, obedecendo as convenções da língua escrita.","et":"EF","anos":[6,7]},{"codigo":"EF67LP33","texto":"Pontuar textos adequadamente.","et":"EF","anos":[6,7]},{"codigo":"EF67LP34","texto":"Formar antônimos com acréscimo de prefixos que expressam noção de negação.","et":"EF","anos":[6,7]},{"codigo":"EF67LP35","texto":"Distinguir palavras derivadas por acréscimo de afixos e palavras compostas.","et":"EF","anos":[6,7]},{"codigo":"EF67LP36","texto":"Utilizar, ao produzir texto, recursos de coesão referencial (léxica e pronominal) e sequencial e outros recursos expressivos adequados ao gênero textual.","et":"EF","anos":[6,7]},{"codigo":"EF67LP37","texto":"Analisar, em diferentes textos, os efeitos de sentido decorrentes do uso de recursos linguístico-discursivos de prescrição, causalidade, sequências descritivas e expositivas e ordenação de eventos.","et":"EF","anos":[6,7]},{"codigo":"EF67LP38","texto":"Analisar os efeitos de sentido do uso de figuras de linguagem, como comparação, metáfora, metonímia, personificação, hipérbole, dentre outras.","et":"EF","anos":[6,7]},{"codigo":"EF69LP01","texto":"Diferenciar liberdade de expressão de discursos de ódio, posicionando-se contrariamente a esse tipo de discurso e vislumbrando possibilidades de denúncia quando for o caso.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP02","texto":"Analisar e comparar peças publicitárias variadas (cartazes, folhetos, outdoor, anúncios e propagandas em diferentes mídias, spots, jingle, vídeos etc.), de forma a perceber a articulação entre elas em campanhas, as especificidades das várias semioses e mídias, a adequação dessas peças ao público-alvo, aos objetivos do anunciante e/ou da campanha e à construção composicional e estilo dos gêneros em questão, como forma de ampliar suas possibilidades de compreensão (e produção) de textos pertencentes a esses gêneros.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP03","texto":"Identificar, em notícias, o fato central, suas principais circunstâncias e eventuais decorrências; em reportagens e fotorreportagens o fato ou a temática retratada e a perspectiva de abordagem, em entrevistas os principais temas/subtemas abordados, explicações dadas ou teses defendidas em relação a esses subtemas; em tirinhas, memes, charge, a crítica, ironia ou humor presente.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP04","texto":"Identificar e analisar os efeitos de sentido que fortalecem a persuasão nos textos publicitários, relacionando as estratégias de persuasão e apelo ao consumo com os recursos linguístico-discursivos utilizados, como imagens, tempo verbal, jogos de palavras, figuras de linguagem etc., com vistas a fomentar práticas de consumo conscientes.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP05","texto":"Inferir e justificar, em textos multissemióticos – tirinhas, charges, memes, gifs etc. –, o efeito de humor, ironia e/ou crítica pelo uso ambíguo de palavras, expressões ou imagens ambíguas, de clichês, de recursos iconográficos, de pontuação etc.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP06","texto":"Produzir e publicar notícias, fotodenúncias, fotorreportagens, reportagens, reportagens multimidiáticas, infográficos, podcasts noticiosos, entrevistas, cartas de leitor, comentários, artigos de opinião de interesse local ou global, textos de apresentação e apreciação de produção cultural – resenhas e outros próprios das formas de expressão das culturas juvenis, tais como vlogs e podcasts culturais, gameplay, detonado etc.– e cartazes, anúncios, propagandas, spots, jingles de campanhas sociais, dentre outros em várias mídias, vivenciando de forma significativa o papel de repórter, de comentador, de analista, de crítico, de editor ou articulista, de booktuber, de vlogger (vlogueiro) etc., como forma de compreender as condições de produção que envolvem a circulação desses textos e poder participar e vislumbrar possibilidades de participação nas práticas de linguagem do campo jornalístico e do campo midiático de forma ética e responsável, levando-se em consideração o contexto da Web 2.0, que amplia a possibilidade de circulação desses textos e “funde” os papéis de leitor e autor, de consumidor e produtor.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP07","texto":"Produzir textos em diferentes gêneros, considerando sua adequação ao contexto produção e circulação – os enunciadores envolvidos, os objetivos, o gênero, o suporte, a circulação -, ao modo (escrito ou oral; imagem estática ou em movimento etc.), à variedade linguística e/ou semiótica apropriada a esse contexto, à construção da textualidade relacionada às propriedades textuais e do gênero), utilizando estratégias de planejamento, elaboração, revisão, edição, reescrita/redesign e avaliação de textos, para, com a ajuda do professor e a colaboração dos colegas, corrigir e aprimorar as produções realizadas, fazendo cortes, acréscimos, reformulações, correções de concordância, ortografia, pontuação em textos e editando imagens, arquivos sonoros, fazendo cortes, acréscimos, ajustes, acrescentando/ alterando efeitos, ordenamentos etc.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP08","texto":"Revisar/editar o texto produzido – notícia, reportagem, resenha, artigo de opinião, dentre outros –, tendo em vista sua adequação ao contexto de produção, a mídia em questão, características do gênero, aspectos relativos à textualidade, a relação entre as diferentes semioses, a formatação e uso adequado das ferramentas de edição (de texto, foto, áudio e vídeo, dependendo do caso) e adequação à norma culta.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP09","texto":"Planejar uma campanha publicitária sobre questões/problemas, temas, causas significativas para a escola e/ou comunidade, a partir de um levantamento de material sobre o tema ou evento, da definição do público-alvo, do texto ou peça a ser produzido – cartaz, banner, folheto, panfleto, anúncio impresso e para internet, spot, propaganda de rádio, TV etc. –, da ferramenta de edição de texto, áudio ou vídeo que será utilizada, do recorte e enfoque a ser dado, das estratégias de persuasão que serão utilizadas etc.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP10","texto":"Produzir notícias para rádios, TV ou vídeos, podcasts noticiosos e de opinião, entrevistas, comentários, vlogs, jornais radiofônicos e televisivos, dentre outros possíveis, relativos a fato e temas de interesse pessoal, local ou global e textos orais de apreciação e opinião – podcasts e vlogs noticiosos, culturais e de opinião, orientando-se por roteiro ou texto, considerando o contexto de produção e demonstrando domínio dos gêneros.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP11","texto":"Identificar e analisar posicionamentos defendidos e refutados na escuta de interações polêmicas em entrevistas, discussões e debates (televisivo, em sala de aula, em redes sociais etc.), entre outros, e se posicionar frente a eles.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP12","texto":"Desenvolver estratégias de planejamento, elaboração, revisão, edição, reescrita/ redesign (esses três últimos quando não for situação ao vivo) e avaliação de textos orais, áudio e/ou vídeo, considerando sua adequação aos contextos em que foram produzidos, à forma composicional e estilo de gêneros, a clareza, progressão temática e variedade linguística empregada, os elementos relacionados à fala, tais como modulação de voz, entonação, ritmo, altura e intensidade, respiração etc., os elementos cinésicos, tais como postura corporal, movimentos e gestualidade significativa, expressão facial, contato de olho com plateia etc.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP13","texto":"Engajar-se e contribuir com a busca de conclusões comuns relativas a problemas, temas ou questões polêmicas de interesse da turma e/ou de relevância social.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP14","texto":"Formular perguntas e decompor, com a ajuda dos colegas e dos professores, tema/questão polêmica, explicações e ou argumentos relativos ao objeto de discussão para análise mais minuciosa e buscar em fontes diversas informações ou dados que permitam analisar partes da questão e compartilhá-los com a turma.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP15","texto":"Apresentar argumentos e contra-argumentos coerentes, respeitando os turnos de fala, na participação em discussões sobre temas controversos e/ou polêmicos.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP16","texto":"Analisar e utilizar as formas de composição dos gêneros jornalísticos da ordem do relatar, tais como notícias (pirâmide invertida no impresso X blocos noticiosos hipertextuais e hipermidiáticos no digital, que também pode contar com imagens de vários tipos, vídeos, gravações de áudio etc.), da ordem do argumentar, tais como artigos de opinião e editorial (contextualização, defesa de tese/opinião e uso de argumentos) e das entrevistas: apresentação e contextualização do entrevistado e do tema, estrutura pergunta e resposta etc.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP17","texto":"Perceber e analisar os recursos estilísticos e semióticos dos gêneros jornalísticos e publicitários, os aspectos relativos ao tratamento da informação em notícias, como a ordenação dos eventos, as escolhas lexicais, o efeito de imparcialidade do relato, a morfologia do verbo, em textos noticiosos e argumentativos, reconhecendo marcas de pessoa, número, tempo, modo, a distribuição dos verbos nos gêneros textuais (por exemplo, as formas de pretérito em relatos; as formas de presente e futuro em gêneros argumentativos; as formas de imperativo em gêneros publicitários), o uso de recursos persuasivos em textos argumentativos diversos (como a elaboração do título, escolhas lexicais, construções metafóricas, a explicitação ou a ocultação de fontes de informação) e as estratégias de persuasão e apelo ao consumo com os recursos linguístico-discursivos utilizados (tempo verbal, jogos de palavras, metáforas, imagens).","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP18","texto":"Utilizar, na escrita/reescrita de textos argumentativos, recursos linguísticos que marquem as relações de sentido entre parágrafos e enunciados do texto e operadores de conexão adequados aos tipos de argumento e à forma de composição de textos argumentativos, de maneira a garantir a coesão, a coerência e a progressão temática nesses textos (“primeiramente, mas, no entanto, em primeiro/segundo/terceiro lugar, finalmente, em conclusão” etc.).","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP19","texto":"Analisar, em gêneros orais que envolvam argumentação, os efeitos de sentido de elementos típicos da modalidade falada, como a pausa, a entonação, o ritmo, a gestualidade e expressão facial, as hesitações etc.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP20","texto":"Identificar, tendo em vista o contexto de produção, a forma de organização dos textos normativos e legais, a lógica de hierarquização de seus itens e subitens e suas partes: parte inicial (título – nome e data – e ementa), blocos de artigos (parte, livro, capítulo, seção, subseção), artigos (caput e parágrafos e incisos) e parte final (disposições pertinentes à sua implementação) e analisar efeitos de sentido causados pelo uso de vocabulário técnico, pelo uso do imperativo, de palavras e expressões que indicam circunstâncias, como advérbios e locuções adverbiais, de palavras que indicam generalidade, como alguns pronomes indefinidos, de forma a poder compreender o caráter imperativo, coercitivo e generalista das leis e de outras formas de regulamentação.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP21","texto":"Posicionar-se em relação a conteúdos veiculados em práticas não institucionalizadas de participação social, sobretudo àquelas vinculadas a manifestações artísticas, produções culturais, intervenções urbanas e práticas próprias das culturas juvenis que pretendam denunciar, expor uma problemática ou “convocar” para uma reflexão/ação, relacionando esse texto/produção com seu contexto de produção e relacionando as partes e semioses presentes para a construção de sentidos.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP22","texto":"Produzir, revisar e editar textos reivindicatórios ou propositivos sobre problemas que afetam a vida escolar ou da comunidade, justificando pontos de vista, reivindicações e detalhando propostas (justificativa, objetivos, ações previstas etc.), levando em conta seu contexto de produção e as características dos gêneros em questão.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP23","texto":"Contribuir com a escrita de textos normativos, quando houver esse tipo de demanda na escola – regimentos e estatutos de organizações da sociedade civil do âmbito da atuação das crianças e jovens (grêmio livre, clubes de leitura, associações culturais etc.) – e de regras e regulamentos nos vários âmbitos da escola – campeonatos, festivais, regras de convivência etc., levando em conta o contexto de produção e as características dos gêneros em questão.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP24","texto":"Discutir casos, reais ou simulações, submetidos a juízo, que envolvam (supostos) desrespeitos a artigos, do ECA, do Código de Defesa do Consumidor, do Código Nacional de Trânsito, de regulamentações do mercado publicitário etc., como forma de criar familiaridade com textos legais – seu vocabulário, formas de organização, marcas de estilo etc. -, de maneira a facilitar a compreensão de leis, fortalecer a defesa de direitos, fomentar a escrita de textos normativos (se e quando isso for necessário) e possibilitar a compreensão do caráter interpretativo das leis e as várias perspectivas que podem estar em jogo.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP25","texto":"Posicionar-se de forma consistente e sustentada em uma discussão, assembleia, reuniões de colegiados da escola, de agremiações e outras situações de apresentação de propostas e defesas de opiniões, respeitando as opiniões contrárias e propostas alternativas e fundamentando seus posicionamentos, no tempo de fala previsto, valendo-se de sínteses e propostas claras e justificadas.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP26","texto":"Tomar nota em discussões, debates, palestras, apresentação de propostas, reuniões, como forma de documentar o evento e apoiar a própria fala (que pode se dar no momento do evento ou posteriormente, quando, por exemplo, for necessária a retomada dos assuntos tratados em outros contextos públicos, como diante dos representados).","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP27","texto":"Analisar a forma composicional de textos pertencentes a gêneros normativos/ jurídicos e a gêneros da esfera política, tais como propostas, programas políticos (posicionamento quanto a diferentes ações a serem propostas, objetivos, ações previstas etc.), propaganda política (propostas e sua sustentação, posicionamento quanto a temas em discussão) e textos reivindicatórios: cartas de reclamação, petição (proposta, suas justificativas e ações a serem adotadas) e suas marcas linguísticas, de forma a incrementar a compreensão de textos pertencentes a esses gêneros e a possibilitar a produção de textos mais adequados e/ou fundamentados quando isso for requerido.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP28","texto":"Observar os mecanismos de modalização adequados aos textos jurídicos, as modalidades deônticas, que se referem ao eixo da conduta (obrigatoriedade/permissibilidade) como, por exemplo: Proibição: “Não se deve fumar em recintos fechados.”; Obrigatoriedade: “A vida tem que valer a pena.”; Possibilidade: “É permitido a entrada de menores acompanhados de adultos responsáveis”, e os mecanismos de modalização adequados aos textos políticos e propositivos, as modalidades apreciativas, em que o locutor exprime um juízo de valor (positivo ou negativo) acerca do que enuncia. Por exemplo: “Que belo discurso!”, “Discordo das escolhas de Antônio.” “Felizmente, o buraco ainda não causou acidentes mais graves.”","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP29","texto":"Refletir sobre a relação entre os contextos de produção dos gêneros de divulgação científica – texto didático, artigo de divulgação científica, reportagem de divulgação científica, verbete de enciclopédia (impressa e digital), esquema, infográfico (estático e animado), relatório, relato multimidiático de campo, podcasts e vídeos variados de divulgação científica etc. – e os aspectos relativos à construção composicional e às marcas linguística características desses gêneros, de forma a ampliar suas possibilidades de compreensão (e produção) de textos pertencentes a esses gêneros.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP30","texto":"Comparar, com a ajuda do professor, conteúdos, dados e informações de diferentes fontes, levando em conta seus contextos de produção e referências, identificando coincidências, complementaridades e contradições, de forma a poder identificar erros/imprecisões conceituais, compreender e posicionar-se criticamente sobre os conteúdos e informações em questão.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP31","texto":"Utilizar pistas linguísticas – tais como “em primeiro/segundo/terceiro lugar”, “por outro lado”, “dito de outro modo”, isto é”, “por exemplo” – para compreender a hierarquização das proposições, sintetizando o conteúdo dos textos.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP32","texto":"Selecionar informações e dados relevantes de fontes diversas (impressas, digitais, orais etc.), avaliando a qualidade e a utilidade dessas fontes, e organizar, esquematicamente, com ajuda do professor, as informações necessárias (sem excedê-las) com ou sem apoio de ferramentas digitais, em quadros, tabelas ou gráficos.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP33","texto":"Articular o verbal com os esquemas, infográficos, imagens variadas etc. na (re)construção dos sentidos dos textos de divulgação científica e retextualizar do discursivo para o esquemático – infográfico, esquema, tabela, gráfico, ilustração etc. – e, ao contrário, transformar o conteúdo das tabelas, esquemas, infográficos, ilustrações etc. em texto discursivo, como forma de ampliar as possibilidades de compreensão desses textos e analisar as características das multissemioses e dos gêneros em questão.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP34","texto":"Grifar as partes essenciais do texto, tendo em vista os objetivos de leitura, produzir marginálias (ou tomar notas em outro suporte), sínteses organizadas em itens, quadro sinóptico, quadro comparativo, esquema, resumo ou resenha do texto lido (com ou sem comentário/análise), mapa conceitual, dependendo do que for mais adequado, como forma de possibilitar uma maior compreensão do texto, a sistematização de conteúdos e informações e um posicionamento frente aos textos, se esse for o caso.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP35","texto":"Planejar textos de divulgação científica, a partir da elaboração de esquema que considere as pesquisas feitas anteriormente, de notas e sínteses de leituras ou de registros de experimentos ou de estudo de campo, produzir, revisar e editar textos voltados para a divulgação do conhecimento e de dados e resultados de pesquisas, tais como artigo de divulgação científica, artigo de opinião, reportagem científica, verbete de enciclopédia, verbete de enciclopédia digital colaborativa , infográfico, relatório, relato de experimento científico, relato (multimidiático) de campo, tendo em vista seus contextos de produção, que podem envolver a disponibilização de informações e conhecimentos em circulação em um formato mais acessível para um público específico ou a divulgação de conhecimentos advindos de pesquisas bibliográficas, experimentos científicos e estudos de campo realizados.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP36","texto":"Produzir, revisar e editar textos voltados para a divulgação do conhecimento e de dados e resultados de pesquisas, tais como artigos de divulgação científica, verbete de enciclopédia, infográfico, infográfico animado, podcast ou vlog científico, relato de experimento, relatório, relatório multimidiático de campo, dentre outros, considerando o contexto de produção e as regularidades dos gêneros em termos de suas construções composicionais e estilos.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP37","texto":"Produzir roteiros para elaboração de vídeos de diferentes tipos (vlog científico, vídeo-minuto, programa de rádio, podcasts) para divulgação de conhecimentos científicos e resultados de pesquisa, tendo em vista seu contexto de produção, os elementos e a construção composicional dos roteiros.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP38","texto":"Organizar os dados e informações pesquisados em painéis ou slides de apresentação, levando em conta o contexto de produção, o tempo disponível, as características do gênero apresentação oral, a multissemiose, as mídias e tecnologias que serão utilizadas, ensaiar a apresentação, considerando também elementos paralinguísticos e cinésicos e proceder à exposição oral de resultados de estudos e pesquisas, no tempo determinado, a partir do planejamento e da definição de diferentes formas de uso da fala – memorizada, com apoio da leitura ou fala espontânea.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP39","texto":"Definir o recorte temático da entrevista e o entrevistado, levantar informações sobre o entrevistado e sobre o tema da entrevista, elaborar roteiro de perguntas, realizar entrevista, a partir do roteiro, abrindo possibilidades para fazer perguntas a partir da resposta, se o contexto permitir, tomar nota, gravar ou salvar a entrevista e usar adequadamente as informações obtidas, de acordo com os objetivos estabelecidos.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP40","texto":"Analisar, em gravações de seminários, conferências rápidas, trechos de palestras, dentre outros, a construção composicional dos gêneros de apresentação – abertura/saudação, introdução ao tema, apresentação do plano de exposição, desenvolvimento dos conteúdos, por meio do encadeamento de temas e subtemas (coesão temática), síntese final e/ou conclusão, encerramento –, os elementos paralinguísticos (tais como: tom e volume da voz, pausas e hesitações – que, em geral, devem ser minimizadas –, modulação de voz e entonação, ritmo, respiração etc.) e cinésicos (tais como: postura corporal, movimentos e gestualidade significativa, expressão facial, contato de olho com plateia, modulação de voz e entonação, sincronia da fala com ferramenta de apoio etc.), para melhor performar apresentações orais no campo da divulgação do conhecimento.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP41","texto":"Usar adequadamente ferramentas de apoio a apresentações orais, escolhendo e usando tipos e tamanhos de fontes que permitam boa visualização, topicalizando e/ou organizando o conteúdo em itens, inserindo de forma adequada imagens, gráficos, tabelas, formas e elementos gráficos, dimensionando a quantidade de texto (e imagem) por slide, usando progressivamente e de forma harmônica recursos mais sofisticados como efeitos de transição, slides mestres, layouts personalizados etc.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP42","texto":"Analisar a construção composicional dos textos pertencentes a gêneros relacionados à divulgação de conhecimentos: título, (olho), introdução, divisão do texto em subtítulos, imagens ilustrativas de conceitos, relações, ou resultados complexos (fotos, ilustrações, esquemas, gráficos, infográficos, diagramas, figuras, tabelas, mapas) etc., exposição, contendo definições, descrições, comparações, enumerações, exemplificações e remissões a conceitos e relações por meio de notas de rodapé, boxes ou links; ou título, contextualização do campo, ordenação temporal ou temática por tema ou subtema, intercalação de trechos verbais com fotos, ilustrações, áudios, vídeos etc. e reconhecer traços da linguagem dos textos de divulgação científica, fazendo uso consciente das estratégias de impessoalização da linguagem (ou de pessoalização, se o tipo de publicação e objetivos assim o demandarem, como em alguns podcasts e vídeos de divulgação científica), 3ª pessoa, presente atemporal, recurso à citação, uso de vocabulário técnico/especializado etc., como forma de ampliar suas capacidades de compreensão e produção de textos nesses gêneros.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP43","texto":"Identificar e utilizar os modos de introdução de outras vozes no texto – citação literal e sua formatação e paráfrase –, as pistas linguísticas responsáveis por introduzir no texto a posição do autor e dos outros autores citados (“Segundo X; De acordo com Y; De minha/nossa parte, penso/amos que”...) e os elementos de normatização (tais como as regras de inclusão e formatação de citações e paráfrases, de organização de referências bibliográficas) em textos científicos, desenvolvendo reflexão sobre o modo como a intertextualidade e a retextualização ocorrem nesses textos.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP44","texto":"Inferir a presença de valores sociais, culturais e humanos e de diferentes visões de mundo, em textos literários, reconhecendo nesses textos formas de estabelecer múltiplos olhares sobre as identidades, sociedades e culturas e considerando a autoria e o contexto social e histórico de sua produção.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP45","texto":"Posicionar-se criticamente em relação a textos pertencentes a gêneros como quarta-capa, programa (de teatro, dança, exposição etc.), sinopse, resenha crítica, comentário em blog/vlog cultural etc., para selecionar obras literárias e outras manifestações artísticas (cinema, teatro, exposições, espetáculos, CD´s, DVD´s etc.), diferenciando as sequências descritivas e avaliativas e reconhecendo-os como gêneros que apoiam a escolha do livro ou produção cultural e consultando-os no momento de fazer escolhas, quando for o caso.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP46","texto":"Participar de práticas de compartilhamento de leitura/recepção de obras literárias/ manifestações artísticas, como rodas de leitura, clubes de leitura, eventos de contação de histórias, de leituras dramáticas, de apresentações teatrais, musicais e de filmes, cineclubes, festivais de vídeo, saraus, slams, canais de booktubers, redes sociais temáticas (de leitores, de cinéfilos, de música etc.), dentre outros, tecendo, quando possível, comentários de ordem estética e afetiva e justificando suas apreciações, escrevendo comentários e resenhas para jornais, blogs e redes sociais e utilizando formas de expressão das culturas juvenis, tais como, vlogs e podcasts culturais (literatura, cinema, teatro, música), playlists comentadas, fanfics, fanzines, e-zines, fanvídeos, fanclipes, posts em fanpages, trailer honesto, vídeo-minuto, dentre outras possibilidades de práticas de apreciação e de manifestação da cultura de fãs.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP47","texto":"Analisar, em textos narrativos ficcionais, as diferentes formas de composição próprias de cada gênero, os recursos coesivos que constroem a passagem do tempo e articulam suas partes, a escolha lexical típica de cada gênero para a caracterização dos cenários e dos personagens e os efeitos de sentido decorrentes dos tempos verbais, dos tipos de discurso, dos verbos de enunciação e das variedades linguísticas (no discurso direto, se houver) empregados, identificando o enredo e o foco narrativo e percebendo como se estrutura a narrativa nos diferentes gêneros e os efeitos de sentido decorrentes do foco narrativo típico de cada gênero, da caracterização dos espaços físico e psicológico e dos tempos cronológico e psicológico, das diferentes vozes no texto (do narrador, de personagens em discurso direto e indireto), do uso de pontuação expressiva, palavras e expressões conotativas e processos figurativos e do uso de recursos linguístico-gramaticais próprios a cada gênero narrativo.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP48","texto":"Interpretar, em poemas, efeitos produzidos pelo uso de recursos expressivos sonoros (estrofação, rimas, aliterações etc), semânticos (figuras de linguagem, por exemplo), gráfico-espacial (distribuição da mancha gráfica no papel), imagens e sua relação com o texto verbal.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP49","texto":"Mostrar-se interessado e envolvido pela leitura de livros de literatura e por outras produções culturais do campo e receptivo a textos que rompam com seu universo de expectativas, que representem um desafio em relação às suas possibilidades atuais e suas experiências anteriores de leitura, apoiando-se nas marcas linguísticas, em seu conhecimento sobre os gêneros e a temática e nas orientações dadas pelo professor.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP50","texto":"Elaborar texto teatral, a partir da adaptação de romances, contos, mitos, narrativas de enigma e de aventura, novelas, biografias romanceadas, crônicas, dentre outros, indicando as rubricas para caracterização do cenário, do espaço, do tempo; explicitando a caracterização física e psicológica dos personagens e dos seus modos de ação; reconfigurando a inserção do discurso direto e dos tipos de narrador; explicitando as marcas de variação linguística (dialetos, registros e jargões) e retextualizando o tratamento da temática.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP51","texto":"Engajar-se ativamente nos processos de planejamento, textualização, revisão/ edição e reescrita, tendo em vista as restrições temáticas, composicionais e estilísticas dos textos pretendidos e as configurações da situação de produção – o leitor pretendido, o suporte, o contexto de circulação do texto, as finalidades etc. – e considerando a imaginação, a estesia e a verossimilhança próprias ao texto literário.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP52","texto":"Representar cenas ou textos dramáticos, considerando, na caracterização dos personagens, os aspectos linguísticos e paralinguísticos das falas (timbre e tom de voz, pausas e hesitações, entonação e expressividade, variedades e registros linguísticos), os gestos e os deslocamentos no espaço cênico, o figurino e a maquiagem e elaborando as rubricas indicadas pelo autor por meio do cenário, da trilha sonora e da exploração dos modos de interpretação.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP53","texto":"Ler em voz alta textos literários diversos – como contos de amor, de humor, de suspense, de terror; crônicas líricas, humorísticas, críticas; bem como leituras orais capituladas (compartilhadas ou não com o professor) de livros de maior extensão, como romances, narrativas de enigma, narrativas de aventura, literatura infantojuvenil, – contar/recontar histórias tanto da tradição oral (causos, contos de esperteza, contos de animais, contos de amor, contos de encantamento, piadas, dentre outros) quanto da tradição literária escrita, expressando a compreensão e interpretação do texto por meio de uma leitura ou fala expressiva e fluente, que respeite o ritmo, as pausas, as hesitações, a entonação indicados tanto pela pontuação quanto por outros recursos gráfico-editoriais, como negritos, itálicos, caixa-alta, ilustrações etc., gravando essa leitura ou esse conto/reconto, seja para análise posterior, seja para produção de audiobooks de textos literários diversos ou de podcasts de leituras dramáticas com ou sem efeitos especiais e ler e/ou declamar poemas diversos, tanto de forma livre quanto de forma fixa (como quadras, sonetos, liras, haicais etc.), empregando os recursos linguísticos, paralinguísticos e cinésicos necessários aos efeitos de sentido pretendidos, como o ritmo e a entonação, o emprego de pausas e prolongamentos, o tom e o timbre vocais, bem como eventuais recursos de gestualidade e pantomima que convenham ao gênero poético e à situação de compartilhamento em questão.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP54","texto":"Analisar os efeitos de sentido decorrentes da interação entre os elementos linguísticos e os recursos paralinguísticos e cinésicos, como as variações no ritmo, as modulações no tom de voz, as pausas, as manipulações do estrato sonoro da linguagem, obtidos por meio da estrofação, das rimas e de figuras de linguagem como as aliterações, as assonâncias, as onomatopeias, dentre outras, a postura corporal e a gestualidade, na declamação de poemas, apresentações musicais e teatrais, tanto em gêneros em prosa quanto nos gêneros poéticos, os efeitos de sentido decorrentes do emprego de figuras de linguagem, tais como comparação, metáfora, personificação, metonímia, hipérbole, eufemismo, ironia, paradoxo e antítese e os efeitos de sentido decorrentes do emprego de palavras e expressões denotativas e conotativas (adjetivos, locuções adjetivas, orações subordinadas adjetivas etc.), que funcionam como modificadores, percebendo sua função na caracterização dos espaços, tempos, personagens e ações próprios de cada gênero narrativo.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP55","texto":"Reconhecer as variedades da língua falada, o conceito de norma-padrão e o de preconceito linguístico.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69LP56","texto":"Fazer uso consciente e reflexivo de regras e normas da norma-padrão em situações de fala e escrita nas quais ela deve ser usada.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF07LP01","texto":"Distinguir diferentes propostas editoriais – sensacionalismo, jornalismo investigativo etc. –, de forma a identificar os recursos utilizados para impactar/chocar o leitor que podem comprometer uma análise crítica da notícia e do fato noticiado.","et":"EF","anos":[7]},{"codigo":"EF07LP02","texto":"Comparar notícias e reportagens sobre um mesmo fato divulgadas em diferentes mídias, analisando as especificidades das mídias, os processos de (re)elaboração dos textos e a convergência das mídias em notícias ou reportagens multissemióticas.","et":"EF","anos":[7]},{"codigo":"EF07LP03","texto":"Formar, com base em palavras primitivas, palavras derivadas com os prefixos e sufixos mais produtivos no português.","et":"EF","anos":[7]},{"codigo":"EF07LP04","texto":"Reconhecer, em textos, o verbo como o núcleo das orações.","et":"EF","anos":[7]},{"codigo":"EF07LP05","texto":"Identificar, em orações de textos lidos ou de produção própria, verbos de predicação completa e incompleta: intransitivos e transitivos.","et":"EF","anos":[7]},{"codigo":"EF07LP06","texto":"Empregar as regras básicas de concordância nominal e verbal em situações comunicativas e na produção de textos.","et":"EF","anos":[7]},{"codigo":"EF07LP07","texto":"Identificar, em textos lidos ou de produção própria, a estrutura básica da oração: sujeito, predicado, complemento (objetos direto e indireto).","et":"EF","anos":[7]},{"codigo":"EF07LP08","texto":"Identificar, em textos lidos ou de produção própria, adjetivos que ampliam o sentido do substantivo sujeito ou complemento verbal.","et":"EF","anos":[7]},{"codigo":"EF07LP09","texto":"Identificar, em textos lidos ou de produção própria, advérbios e locuções adverbiais que ampliam o sentido do verbo núcleo da oração.","et":"EF","anos":[7]},{"codigo":"EF07LP10","texto":"Utilizar, ao produzir texto, conhecimentos linguísticos e gramaticais: modos e tempos verbais, concordância nominal e verbal, pontuação etc.","et":"EF","anos":[7]},{"codigo":"EF07LP11","texto":"Identificar, em textos lidos ou de produção própria, períodos compostos nos quais duas orações são conectadas por vírgula, ou por conjunções que expressem soma de sentido (conjunção “e”) ou oposição de sentidos (conjunções “mas”, “porém”).","et":"EF","anos":[7]},{"codigo":"EF07LP12","texto":"Reconhecer recursos de coesão referencial: substituições lexicais (de substantivos por sinônimos) ou pronominais (uso de pronomes anafóricos – pessoais, possessivos, demonstrativos).","et":"EF","anos":[7]},{"codigo":"EF07LP13","texto":"Estabelecer relações entre partes do texto, identificando substituições lexicais (de substantivos por sinônimos) ou pronominais (uso de pronomes anafóricos – pessoais, possessivos, demonstrativos), que contribuem para a continuidade do texto.","et":"EF","anos":[7]},{"codigo":"EF07LP14","texto":"Identificar, em textos, os efeitos de sentido do uso de estratégias de modalização e argumentatividade.","et":"EF","anos":[7]},{"codigo":"EF08LP01","texto":"Identificar e comparar as várias editorias de jornais impressos e digitais e de sites noticiosos, de forma a refletir sobre os tipos de fato que são noticiados e comentados, as escolhas sobre o que noticiar e o que não noticiar e o destaque/enfoque dado e a fidedignidade da informação.","et":"EF","anos":[8]},{"codigo":"EF08LP02","texto":"Justificar diferenças ou semelhanças no tratamento dado a uma mesma informação veiculada em textos diferentes, consultando sites e serviços de checadores de fatos.","et":"EF","anos":[8]},{"codigo":"EF08LP03","texto":"Produzir artigos de opinião, tendo em vista o contexto de produção dado, a defesa de um ponto de vista, utilizando argumentos e contra-argumentos e articuladores de coesão que marquem relações de oposição, contraste, exemplificação, ênfase.","et":"EF","anos":[8]},{"codigo":"EF08LP04","texto":"Utilizar, ao produzir texto, conhecimentos linguísticos e gramaticais: ortografia, regências e concordâncias nominal e verbal, modos e tempos verbais, pontuação etc.","et":"EF","anos":[8]},{"codigo":"EF08LP05","texto":"Analisar processos de formação de palavras por composição (aglutinação e justaposição), apropriando-se de regras básicas de uso do hífen em palavras compostas.","et":"EF","anos":[8]},{"codigo":"EF08LP06","texto":"Identificar, em textos lidos ou de produção própria, os termos constitutivos da oração (sujeito e seus modificadores, verbo e seus complementos e modificadores).","et":"EF","anos":[8]},{"codigo":"EF08LP07","texto":"Diferenciar, em textos lidos ou de produção própria, complementos diretos e indiretos de verbos transitivos, apropriando-se da regência de verbos de uso frequente.","et":"EF","anos":[8]},{"codigo":"EF08LP08","texto":"Identificar, em textos lidos ou de produção própria, verbos na voz ativa e na voz passiva, interpretando os efeitos de sentido de sujeito ativo e passivo (agente da passiva).","et":"EF","anos":[8]},{"codigo":"EF08LP09","texto":"Interpretar efeitos de sentido de modificadores (adjuntos adnominais – artigos definido ou indefinido, adjetivos, expressões adjetivas) em substantivos com função de sujeito ou de complemento verbal, usando-os para enriquecer seus próprios textos.","et":"EF","anos":[8]},{"codigo":"EF08LP10","texto":"Interpretar, em textos lidos ou de produção própria, efeitos de sentido de modificadores do verbo (adjuntos adverbiais – advérbios e expressões adverbiais), usando-os para enriquecer seus próprios textos.","et":"EF","anos":[8]},{"codigo":"EF08LP11","texto":"Identificar, em textos lidos ou de produção própria, agrupamento de orações em períodos, diferenciando coordenação de subordinação.","et":"EF","anos":[8]},{"codigo":"EF08LP12","texto":"Identificar, em textos lidos, orações subordinadas com conjunções de uso frequente, incorporando-as às suas próprias produções.","et":"EF","anos":[8]},{"codigo":"EF08LP13","texto":"Inferir efeitos de sentido decorrentes do uso de recursos de coesão sequencial: conjunções e articuladores textuais.","et":"EF","anos":[8]},{"codigo":"EF08LP14","texto":"Utilizar, ao produzir texto, recursos de coesão sequencial (articuladores) e referencial (léxica e pronominal), construções passivas e impessoais, discurso direto e indireto e outros recursos expressivos adequados ao gênero textual.","et":"EF","anos":[8]},{"codigo":"EF08LP15","texto":"Estabelecer relações entre partes do texto, identificando o antecedente de um pronome relativo ou o referente comum de uma cadeia de substituições lexicais.","et":"EF","anos":[8]},{"codigo":"EF08LP16","texto":"Explicar os efeitos de sentido do uso, em textos, de estratégias de modalização e argumentatividade (sinais de pontuação, adjetivos, substantivos, expressões de grau, verbos e perífrases verbais, advérbios etc.).","et":"EF","anos":[8]},{"codigo":"EF89LP01","texto":"Analisar os interesses que movem o campo jornalístico, os efeitos das novas tecnologias no campo e as condições que fazem da informação uma mercadoria, de forma a poder desenvolver uma atitude crítica frente aos textos jornalísticos.","et":"EF","anos":[8,9]},{"codigo":"EF89LP02","texto":"Analisar diferentes práticas (curtir, compartilhar, comentar, curar etc.) e textos pertencentes a diferentes gêneros da cultura digital (meme, gif, comentário, charge digital etc.) envolvidos no trato com a informação e opinião, de forma a possibilitar uma presença mais crítica e ética nas redes.","et":"EF","anos":[8,9]},{"codigo":"EF89LP03","texto":"Analisar textos de opinião (artigos de opinião, editoriais, cartas de leitores, comentários, posts de blog e de redes sociais, charges, memes, gifs etc.) e posicionar-se de forma crítica e fundamentada, ética e respeitosa frente a fatos e opiniões relacionados a esses textos.","et":"EF","anos":[8,9]},{"codigo":"EF89LP04","texto":"Identificar e avaliar teses/opiniões/posicionamentos explícitos e implícitos, argumentos e contra-argumentos em textos argumentativos do campo (carta de leitor, comentário, artigo de opinião, resenha crítica etc.), posicionando-se frente à questão controversa de forma sustentada.","et":"EF","anos":[8,9]},{"codigo":"EF89LP05","texto":"Analisar o efeito de sentido produzido pelo uso, em textos, de recurso a formas de apropriação textual (paráfrases, citações, discurso direto, indireto ou indireto livre).","et":"EF","anos":[8,9]},{"codigo":"EF89LP06","texto":"Analisar o uso de recursos persuasivos em textos argumentativos diversos (como a elaboração do título, escolhas lexicais, construções metafóricas, a explicitação ou a ocultação de fontes de informação) e seus efeitos de sentido.","et":"EF","anos":[8,9]},{"codigo":"EF89LP07","texto":"Analisar, em notícias, reportagens e peças publicitárias em várias mídias, os efeitos de sentido devidos ao tratamento e à composição dos elementos nas imagens em movimento, à performance, à montagem feita (ritmo, duração e sincronização entre as linguagens – complementaridades, interferências etc.) e ao ritmo, melodia, instrumentos e sampleamentos das músicas e efeitos sonoros.","et":"EF","anos":[8,9]},{"codigo":"EF89LP08","texto":"Planejar reportagem impressa e em outras mídias (rádio ou TV/vídeo, sites), tendo em vista as condições de produção do texto – objetivo, leitores/espectadores, veículos e mídia de circulação etc. – a partir da escolha do fato a ser aprofundado ou do tema a ser focado (de relevância para a turma, escola ou comunidade), do levantamento de dados e informações sobre o fato ou tema – que pode envolver entrevistas com envolvidos ou com especialistas, consultas a fontes diversas, análise de documentos, cobertura de eventos etc. -, do registro dessas informações e dados, da escolha de fotos ou imagens a produzir ou a utilizar etc., da produção de infográficos, quando for o caso, e da organização hipertextual (no caso a publicação em sites ou blogs noticiosos ou mesmo de jornais impressos, por meio de boxes variados).","et":"EF","anos":[8,9]},{"codigo":"EF89LP09","texto":"Produzir reportagem impressa, com título, linha fina (optativa), organização composicional (expositiva, interpretativa e/ou opinativa), progressão temática e uso de recursos linguísticos compatíveis com as escolhas feitas e reportagens multimidiáticas, tendo em vista as condições de produção, as características do gênero, os recursos e mídias disponíveis, sua organização hipertextual e o manejo adequado de recursos de captação e edição de áudio e imagem e adequação à norma-padrão.","et":"EF","anos":[8,9]},{"codigo":"EF89LP10","texto":"Planejar artigos de opinião, tendo em vista as condições de produção do texto – objetivo, leitores/espectadores, veículos e mídia de circulação etc. –, a partir da escolha do tema ou questão a ser discutido(a), da relevância para a turma, escola ou comunidade, do levantamento de dados e informações sobre a questão, de argumentos relacionados a diferentes posicionamentos em jogo, da definição – o que pode envolver consultas a fontes diversas, entrevistas com especialistas, análise de textos, organização esquemática das informações e argumentos – dos (tipos de) argumentos e estratégias que pretende utilizar para convencer os leitores.","et":"EF","anos":[8,9]},{"codigo":"EF89LP11","texto":"Produzir, revisar e editar peças e campanhas publicitárias, envolvendo o uso articulado e complementar de diferentes peças publicitárias: cartaz, banner, indoor, folheto, panfleto, anúncio de jornal/revista, para internet, spot, propaganda de rádio, TV, a partir da escolha da questão/problema/causa significativa para a escola e/ou a comunidade escolar, da definição do público-alvo, das peças que serão produzidas, das estratégias de persuasão e convencimento que serão utilizadas.","et":"EF","anos":[8,9]},{"codigo":"EF89LP12","texto":"Planejar coletivamente a realização de um debate sobre tema previamente definido, de interesse coletivo, com regras acordadas e planejar, em grupo, participação em debate a partir do levantamento de informações e argumentos que possam sustentar o posicionamento a ser defendido (o que pode envolver entrevistas com especialistas, consultas a fontes diversas, o registro das informações e dados obtidos etc.), tendo em vista as condições de produção do debate – perfil dos ouvintes e demais participantes, objetivos do debate, motivações para sua realização, argumentos e estratégias de convencimento mais eficazes etc. e participar de debates regrados, na condição de membro de uma equipe de debatedor, apresentador/mediador, espectador (com ou sem direito a perguntas), e/ou de juiz/avaliador, como forma de compreender o funcionamento do debate, e poder participar de forma convincente, ética, respeitosa e crítica e desenvolver uma atitude de respeito e diálogo para com as ideias divergentes.","et":"EF","anos":[8,9]},{"codigo":"EF89LP13","texto":"Planejar entrevistas orais com pessoas ligadas ao fato noticiado, especialistas etc., como forma de obter dados e informações sobre os fatos cobertos sobre o tema ou questão discutida ou temáticas em estudo, levando em conta o gênero e seu contexto de produção, partindo do levantamento de informações sobre o entrevistado e sobre a temática e da elaboração de um roteiro de perguntas, garantindo a relevância das informações mantidas e a continuidade temática, realizar entrevista e fazer edição em áudio ou vídeo, incluindo uma contextualização inicial e uma fala de encerramento para publicação da entrevista isoladamente ou como parte integrante de reportagem multimidiática, adequando-a a seu contexto de publicação e garantindo a relevância das informações mantidas e a continuidade temática.","et":"EF","anos":[8,9]},{"codigo":"EF89LP14","texto":"Analisar, em textos argumentativos e propositivos, os movimentos argumentativos de sustentação, refutação e negociação e os tipos de argumentos, avaliando a força/tipo dos argumentos utilizados.","et":"EF","anos":[8,9]},{"codigo":"EF89LP15","texto":"Utilizar, nos debates, operadores argumentativos que marcam a defesa de ideia e de diálogo com a tese do outro: concordo, discordo, concordo parcialmente, do meu ponto de vista, na perspectiva aqui assumida etc.","et":"EF","anos":[8,9]},{"codigo":"EF89LP16","texto":"Analisar a modalização realizada em textos noticiosos e argumentativos, por meio das modalidades apreciativas, viabilizadas por classes e estruturas gramaticais como adjetivos, locuções adjetivas, advérbios, locuções adverbiais, orações adjetivas e adverbiais, orações relativas restritivas e explicativas etc., de maneira a perceber a apreciação ideológica sobre os fatos noticiados ou as posições implícitas ou assumidas.","et":"EF","anos":[8,9]},{"codigo":"EF89LP17","texto":"Relacionar textos e documentos legais e normativos de importância universal, nacional ou local que envolvam direitos, em especial, de crianças, adolescentes e jovens – tais como a Declaração dos Direitos Humanos, a Constituição Brasileira, o ECA -, e a regulamentação da organização escolar – por exemplo, regimento escolar -, a seus contextos de produção, reconhecendo e analisando possíveis motivações, finalidades e sua vinculação com experiências humanas e fatos históricos e sociais, como forma de ampliar a compreensão dos direitos e deveres, de fomentar os princípios democráticos e uma atuação pautada pela ética da responsabilidade (o outro tem direito a uma vida digna tanto quanto eu tenho).","et":"EF","anos":[8,9]},{"codigo":"EF89LP18","texto":"Explorar e analisar instâncias e canais de participação disponíveis na escola (conselho de escola, outros colegiados, grêmio livre), na comunidade (associações, coletivos, movimentos, etc.), no munícipio ou no país, incluindo formas de participação digital, como canais e plataformas de participação (como portal e-cidadania), serviços, portais e ferramentas de acompanhamentos do trabalho de políticos e de tramitação de leis, canais de educação política, bem como de propostas e proposições que circulam nesses canais, de forma a participar do debate de ideias e propostas na esfera social e a engajar-se com a busca de soluções para problemas ou questões que envolvam a vida da escola e da comunidade.","et":"EF","anos":[8,9]},{"codigo":"EF89LP19","texto":"Analisar, a partir do contexto de produção, a forma de organização das cartas abertas, abaixo-assinados e petições on-line (identificação dos signatários, explicitação da reivindicação feita, acompanhada ou não de uma breve apresentação da problemática e/ou de justificativas que visam sustentar a reivindicação) e a proposição, discussão e aprovação de propostas políticas ou de soluções para problemas de interesse público, apresentadas ou lidas nos canais digitais de participação, identificando suas marcas linguísticas, como forma de possibilitar a escrita ou subscrição consciente de abaixo-assinados e textos dessa natureza e poder se posicionar de forma crítica e fundamentada frente às propostas.","et":"EF","anos":[8,9]},{"codigo":"EF89LP20","texto":"Comparar propostas políticas e de solução de problemas, identificando o que se pretende fazer/implementar, por que (motivações, justificativas), para que (objetivos, benefícios e consequências esperados), como (ações e passos), quando etc. e a forma de avaliar a eficácia da proposta/solução, contrastando dados e informações de diferentes fontes, identificando coincidências, complementaridades e contradições, de forma a poder compreender e posicionar-se criticamente sobre os dados e informações usados em fundamentação de propostas e analisar a coerência entre os elementos, de forma a tomar decisões fundamentadas.","et":"EF","anos":[8,9]},{"codigo":"EF89LP21","texto":"Realizar enquetes e pesquisas de opinião, de forma a levantar prioridades, problemas a resolver ou propostas que possam contribuir para melhoria da escola ou da comunidade, caracterizar demanda/necessidade, documentando-a de diferentes maneiras por meio de diferentes procedimentos, gêneros e mídias e, quando for o caso, selecionar informações e dados relevantes de fontes pertinentes diversas (sites, impressos, vídeos etc.), avaliando a qualidade e a utilidade dessas fontes, que possam servir de contextualização e fundamentação de propostas, de forma a justificar a proposição de propostas, projetos culturais e ações de intervenção.","et":"EF","anos":[8,9]},{"codigo":"EF89LP22","texto":"Compreender e comparar as diferentes posições e interesses em jogo em uma discussão ou apresentação de propostas, avaliando a validade e força dos argumentos e as consequências do que está sendo proposto e, quando for o caso, formular e negociar propostas de diferentes naturezas relativas a interesses coletivos envolvendo a escola ou comunidade escolar.","et":"EF","anos":[8,9]},{"codigo":"EF89LP23","texto":"Analisar, em textos argumentativos, reivindicatórios e propositivos, os movimentos argumentativos utilizados (sustentação, refutação e negociação), avaliando a força dos argumentos utilizados.","et":"EF","anos":[8,9]},{"codigo":"EF89LP24","texto":"Realizar pesquisa, estabelecendo o recorte das questões, usando fontes abertas e confiáveis.","et":"EF","anos":[8,9]},{"codigo":"EF89LP25","texto":"Divulgar o resultado de pesquisas por meio de apresentações orais, verbetes de enciclopédias colaborativas, reportagens de divulgação científica, vlogs científicos, vídeos de diferentes tipos etc.","et":"EF","anos":[8,9]},{"codigo":"EF89LP26","texto":"Produzir resenhas, a partir das notas e/ou esquemas feitos, com o manejo adequado das vozes envolvidas (do resenhador, do autor da obra e, se for o caso, também dos autores citados na obra resenhada), por meio do uso de paráfrases, marcas do discurso reportado e citações.","et":"EF","anos":[8,9]},{"codigo":"EF89LP27","texto":"Tecer considerações e formular problematizações pertinentes, em momentos oportunos, em situações de aulas, apresentação oral, seminário etc.","et":"EF","anos":[8,9]},{"codigo":"EF89LP28","texto":"Tomar nota de videoaulas, aulas digitais, apresentações multimídias, vídeos de divulgação científica, documentários e afins, identificando, em função dos objetivos, informações principais para apoio ao estudo e realizando, quando necessário, uma síntese final que destaque e reorganize os pontos ou conceitos centrais e suas relações e que, em alguns casos, seja acompanhada de reflexões pessoais, que podem conter dúvidas, questionamentos, considerações etc.","et":"EF","anos":[8,9]},{"codigo":"EF89LP29","texto":"Utilizar e perceber mecanismos de progressão temática, tais como retomadas anafóricas (“que, cujo, onde”, pronomes do caso reto e oblíquos, pronomes demonstrativos, nomes correferentes etc.), catáforas (remetendo para adiante ao invés de retomar o já dito), uso de organizadores textuais, de coesivos etc., e analisar os mecanismos de reformulação e paráfrase utilizados nos textos de divulgação do conhecimento.","et":"EF","anos":[8,9]},{"codigo":"EF89LP30","texto":"Analisar a estrutura de hipertexto e hiperlinks em textos de divulgação científica que circulam na Web e proceder à remissão a conceitos e relações por meio de links.","et":"EF","anos":[8,9]},{"codigo":"EF89LP31","texto":"Analisar e utilizar modalização epistêmica, isto é, modos de indicar uma avaliação sobre o valor de verdade e as condições de verdade de uma proposição, tais como os asseverativos – quando se concorda com (“realmente, evidentemente, naturalmente, efetivamente, claro, certo, lógico, sem dúvida” etc.) ou discorda de (“de jeito nenhum, de forma alguma”) uma ideia; e os quase-asseverativos, que indicam que se considera o conteúdo como quase certo (“talvez, assim, possivelmente, provavelmente, eventualmente”).","et":"EF","anos":[8,9]},{"codigo":"EF89LP32","texto":"Analisar os efeitos de sentido decorrentes do uso de mecanismos de intertextualidade (referências, alusões, retomadas) entre os textos literários, entre esses textos literários e outras manifestações artísticas (cinema, teatro, artes visuais e midiáticas, música), quanto aos temas, personagens, estilos, autores etc., e entre o texto original e paródias, paráfrases, pastiches, trailer honesto, vídeos-minuto, vidding, dentre outros.","et":"EF","anos":[8,9]},{"codigo":"EF89LP33","texto":"Ler, de forma autônoma, e compreender – selecionando procedimentos e estratégias de leitura adequados a diferentes objetivos e levando em conta características dos gêneros e suportes – romances, contos contemporâneos, minicontos, fábulas contemporâneas, romances juvenis, biografias romanceadas, novelas, crônicas visuais, narrativas de ficção científica, narrativas de suspense, poemas de forma livre e fixa (como haicai), poema concreto, ciberpoema, dentre outros, expressando avaliação sobre o texto lido e estabelecendo preferências por gêneros, temas, autores.","et":"EF","anos":[8,9]},{"codigo":"EF89LP34","texto":"Analisar a organização de texto dramático apresentado em teatro, televisão, cinema, identificando e percebendo os sentidos decorrentes dos recursos linguísticos e semióticos que sustentam sua realização como peça teatral, novela, filme etc.","et":"EF","anos":[8,9]},{"codigo":"EF89LP35","texto":"Criar contos ou crônicas (em especial, líricas), crônicas visuais, minicontos, narrativas de aventura e de ficção científica, dentre outros, com temáticas próprias ao gênero, usando os conhecimentos sobre os constituintes estruturais e recursos expressivos típicos dos gêneros narrativos pretendidos, e, no caso de produção em grupo, ferramentas de escrita colaborativa.","et":"EF","anos":[8,9]},{"codigo":"EF89LP36","texto":"Parodiar poemas conhecidos da literatura e criar textos em versos (como poemas concretos, ciberpoemas, haicais, liras, microrroteiros, lambe-lambes e outros tipos de poemas), explorando o uso de recursos sonoros e semânticos (como figuras de linguagem e jogos de palavras) e visuais (como relações entre imagem e texto verbal e distribuição da mancha gráfica), de forma a propiciar diferentes efeitos de sentido.","et":"EF","anos":[8,9]},{"codigo":"EF89LP37","texto":"Analisar os efeitos de sentido do uso de figuras de linguagem como ironia, eufemismo, antítese, aliteração, assonância, dentre outras.","et":"EF","anos":[8,9]},{"codigo":"EF09LP01","texto":"Analisar o fenômeno da disseminação de notícias falsas nas redes sociais e desenvolver estratégias para reconhecê-las, a partir da verificação/avaliação do veículo, fonte, data e local da publicação, autoria, URL, da análise da formatação, da comparação de diferentes fontes, da consulta a sites de curadoria que atestam a fidedignidade do relato dos fatos e denunciam boatos etc.","et":"EF","anos":[9]},{"codigo":"EF09LP02","texto":"Analisar e comentar a cobertura da imprensa sobre fatos de relevância social, comparando diferentes enfoques por meio do uso de ferramentas de curadoria.","et":"EF","anos":[9]},{"codigo":"EF09LP03","texto":"Produzir artigos de opinião, tendo em vista o contexto de produção dado, assumindo posição diante de tema polêmico, argumentando de acordo com a estrutura própria desse tipo de texto e utilizando diferentes tipos de argumentos – de autoridade, comprovação, exemplificação princípio etc.","et":"EF","anos":[9]},{"codigo":"EF09LP04","texto":"Escrever textos corretamente, de acordo com a norma-padrão, com estruturas sintáticas complexas no nível da oração e do período.","et":"EF","anos":[9]},{"codigo":"EF09LP05","texto":"Identificar, em textos lidos e em produções próprias, orações com a estrutura sujeito-verbo de ligação-predicativo.","et":"EF","anos":[9]},{"codigo":"EF09LP06","texto":"Diferenciar, em textos lidos e em produções próprias, o efeito de sentido do uso dos verbos de ligação “ser”, “estar”, “ficar”, “parecer” e “permanecer”.","et":"EF","anos":[9]},{"codigo":"EF09LP07","texto":"Comparar o uso de regência verbal e regência nominal na norma-padrão com seu uso no português brasileiro coloquial oral.","et":"EF","anos":[9]},{"codigo":"EF09LP08","texto":"Identificar, em textos lidos e em produções próprias, a relação que conjunções (e locuções conjuntivas) coordenativas e subordinativas estabelecem entre as orações que conectam.","et":"EF","anos":[9]},{"codigo":"EF09LP09","texto":"Identificar efeitos de sentido do uso de orações adjetivas restritivas e explicativas em um período composto.","et":"EF","anos":[9]},{"codigo":"EF09LP10","texto":"Comparar as regras de colocação pronominal na norma-padrão com o seu uso no português brasileiro coloquial.","et":"EF","anos":[9]},{"codigo":"EF09LP11","texto":"Inferir efeitos de sentido decorrentes do uso de recursos de coesão sequencial (conjunções e articuladores textuais).","et":"EF","anos":[9]},{"codigo":"EF09LP12","texto":"Identificar estrangeirismos, caracterizando-os segundo a conservação, ou não, de sua forma gráfica de origem, avaliando a pertinência, ou não, de seu uso.","et":"EF","anos":[9]},{"codigo":"EM13LP01","texto":"Relacionar o texto, tanto na produção como na leitura/escuta, com suas condições de produção e seu contexto sócio-histórico de circulação (leitor/audiência previstos, objetivos, pontos de vista e perspectivas, papel social do autor, época, gênero do discurso etc.), de forma a ampliar as possibilidades de construção de sentidos e de análise crítica e produzir textos adequados a diferentes situações.","et":"EM"},{"codigo":"EM13LP02","texto":"Estabelecer relações entre as partes do texto, tanto na produção como na leitura/escuta, considerando a construção composicional e o estilo do gênero, usando/reconhecendo adequadamente elementos e recursos coesivos diversos que contribuam para a coerência, a continuidade do texto e sua progressão temática, e organizando informações, tendo em vista as condições de produção e as relações lógico-discursivas envolvidas (causa/efeito ou consequência; tese/argumentos; problema/solução; definição/exemplos etc.).","et":"EM"},{"codigo":"EM13LP03","texto":"Analisar relações de intertextualidade e interdiscursividade que permitam a explicitação de relações dialógicas, a identificação de posicionamentos ou de perspectivas, a compreensão de paráfrases, paródias e estilizações, entre outras possibilidades.","et":"EM"},{"codigo":"EM13LP04","texto":"Estabelecer relações de interdiscursividade e intertextualidade para explicitar, sustentar e conferir consistência a posicionamentos e para construir e corroborar explicações e relatos, fazendo uso de citações e paráfrases devidamente marcadas.","et":"EM"},{"codigo":"EM13LP05","texto":"Analisar, em textos argumentativos, os posicionamentos assumidos, os movimentos argumentativos (sustentação, refutação/contra-argumentação e negociação) e os argumentos utilizados para sustentá-los, para avaliar sua força e eficácia, e posicionar-se criticamente diante da questão discutida e/ou dos argumentos utilizados, recorrendo aos mecanismos linguísticos necessários.","et":"EM"},{"codigo":"EM13LP06","texto":"Analisar efeitos de sentido decorrentes de usos expressivos da linguagem, da escolha de determinadas palavras ou expressões e da ordenação, combinação e contraposição de palavras, dentre outros, para ampliar as possibilidades de construção de sentidos e de uso crítico da língua.","et":"EM"},{"codigo":"EM13LP07","texto":"Analisar, em textos de diferentes gêneros, marcas que expressam a posição do enunciador frente àquilo que é dito: uso de diferentes modalidades (epistêmica, deôntica e apreciativa) e de diferentes recursos gramaticais que operam como modalizadores (verbos modais, tempos e modos verbais, expressões modais, adjetivos, locuções ou orações adjetivas, advérbios, locuções ou orações adverbiais, entonação etc.), uso de estratégias de impessoalização (uso de terceira pessoa e de voz passiva etc.), com vistas ao incremento da compreensão e da criticidade e ao manejo adequado desses elementos nos textos produzidos, considerando os contextos de produção.","et":"EM"},{"codigo":"EM13LP08","texto":"Analisar elementos e aspectos da sintaxe do português, como a ordem dos constituintes da sentença (e os efeito que causam sua inversão), a estrutura dos sintagmas, as categorias sintáticas, os processos de coordenação e subordinação (e os efeitos de seus usos) e a sintaxe de concordância e de regência, de modo a potencializar os processos de compreensão e produção de textos e a possibilitar escolhas adequadas à situação comunicativa.","et":"EM"},{"codigo":"EM13LP09","texto":"Comparar o tratamento dado pela gramática tradicional e pelas gramáticas de uso contemporâneas em relação a diferentes tópicos gramaticais, de forma a perceber as diferenças de abordagem e o fenômeno da variação linguística e analisar motivações que levam ao predomínio do ensino da norma-padrão na escola.","et":"EM"},{"codigo":"EM13LP10","texto":"Analisar o fenômeno da variação linguística, em seus diferentes níveis (variações fonético-fonológica, lexical, sintática, semântica e estilístico-pragmática) e em suas diferentes dimensões (regional, histórica, social, situacional, ocupacional, etária etc.), de forma a ampliar a compreensão sobre a natureza viva e dinâmica da língua e sobre o fenômeno da constituição de variedades linguísticas de prestígio e estigmatizadas, e a fundamentar o respeito às variedades linguísticas e o combate a preconceitos linguísticos.","et":"EM"},{"codigo":"EM13LP11","texto":"Fazer curadoria de informação, tendo em vista diferentes propósitos e projetos discursivos.","et":"EM"},{"codigo":"EM13LP12","texto":"Selecionar informações, dados e argumentos em fontes confiáveis, impressas e digitais, e utilizá-los de forma referenciada, para que o texto a ser produzido tenha um nível de aprofundamento adequado (para além do senso comum) e contemple a sustentação das posições defendidas.","et":"EM"},{"codigo":"EM13LP13","texto":"Analisar, a partir de referências contextuais, estéticas e culturais, efeitos de sentido decorrentes de escolhas de elementos sonoros (volume, timbre, intensidade, pausas, ritmo, efeitos sonoros, sincronização etc.) e de suas relações com o verbal, levando-os em conta na produção de áudios, para ampliar as possibilidades de construção de sentidos e de apreciação.","et":"EM"},{"codigo":"EM13LP14","texto":"Analisar, a partir de referências contextuais, estéticas e culturais, efeitos de sentido decorrentes de escolhas e composição das imagens (enquadramento, ângulo/vetor, foco/profundidade de campo, iluminação, cor, linhas, formas etc.) e de sua sequenciação (disposição e transição, movimentos de câmera, remix, entre outros), das performances (movimentos do corpo, gestos, ocupação do espaço cênico), dos elementos sonoros (entonação, trilha sonora, sampleamento etc.) e das relações desses elementos com o verbal, levando em conta esses efeitos nas produções de imagens e vídeos, para ampliar as possibilidades de construção de sentidos e de apreciação.","et":"EM"},{"codigo":"EM13LP15","texto":"Planejar, produzir, revisar, editar, reescrever e avaliar textos escritos e multissemióticos, considerando sua adequação às condições de produção do texto, no que diz respeito ao lugar social a ser assumido e à imagem que se pretende passar a respeito de si mesmo, ao leitor pretendido, ao veículo e mídia em que o texto ou produção cultural vai circular, ao contexto imediato e sócio-histórico mais geral, ao gênero textual em questão e suas regularidades, à variedade linguística apropriada a esse contexto e ao uso do conhecimento dos aspectos notacionais (ortografia padrão, pontuação adequada, mecanismos de concordância nominal e verbal, regência verbal etc.), sempre que o contexto o exigir.","et":"EM"},{"codigo":"EM13LP16","texto":"Produzir e analisar textos orais, considerando sua adequação aos contextos de produção, à forma composicional e ao estilo do gênero em questão, à clareza, à progressão temática e à variedade linguística empregada, como também aos elementos relacionados à fala (modulação de voz, entonação, ritmo, altura e intensidade, respiração etc.) e à cinestesia (postura corporal, movimentos e gestualidade significativa, expressão facial, contato de olho com plateia etc.).","et":"EM"},{"codigo":"EM13LP17","texto":"Elaborar roteiros para a produção de vídeos variados (vlog, videoclipe, videominuto, documentário etc.), apresentações teatrais, narrativas multimídia e transmídia, podcasts, playlists comentadas etc., para ampliar as possibilidades de produção de sentidos e engajar-se em práticas autorais e coletivas.","et":"EM"},{"codigo":"EM13LP18","texto":"Utilizar softwares de edição de textos, fotos, vídeos e áudio, além de ferramentas e ambientes colaborativos para criar textos e produções multissemióticas com finalidades diversas, explorando os recursos e efeitos disponíveis e apropriando-se de práticas colaborativas de escrita, de construção coletiva do conhecimento e de desenvolvimento de projetos.","et":"EM"},{"codigo":"EM13LP19","texto":"Apresentar-se por meio de textos multimodais diversos (perfis variados, gifs biográficos, biodata, currículo web, videocurrículo etc.) e de ferramentas digitais (ferramenta de gif, wiki, site etc.), para falar de si mesmo de formas variadas, considerando diferentes situações e objetivos.","et":"EM"},{"codigo":"EM13LP20","texto":"Compartilhar gostos, interesses, práticas culturais, temas/ problemas/questões que despertam maior interesse ou preocupação, respeitando e valorizando diferenças, como forma de identificar afinidades e interesses comuns, como também de organizar e/ou participar de grupos, clubes, oficinas e afins.","et":"EM"},{"codigo":"EM13LP21","texto":"Produzir, de forma colaborativa, e socializar playlists comentadas de preferências culturais e de entretenimento, revistas culturais, fanzines, e-zines ou publicações afins que divulguem, comentem e avaliem músicas, games, séries, filmes, quadrinhos, livros, peças, exposições, espetáculos de dança etc., de forma a compartilhar gostos, identificar afinidades, fomentar comunidades etc.","et":"EM"},{"codigo":"EM13LP22","texto":"Construir e/ou atualizar, de forma colaborativa, registros dinâmicos (mapas, wiki etc.) de profissões e ocupações de seu interesse (áreas de atuação, dados sobre formação, fazeres, produções, depoimentos de profissionais etc.) que possibilitem vislumbrar trajetórias pessoais e profissionais.","et":"EM"},{"codigo":"EM13LP23","texto":"Analisar criticamente o histórico e o discurso político de candidatos, propagandas políticas, políticas públicas, programas e propostas de governo, de forma a participar do debate político e tomar decisões conscientes e fundamentadas.","et":"EM"},{"codigo":"EM13LP24","texto":"Analisar formas não institucionalizadas de participação social, sobretudo as vinculadas a manifestações artísticas, produções culturais, intervenções urbanas e formas de expressão típica das culturas juvenis que pretendam expor uma problemática ou promover uma reflexão/ação, posicionando-se em relação a essas produções e manifestações.","et":"EM"},{"codigo":"EM13LP25","texto":"Participar de reuniões na escola (conselho de escola e de classe, grêmio livre etc.), agremiações, coletivos ou movimentos, entre outros, em debates, assembleias, fóruns de discussão etc., exercitando a escuta atenta, respeitando seu turno e tempo de fala, posicionando-se de forma fundamentada, respeitosa e ética diante da apresentação de propostas e defesas de opiniões, usando estratégias linguísticas típicas de negociação e de apoio e/ou de consideração do discurso do outro (como solicitar esclarecimento, detalhamento, fazer referência direta ou retomar a fala do outro, parafraseando-a para endossá-la, enfatizá-la, complementá-la ou enfraquecê-la), considerando propostas alternativas e reformulando seu posicionamento, quando for caso, com vistas ao entendimento e ao bem comum.","et":"EM"},{"codigo":"EM13LP26","texto":"Relacionar textos e documentos legais e normativos de âmbito universal, nacional, local ou escolar que envolvam a definição de direitos e deveres - em especial, os voltados a adolescentes e jovens - aos seus contextos de produção, identificando ou inferindo possíveis motivações e finalidades, como forma de ampliar a compreensão desses direitos e deveres.","et":"EM"},{"codigo":"EM13LP27","texto":"Engajar-se na busca de solução para problemas que envolvam a coletividade, denunciando o desrespeito a direitos, organizando e/ou participando de discussões, campanhas e debates, produzindo textos reivindicatórios, normativos, entre outras possibilidades, como forma de fomentar os princípios democráticos e uma atuação pautada pela ética da responsabilidade, pelo consumo consciente e pela consciência socioambiental.","et":"EM"},{"codigo":"EM13LP28","texto":"Organizar situações de estudo e utilizar procedimentos e estratégias de leitura adequados aos objetivos e à natureza do conhecimento em questão.","et":"EM"},{"codigo":"EM13LP29","texto":"Resumir e resenhar textos, por meio do uso de paráfrases, de marcas do discurso reportado e de citações, para uso em textos de divulgação de estudos e pesquisas.","et":"EM"},{"codigo":"EM13LP30","texto":"Realizar pesquisas de diferentes tipos (bibliográfica, de campo, experimento científico, levantamento de dados etc.), usando fontes abertas e confiáveis, registrando o processo e comunicando os resultados, tendo em vista os objetivos pretendidos e demais elementos do contexto de produção, como forma de compreender como o conhecimento científico é produzido e apropriar-se dos procedimentos e dos gêneros textuais envolvidos na realização de pesquisas.","et":"EM"},{"codigo":"EM13LP31","texto":"Compreender criticamente textos de divulgação científica orais, escritos e multissemióticos de diferentes áreas do conhecimento, identificando sua organização tópica e a hierarquização das informações, identificando e descartando fontes não confiáveis e problematizando enfoques tendenciosos ou superficiais.","et":"EM"},{"codigo":"EM13LP32","texto":"Selecionar informações e dados necessários para uma dada pesquisa (sem excedê-los) em diferentes fontes (orais, impressas, digitais etc.) e comparar autonomamente esses conteúdos, levando em conta seus contextos de produção, referências e índices de confiabilidade, e percebendo coincidências, complementaridades, contradições, erros ou imprecisões conceituais e de dados, de forma a compreender e posicionar-se criticamente sobre esses conteúdos e estabelecer recortes precisos.","et":"EM"},{"codigo":"EM13LP33","texto":"Selecionar, elaborar e utilizar instrumentos de coleta de dados e informações (questionários, enquetes, mapeamentos, opinários) e de tratamento e análise dos conteúdos obtidos, que atendam adequadamente a diferentes objetivos de pesquisa.","et":"EM"},{"codigo":"EM13LP34","texto":"Produzir textos para a divulgação do conhecimento e de resultados de levantamentos e pesquisas - texto monográfico, ensaio, artigo de divulgação científica, verbete de enciclopédia (colaborativa ou não), infográfico (estático ou animado), relato de experimento, relatório, relatório multimidiático de campo, reportagem científica, podcast ou vlog científico, apresentações orais, seminários, comunicações em mesas redondas, mapas dinâmicos etc. -, considerando o contexto de produção e utilizando os conhecimentos sobre os gêneros de divulgação científica, de forma a engajar-se em processos significativos de socialização e divulgação do conhecimento.","et":"EM"},{"codigo":"EM13LP35","texto":"Utilizar adequadamente ferramentas de apoio a apresentações orais, escolhendo e usando tipos e tamanhos de fontes que permitam boa visualização, topicalizando e/ou organizando o conteúdo em itens, inserindo de forma adequada imagens, gráficos, tabelas, formas e elementos gráficos, dimensionando a quantidade de texto e imagem por slide e usando, de forma harmônica, recursos (efeitos de transição, slides mestres, layouts personalizados, gravação de áudios em slides etc.).","et":"EM"},{"codigo":"EM13LP36","texto":"Analisar os interesses que movem o campo jornalístico, os impactos das novas tecnologias digitais de informação e comunicação e da Web 2.0 no campo e as condições que fazem da informação uma mercadoria e da checagem de informação uma prática (e um serviço) essencial, adotando atitude analítica e crítica diante dos textos jornalísticos.","et":"EM"},{"codigo":"EM13LP37","texto":"Conhecer e analisar diferentes projetos editorias - institucionais, privados, públicos, financiados, independentes etc. -, de forma a ampliar o repertório de escolhas possíveis de fontes de informação e opinião, reconhecendo o papel da mídia plural para a consolidação da democracia.","et":"EM"},{"codigo":"EM13LP38","texto":"Analisar os diferentes graus de parcialidade/imparcialidade (no limite, a não neutralidade) em textos noticiosos, comparando relatos de diferentes fontes e analisando o recorte feito de fatos/dados e os efeitos de sentido provocados pelas escolhas realizadas pelo autor do texto, de forma a manter uma atitude crítica diante dos textos jornalísticos e tornar-se consciente das escolhas feitas como produtor.","et":"EM"},{"codigo":"EM13LP39","texto":"Usar procedimentos de checagem de fatos noticiados e fotos publicadas (verificar/avaliar veículo, fonte, data e local da publicação, autoria, URL, formatação; comparar diferentes fontes; consultar ferramentas e sites checadores etc.), de forma a combater a proliferação de notícias falsas (fake news).","et":"EM"},{"codigo":"EM13LP40","texto":"Analisar o fenômeno da pós-verdade - discutindo as condições e os mecanismos de disseminação de fake news e também exemplos, causas e consequências desse fenômeno e da prevalência de crenças e opiniões sobre fatos -, de forma a adotar atitude crítica em relação ao fenômeno e desenvolver uma postura flexível que permita rever crenças e opiniões quando fatos apurados as contradisserem.","et":"EM"},{"codigo":"EM13LP41","texto":"Analisar os processos humanos e automáticos de curadoria que operam nas redes sociais e outros domínios da internet, comparando os feeds de diferentes páginas de redes sociais e discutindo os efeitos desses modelos de curadoria, de forma a ampliar as possibilidades de trato com o diferente e minimizar o efeito bolha e a manipulação de terceiros.","et":"EM"},{"codigo":"EM13LP42","texto":"Acompanhar, analisar e discutir a cobertura da mídia diante de acontecimentos e questões de relevância social, local e global, comparando diferentes enfoques e perspectivas, por meio do uso de ferramentas de curadoria (como agregadores de conteúdo) e da consulta a serviços e fontes de checagem e curadoria de informação, de forma a aprofundar o entendimento sobre um determinado fato ou questão, identificar o enfoque preponderante da mídia e manter-se implicado, de forma crítica, com os fatos e as questões que afetam a coletividade.","et":"EM"},{"codigo":"EM13LP43","texto":"Atuar de forma fundamentada, ética e crítica na produção e no compartilhamento de comentários, textos noticiosos e de opinião, memes, gifs, remixes variados etc. em redes sociais ou outros ambientes digitais.","et":"EM"},{"codigo":"EM13LP44","texto":"Analisar formas contemporâneas de publicidade em contexto digital (advergame, anúncios em vídeos, social advertising, unboxing, narrativa mercadológica, entre outras), e peças de campanhas publicitárias e políticas (cartazes, folhetos, anúncios, propagandas em diferentes mídias, spots, jingles etc.), identificando valores e representações de situações, grupos e configurações sociais veiculadas, desconstruindo estereótipos, destacando estratégias de engajamento e viralização e explicando os mecanismos de persuasão utilizados e os efeitos de sentido provocados pelas escolhas feitas em termos de elementos e recursos linguístico-discursivos, imagéticos, sonoros, gestuais e espaciais, entre outros.","et":"EM"},{"codigo":"EM13LP45","texto":"Analisar, discutir, produzir e socializar, tendo em vista temas e acontecimentos de interesse local ou global, notícias, fotodenúncias, fotorreportagens, reportagens multimidiáticas, documentários, infográficos, podcasts noticiosos, artigos de opinião, críticas da mídia, vlogs de opinião, textos de apresentação e apreciação de produções culturais (resenhas, ensaios etc.) e outros gêneros próprios das formas de expressão das culturas juvenis (vlogs e podcasts culturais, gameplay etc.), em várias mídias, vivenciando de forma significativa o papel de repórter, analista, crítico, editorialista ou articulista, leitor, vlogueiro e booktuber, entre outros.","et":"EM"},{"codigo":"EM13LP46","texto":"Compartilhar sentidos construídos na leitura/escuta de textos literários, percebendo diferenças e eventuais tensões entre as formas pessoais e as coletivas de apreensão desses textos, para exercitar o diálogo cultural e aguçar a perspectiva crítica.","et":"EM"},{"codigo":"EM13LP47","texto":"Participar de eventos (saraus, competições orais, audições, mostras, festivais, feiras culturais e literárias, rodas e clubes de leitura, cooperativas culturais, jograis, repentes, slams etc.), inclusive para socializar obras da própria autoria (poemas, contos e suas variedades, roteiros e microrroteiros, videominutos, playlists comentadas de música etc.) e/ou interpretar obras de outros, inserindo-se nas diferentes práticas culturais de seu tempo.","et":"EM"},{"codigo":"EM13LP48","texto":"Identificar assimilações, rupturas e permanências no processo de constituição da literatura brasileira e ao longo de sua trajetória, por meio da leitura e análise de obras fundamentais do cânone ocidental, em especial da literatura portuguesa, para perceber a historicidade de matrizes e procedimentos estéticos.","et":"EM"},{"codigo":"EM13LP49","texto":"Perceber as peculiaridades estruturais e estilísticas de diferentes gêneros literários (a apreensão pessoal do cotidiano nas crônicas, a manifestação livre e subjetiva do eu lírico diante do mundo nos poemas, a múltipla perspectiva da vida humana e social dos romances, a dimensão política e social de textos da literatura marginal e da periferia etc.) para experimentar os diferentes ângulos de apreensão do indivíduo e do mundo pela literatura.","et":"EM"},{"codigo":"EM13LP50","texto":"Analisar relações intertextuais e interdiscursivas entre obras de diferentes autores e gêneros literários de um mesmo momento histórico e de momentos históricos diversos, explorando os modos como a literatura e as artes em geral se constituem, dialogam e se retroalimentam.","et":"EM"},{"codigo":"EM13LP51","texto":"Selecionar obras do repertório artístico-literário contemporâneo à disposição segundo suas predileções, de modo a constituir um acervo pessoal e dele se apropriar para se inserir e intervir com autonomia e criticidade no meio cultural.","et":"EM"},{"codigo":"EM13LP52","texto":"Analisar obras significativas das literaturas brasileiras e de outros países e povos, em especial a portuguesa, a indígena, a africana e a latino-americana, com base em ferramentas da crítica literária (estrutura da composição, estilo, aspectos discursivos) ou outros critérios relacionados a diferentes matrizes culturais, considerando o contexto de produção (visões de mundo, diálogos com outros textos, inserções em movimentos estéticos e culturais etc.) e o modo como dialogam com o presente.","et":"EM"},{"codigo":"EM13LP53","texto":"Produzir apresentações e comentários apreciativos e críticos sobre livros, filmes, discos, canções, espetáculos de teatro e dança, exposições etc. (resenhas, vlogs e podcasts literários e artísticos, playlists comentadas, fanzines, e-zines etc.).","et":"EM"},{"codigo":"EM13LP54","texto":"Criar obras autorais, em diferentes gêneros e mídias - mediante seleção e apropriação de recursos textuais e expressivos do repertório artístico -, e/ou produções derivadas (paródias, estilizações, fanfics, fanclipes etc.), como forma de dialogar crítica e/ou subjetivamente com o texto literário.","et":"EM"}],"Arte":[{"codigo":"EF15AR01","texto":"Identificar e apreciar formas distintas das artes visuais tradicionais e contemporâneas, cultivando a percepção, o imaginário, a capacidade de simbolizar e o repertório imagético.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR02","texto":"Explorar e reconhecer elementos constitutivos das artes visuais (ponto, linha, forma, cor, espaço, movimento etc.).","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR03","texto":"Reconhecer e analisar a influência de distintas matrizes estéticas e culturais das artes visuais nas manifestações artísticas das culturas locais, regionais e nacionais.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR04","texto":"Experimentar diferentes formas de expressão artística (desenho, pintura, colagem, quadrinhos, dobradura, escultura, modelagem, instalação, vídeo, fotografia etc.), fazendo uso sustentável de materiais, instrumentos, recursos e técnicas convencionais e não convencionais.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR05","texto":"Experimentar a criação em artes visuais de modo individual, coletivo e colaborativo, explorando diferentes espaços da escola e da comunidade.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR06","texto":"Dialogar sobre a sua criação e as dos colegas, para alcançar sentidos plurais.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR07","texto":"Reconhecer algumas categorias do sistema das artes visuais (museus, galerias, instituições, artistas, artesãos, curadores etc.).","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR08","texto":"Experimentar e apreciar formas distintas de manifestações da dança presentes em diferentes contextos, cultivando a percepção, o imaginário, a capacidade de simbolizar e o repertório corporal.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR09","texto":"Estabelecer relações entre as partes do corpo e destas com o todo corporal na construção do movimento dançado.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR10","texto":"Experimentar diferentes formas de orientação no espaço (deslocamentos, planos, direções, caminhos etc.) e ritmos de movimento (lento, moderado e rápido) na construção do movimento dançado.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR11","texto":"Criar e improvisar movimentos dançados de modo individual, coletivo e colaborativo, considerando os aspectos estruturais, dinâmicos e expressivos dos elementos constitutivos do movimento, com base nos códigos de dança.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR12","texto":"Discutir, com respeito e sem preconceito, as experiências pessoais e coletivas em dança vivenciadas na escola, como fonte para a construção de vocabulários e repertórios próprios.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR13","texto":"Identificar e apreciar criticamente diversas formas e gêneros de expressão musical, reconhecendo e analisando os usos e as funções da música em diversos contextos de circulação, em especial, aqueles da vida cotidiana.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR14","texto":"Perceber e explorar os elementos constitutivos da música (altura, intensidade, timbre, melodia, ritmo etc.), por meio de jogos, brincadeiras, canções e práticas diversas de composição/criação, execução e apreciação musical.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR15","texto":"Explorar fontes sonoras diversas, como as existentes no próprio corpo (palmas, voz, percussão corporal), na natureza e em objetos cotidianos, reconhecendo os elementos constitutivos da música e as características de instrumentos musicais variados.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR16","texto":"Explorar diferentes formas de registro musical não convencional (representação gráfica de sons, partituras criativas etc.), bem como procedimentos e técnicas de registro em áudio e audiovisual, e reconhecer a notação musical convencional.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR17","texto":"Experimentar improvisações, composições e sonorização de histórias, entre outros, utilizando vozes, sons corporais e/ou instrumentos musicais convencionais ou não convencionais, de modo individual, coletivo e colaborativo.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR18","texto":"Reconhecer e apreciar formas distintas de manifestações do teatro presentes em diferentes contextos, aprendendo a ver e a ouvir histórias dramatizadas e cultivando a percepção, o imaginário, a capacidade de simbolizar e o repertório ficcional.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR19","texto":"Descobrir teatralidades na vida cotidiana, identificando elementos teatrais (variadas entonações de voz, diferentes fisicalidades, diversidade de personagens e narrativas etc.).","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR20","texto":"Experimentar o trabalho colaborativo, coletivo e autoral em improvisações teatrais e processos narrativos criativos em teatro, explorando desde a teatralidade dos gestos e das ações do cotidiano até elementos de diferentes matrizes estéticas e culturais.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR21","texto":"Exercitar a imitação e o faz de conta, ressignificando objetos e fatos e experimentando-se no lugar do outro, ao compor e encenar acontecimentos cênicos, por meio de músicas, imagens, textos ou outros pontos de partida, de forma intencional e reflexiva.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR22","texto":"Experimentar possibilidades criativas de movimento e de voz na criação de um personagem teatral, discutindo estereótipos.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR23","texto":"Reconhecer e experimentar, em projetos temáticos, as relações processuais entre diversas linguagens artísticas.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR24","texto":"Caracterizar e experimentar brinquedos, brincadeiras, jogos, danças, canções e histórias de diferentes matrizes estéticas e culturais.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR25","texto":"Conhecer e valorizar o patrimônio cultural, material e imaterial, de culturas diversas, em especial a brasileira, incluindo-se suas matrizes indígenas, africanas e europeias, de diferentes épocas, favorecendo a construção de vocabulário e repertório relativos às diferentes linguagens artísticas.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF15AR26","texto":"Explorar diferentes tecnologias e recursos digitais (multimeios, animações, jogos eletrônicos, gravações em áudio e vídeo, fotografia, softwares etc.) nos processos de criação artística.","et":"EF","anos":[1,2,3,4,5]},{"codigo":"EF69AR01","texto":"Pesquisar, apreciar e analisar formas distintas das artes visuais tradicionais e contemporâneas, em obras de artistas brasileiros e estrangeiros de diferentes épocas e em diferentes matrizes estéticas e culturais, de modo a ampliar a experiência com diferentes contextos e práticas artístico-visuais e cultivar a percepção, o imaginário, a capacidade de simbolizar e o repertório imagético.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR02","texto":"Pesquisar e analisar diferentes estilos visuais, contextualizando-os no tempo e no espaço.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR03","texto":"Analisar situações nas quais as linguagens das artes visuais se integram às linguagens audiovisuais (cinema, animações, vídeos etc.), gráficas (capas de livros, ilustrações de textos diversos etc.), cenográficas, coreográficas, musicais etc.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR04","texto":"Analisar os elementos constitutivos das artes visuais (ponto, linha, forma, direção, cor, tom, escala, dimensão, espaço, movimento etc.) na apreciação de diferentes produções artísticas.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR05","texto":"Experimentar e analisar diferentes formas de expressão artística (desenho, pintura, colagem, quadrinhos, dobradura, escultura, modelagem, instalação, vídeo, fotografia, performance etc.).","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR06","texto":"Desenvolver processos de criação em artes visuais, com base em temas ou interesses artísticos, de modo individual, coletivo e colaborativo, fazendo uso de materiais, instrumentos e recursos convencionais, alternativos e digitais.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR07","texto":"Dialogar com princípios conceituais, proposições temáticas, repertórios imagéticos e processos de criação nas suas produções visuais.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR08","texto":"Diferenciar as categorias de artista, artesão, produtor cultural, curador, designer, entre outras, estabelecendo relações entre os profissionais do sistema das artes visuais.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR09","texto":"Pesquisar e analisar diferentes formas de expressão, representação e encenação da dança, reconhecendo e apreciando composições de dança de artistas e grupos brasileiros e estrangeiros de diferentes épocas.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR10","texto":"Explorar elementos constitutivos do movimento cotidiano e do movimento dançado, abordando, criticamente, o desenvolvimento das formas da dança em sua história tradicional e contemporânea.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR11","texto":"Experimentar e analisar os fatores de movimento (tempo, peso, fluência e espaço) como elementos que, combinados, geram as ações corporais e o movimento dançado.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR12","texto":"Investigar e experimentar procedimentos de improvisação e criação do movimento como fonte para a construção de vocabulários e repertórios próprios.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR13","texto":"Investigar brincadeiras, jogos, danças coletivas e outras práticas de dança de diferentes matrizes estéticas e culturais como referência para a criação e a composição de danças autorais, individualmente e em grupo.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR14","texto":"Analisar e experimentar diferentes elementos (figurino, iluminação, cenário, trilha sonora etc.) e espaços (convencionais e não convencionais) para composição cênica e apresentação coreográfica.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR15","texto":"Discutir as experiências pessoais e coletivas em dança vivenciadas na escola e em outros contextos, problematizando estereótipos e preconceitos.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR16","texto":"Analisar criticamente, por meio da apreciação musical, usos e funções da música em seus contextos de produção e circulação, relacionando as práticas musicais às diferentes dimensões da vida social, cultural, política, histórica, econômica, estética e ética.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR17","texto":"Explorar e analisar, criticamente, diferentes meios e equipamentos culturais de circulação da música e do conhecimento musical.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR18","texto":"Reconhecer e apreciar o papel de músicos e grupos de música brasileiros e estrangeiros que contribuíram para o desenvolvimento de formas e gêneros musicais.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR19","texto":"Identificar e analisar diferentes estilos musicais, contextualizando-os no tempo e no espaço, de modo a aprimorar a capacidade de apreciação da estética musical.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR20","texto":"Explorar e analisar elementos constitutivos da música (altura, intensidade, timbre, melodia, ritmo etc.), por meio de recursos tecnológicos (games e plataformas digitais), jogos, canções e práticas diversas de composição/criação, execução e apreciação musicais.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR21","texto":"Explorar e analisar fontes e materiais sonoros em práticas de composição/criação, execução e apreciação musical, reconhecendo timbres e características de instrumentos musicais diversos.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR22","texto":"Explorar e identificar diferentes formas de registro musical (notação musical tradicional, partituras criativas e procedimentos da música contemporânea), bem como procedimentos e técnicas de registro em áudio e audiovisual.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR23","texto":"Explorar e criar improvisações, composições, arranjos, jingles, trilhas sonoras, entre outros, utilizando vozes, sons corporais e/ou instrumentos acústicos ou eletrônicos, convencionais ou não convencionais, expressando ideias musicais de maneira individual, coletiva e colaborativa.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR24","texto":"Reconhecer e apreciar artistas e grupos de teatro brasileiros e estrangeiros de diferentes épocas, investigando os modos de criação, produção, divulgação, circulação e organização da atuação profissional em teatro.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR25","texto":"Identificar e analisar diferentes estilos cênicos, contextualizando-os no tempo e no espaço de modo a aprimorar a capacidade de apreciação da estética teatral.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR26","texto":"Explorar diferentes elementos envolvidos na composição dos acontecimentos cênicos (figurinos, adereços, cenário, iluminação e sonoplastia) e reconhecer seus vocabulários.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR27","texto":"Pesquisar e criar formas de dramaturgias e espaços cênicos para o acontecimento teatral, em diálogo com o teatro contemporâneo.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR28","texto":"Investigar e experimentar diferentes funções teatrais e discutir os limites e desafios do trabalho artístico coletivo e colaborativo.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR29","texto":"Experimentar a gestualidade e as construções corporais e vocais de maneira imaginativa na improvisação teatral e no jogo cênico.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR30","texto":"Compor improvisações e acontecimentos cênicos com base em textos dramáticos ou outros estímulos (música, imagens, objetos etc.), caracterizando personagens (com figurinos e adereços), cenário, iluminação e sonoplastia e considerando a relação com o espectador.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR31","texto":"Relacionar as práticas artísticas às diferentes dimensões da vida social, cultural, política, histórica, econômica, estética e ética.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR32","texto":"Analisar e explorar, em projetos temáticos, as relações processuais entre diversas linguagens artísticas.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR33","texto":"Analisar aspectos históricos, sociais e políticos da produção artística, problematizando as narrativas eurocêntricas e as diversas categorizações da arte (arte, artesanato, folclore, design etc.).","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR34","texto":"Analisar e valorizar o patrimônio cultural, material e imaterial, de culturas diversas, em especial a brasileira, incluindo suas matrizes indígenas, africanas e europeias, de diferentes épocas, e favorecendo a construção de vocabulário e repertório relativos às diferentes linguagens artísticas.","et":"EF","anos":[6,7,8,9]},{"codigo":"EF69AR35","texto":"Identificar e manipular diferentes tecnologias e recursos digitais para acessar, apreciar, produzir, registrar e compartilhar práticas e repertórios artísticos, de modo reflexivo, ético e responsável.","et":"EF","anos":[6,7,8,9]},{"codigo":"EM13LGG101","texto":"Compreender e analisar processos de produção e circulação de discursos, nas diferentes linguagens, para fazer escolhas fundamentadas em função de interesses pessoais e coletivos.","et":"EM"},{"codigo":"EM13LGG102","texto":"Analisar visões de mundo, conflitos de interesse, preconceitos e ideologias presentes nos discursos veiculados nas diferentes mídias, ampliando suas possibilidades de explicação, interpretação e intervenção crítica da/na realidade.","et":"EM"},{"codigo":"EM13LGG103","texto":"Analisar o funcionamento das linguagens, para interpretar e produzir criticamente discursos em textos de diversas semioses (visuais, verbais, sonoras, gestuais).","et":"EM"},{"codigo":"EM13LGG104","texto":"Utilizar as diferentes linguagens, levando em conta seus funcionamentos, para a compreensão e produção de textos e discursos em diversos campos de atuação social.","et":"EM"},{"codigo":"EM13LGG105","texto":"Analisar e experimentar diversos processos de remidiação de produções multissemióticas, multimídia e transmídia, desenvolvendo diferentes modos de participação e intervenção social.","et":"EM"},{"codigo":"EM13LGG201","texto":"Utilizar as diversas linguagens (artísticas, corporais e verbais) em diferentes contextos, valorizando-as como fenômeno social, cultural, histórico, variável, heterogêneo e sensível aos contextos de uso.","et":"EM"},{"codigo":"EM13LGG202","texto":"Analisar interesses, relações de poder e perspectivas de mundo nos discursos das diversas práticas de linguagem (artísticas, corporais e verbais), compreendendo criticamente o modo como circulam, constituem-se e (re)produzem significação e ideologias.","et":"EM"},{"codigo":"EM13LGG203","texto":"Analisar os diálogos e os processos de disputa por legitimidade nas práticas de linguagem e em suas produções (artísticas, corporais e verbais).","et":"EM"},{"codigo":"EM13LGG204","texto":"Dialogar e produzir entendimento mútuo, nas diversas linguagens (artísticas, corporais e verbais), com vistas ao interesse comum pautado em princípios e valores de equidade assentados na democracia e nos Direitos Humanos.","et":"EM"},{"codigo":"EM13LGG301","texto":"Participar de processos de produção individual e colaborativa em diferentes linguagens (artísticas, corporais e verbais), levando em conta suas formas e seus funcionamentos, para produzir sentidos em diferentes contextos.","et":"EM"},{"codigo":"EM13LGG302","texto":"Posicionar-se criticamente diante de diversas visões de mundo presentes nos discursos em diferentes linguagens, levando em conta seus contextos de produção e de circulação.","et":"EM"},{"codigo":"EM13LGG303","texto":"Debater questões polêmicas de relevância social, analisando diferentes argumentos e opiniões, para formular, negociar e sustentar posições, frente à análise de perspectivas distintas.","et":"EM"},{"codigo":"EM13LGG304","texto":"Formular propostas, intervir e tomar decisões que levem em conta o bem comum e os Direitos Humanos, a consciência socioambiental e o consumo responsável em âmbito local, regional e global.","et":"EM"},{"codigo":"EM13LGG305","texto":"Mapear e criar, por meio de práticas de linguagem, possibilidades de atuação social, política, artística e cultural para enfrentar desafios contemporâneos, discutindo princípios e objetivos dessa atuação de maneira crítica, criativa, solidária e ética.","et":"EM"},{"codigo":"EM13LGG401","texto":"Analisar criticamente textos de modo a compreender e caracterizar as línguas como fenômeno (geo)político, histórico, social, cultural, variável, heterogêneo e sensível aos contextos de uso.","et":"EM"},{"codigo":"EM13LGG402","texto":"Empregar, nas interações sociais, a variedade e o estilo de língua adequados à situação comunicativa, ao(s) interlocutor(es) e ao gênero do discurso, respeitando os usos das línguas por esse(s) interlocutor(es) e sem preconceito linguístico.","et":"EM"},{"codigo":"EM13LGG403","texto":"Fazer uso do inglês como língua de comunicação global, levando em conta a multiplicidade e variedade de usos, usuários e funções dessa língua no mundo contemporâneo.","et":"EM"},{"codigo":"EM13LGG501","texto":"Selecionar e utilizar movimentos corporais de forma consciente e intencional para interagir socialmente em práticas corporais, de modo a estabelecer relações construtivas, empáticas, éticas e de respeito às diferenças.","et":"EM"},{"codigo":"EM13LGG502","texto":"Analisar criticamente preconceitos, estereótipos e relações de poder presentes nas práticas corporais, adotando posicionamento contrário a qualquer manifestação de injustiça e desrespeito a direitos humanos e valores democráticos.","et":"EM"},{"codigo":"EM13LGG503","texto":"Vivenciar práticas corporais e significá-las em seu projeto de vida, como forma de autoconhecimento, autocuidado com o corpo e com a saúde, socialização e entretenimento.","et":"EM"},{"codigo":"EM13LGG601","texto":"Apropriar-se do patrimônio artístico de diferentes tempos e lugares, compreendendo a sua diversidade, bem como os processos de legitimação das manifestações artísticas na sociedade, desenvolvendo visão crítica e histórica.","et":"EM"},{"codigo":"EM13LGG602","texto":"Fruir e apreciar esteticamente diversas manifestações artísticas e culturais, das locais às mundiais, assim como delas participar, de modo a aguçar continuamente a sensibilidade, a imaginação e a criatividade.","et":"EM"},{"codigo":"EM13LGG603","texto":"Expressar-se e atuar em processos de criação autorais individuais e coletivos nas diferentes linguagens artísticas (artes visuais, audiovisual, dança, música e teatro) e nas intersecções entre elas, recorrendo a referências estéticas e culturais, conhecimentos de naturezas diversas (artísticos, históricos, sociais e políticos) e experiências individuais e coletivas.","et":"EM"},{"codigo":"EM13LGG604","texto":"Relacionar as práticas artísticas às diferentes dimensões da vida social, cultural, política e econômica e identificar o processo de construção histórica dessas práticas.","et":"EM"},{"codigo":"EM13LGG701","texto":"Explorar tecnologias digitais da informação e comunicação (TDIC), compreendendo seus princípios e funcionalidades, e utilizá-las de modo ético, criativo, responsável e adequado a práticas de linguagem em diferentes contextos.","et":"EM"},{"codigo":"EM13LGG702","texto":"Avaliar o impacto das tecnologias digitais da informação e comunicação (TDIC) na formação do sujeito e em suas práticas sociais, para fazer uso crítico dessa mídia em práticas de seleção, compreensão e produção de discursos em ambiente digital.","et":"EM"},{"codigo":"EM13LGG703","texto":"Utilizar diferentes linguagens, mídias e ferramentas digitais em processos de produção coletiva, colaborativa e projetos autorais em ambientes digitais.","et":"EM"},{"codigo":"EM13LGG704","texto":"Apropriar-se criticamente de processos de pesquisa e busca de informação, por meio de ferramentas e dos novos formatos de produção e distribuição do conhecimento na cultura de rede.","et":"EM"}],"Educação Física":[{"codigo":"EF12EF01","texto":"Experimentar, fruir e recriar diferentes brincadeiras e jogos da cultura popular presentes no contexto comunitário e regional, reconhecendo e respeitando as diferenças individuais de desempenho dos colegas.","et":"EF","anos":[1,2]},{"codigo":"EF12EF02","texto":"Explicar, por meio de múltiplas linguagens (corporal, visual, oral e escrita), as brincadeiras e os jogos populares do contexto comunitário e regional, reconhecendo e valorizando a importância desses jogos e brincadeiras para suas culturas de origem.","et":"EF","anos":[1,2]},{"codigo":"EF12EF03","texto":"Planejar e utilizar estratégias para resolver desafios de brincadeiras e jogos populares do contexto comunitário e regional, com base no reconhecimento das características dessas práticas.","et":"EF","anos":[1,2]},{"codigo":"EF12EF04","texto":"Colaborar na proposição e na produção de alternativas para a prática, em outros momentos e espaços, de brincadeiras e jogos e demais práticas corporais tematizadas na escola, produzindo textos (orais, escritos, audiovisuais) para divulgá-las na escola e na comunidade.","et":"EF","anos":[1,2]},{"codigo":"EF12EF05","texto":"Experimentar e fruir, prezando pelo trabalho coletivo e pelo protagonismo, a prática de esportes de marca e de precisão, identificando os elementos comuns a esses esportes.","et":"EF","anos":[1,2]},{"codigo":"EF12EF06","texto":"Discutir a importância da observação das normas e das regras dos esportes de marca e de precisão para assegurar a integridade própria e as dos demais participantes.","et":"EF","anos":[1,2]},{"codigo":"EF12EF07","texto":"Experimentar, fruir e identificar diferentes elementos básicos da ginástica (equilíbrios, saltos, giros, rotações, acrobacias, com e sem materiais) e da ginástica geral, de forma individual e em pequenos grupos, adotando procedimentos de segurança.","et":"EF","anos":[1,2]},{"codigo":"EF12EF08","texto":"Planejar e utilizar estratégias para a execução de diferentes elementos básicos da ginástica e da ginástica geral.","et":"EF","anos":[1,2]},{"codigo":"EF12EF09","texto":"Participar da ginástica geral, identificando as potencialidades e os limites do corpo, e respeitando as diferenças individuais e de desempenho corporal.","et":"EF","anos":[1,2]},{"codigo":"EF12EF10","texto":"Descrever, por meio de múltiplas linguagens (corporal, oral, escrita e audiovisual), as características dos elementos básicos da ginástica e da ginástica geral, identificando a presença desses elementos em distintas práticas corporais.","et":"EF","anos":[1,2]},{"codigo":"EF12EF11","texto":"Experimentar e fruir diferentes danças do contexto comunitário e regional (rodas cantadas, brincadeiras rítmicas e expressivas), e recriá-las, respeitando as diferenças individuais e de desempenho corporal.","et":"EF","anos":[1,2]},{"codigo":"EF12EF12","texto":"Identificar os elementos constitutivos (ritmo, espaço, gestos) das danças do contexto comunitário e regional, valorizando e respeitando as manifestações de diferentes culturas.","et":"EF","anos":[1,2]},{"codigo":"EF35EF01","texto":"Experimentar e fruir brincadeiras e jogos populares do Brasil e do mundo, incluindo aqueles de matriz indígena e africana, e recriá-los, valorizando a importância desse patrimônio histórico cultural.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF02","texto":"Planejar e utilizar estratégias para possibilitar a participação segura de todos os alunos em brincadeiras e jogos populares do Brasil e de matriz indígena e africana.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF03","texto":"Descrever, por meio de múltiplas linguagens (corporal, oral, escrita, audiovisual), as brincadeiras e os jogos populares do Brasil e de matriz indígena e africana, explicando suas características e a importância desse patrimônio histórico cultural na preservação das diferentes culturas.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF04","texto":"Recriar, individual e coletivamente, e experimentar, na escola e fora dela, brincadeiras e jogos populares do Brasil e do mundo, incluindo aqueles de matriz indígena e africana, e demais práticas corporais tematizadas na escola, adequando-as aos espaços públicos disponíveis.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF05","texto":"Experimentar e fruir diversos tipos de esportes de campo e taco, rede/parede e invasão, identificando seus elementos comuns e criando estratégias individuais e coletivas básicas para sua execução, prezando pelo trabalho coletivo e pelo protagonismo.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF06","texto":"Diferenciar os conceitos de jogo e esporte, identificando as características que os constituem na contemporaneidade e suas manifestações (profissional e comunitária/lazer).","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF07","texto":"Experimentar e fruir, de forma coletiva, combinações de diferentes elementos da ginástica geral (equilíbrios, saltos, giros, rotações, acrobacias, com e sem materiais), propondo coreografias com diferentes temas do cotidiano.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF08","texto":"Planejar e utilizar estratégias para resolver desafios na execução de elementos básicos de apresentações coletivas de ginástica geral, reconhecendo as potencialidades e os limites do corpo e adotando procedimentos de segurança.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF09","texto":"Experimentar, recriar e fruir danças populares do Brasil e do mundo e danças de matriz indígena e africana, valorizando e respeitando os diferentes sentidos e significados dessas danças em suas culturas de origem.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF10","texto":"Comparar e identificar os elementos constitutivos comuns e diferentes (ritmo, espaço, gestos) em danças populares do Brasil e do mundo e danças de matriz indígena e africana.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF11","texto":"Formular e utilizar estratégias para a execução de elementos constitutivos das danças populares do Brasil e do mundo, e das danças de matriz indígena e africana.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF12","texto":"Identificar situações de injustiça e preconceito geradas e/ou presentes no contexto das danças e demais práticas corporais e discutir alternativas para superá-las.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF13","texto":"Experimentar, fruir e recriar diferentes lutas presentes no contexto comunitário e regional e lutas de matriz indígena e africana.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF14","texto":"Planejar e utilizar estratégias básicas das lutas do contexto comunitário e regional e lutas de matriz indígena e africana experimentadas, respeitando o colega como oponente e as normas de segurança.","et":"EF","anos":[3,4,5]},{"codigo":"EF35EF15","texto":"Identificar as características das lutas do contexto comunitário e regional e lutas de matriz indígena e africana, reconhecendo as diferenças entre lutas e brigas e entre lutas e as demais práticas corporais.","et":"EF","anos":[3,4,5]},{"codigo":"EF67EF01","texto":"Experimentar e fruir, na escola e fora dela, jogos eletrônicos diversos, valorizando e respeitando os sentidos e significados atribuídos a eles por diferentes grupos sociais e etários.","et":"EF","anos":[6,7]},{"codigo":"EF67EF02","texto":"Identificar as transformações nas características dos jogos eletrônicos em função dos avanços das tecnologias e nas respectivas exigências corporais colocadas por esses diferentes tipos de jogos.","et":"EF","anos":[6,7]},{"codigo":"EF67EF03","texto":"Experimentar e fruir esportes de marca, precisão, invasão e técnico-combinatórios, valorizando o trabalho coletivo e o protagonismo.","et":"EF","anos":[6,7]},{"codigo":"EF67EF04","texto":"Praticar um ou mais esportes de marca, precisão, invasão e técnico-combinatórios oferecidos pela escola, usando habilidades técnico-táticas básicas e respeitando regras.","et":"EF","anos":[6,7]},{"codigo":"EF67EF05","texto":"Planejar e utilizar estratégias para solucionar os desafios técnicos e táticos, tanto nos esportes de marca, precisão, invasão e técnico-combinatórios como nas modalidades esportivas escolhidas para praticar de forma específica.","et":"EF","anos":[6,7]},{"codigo":"EF67EF06","texto":"Analisar as transformações na organização e na prática dos esportes em suas diferentes manifestações (profissional e comunitário/lazer).","et":"EF","anos":[6,7]},{"codigo":"EF67EF07","texto":"Propor e produzir alternativas para experimentação dos esportes não disponíveis e/ou acessíveis na comunidade e das demais práticas corporais tematizadas na escola.","et":"EF","anos":[6,7]},{"codigo":"EF67EF08","texto":"Experimentar e fruir exercícios físicos que solicitem diferentes capacidades físicas, identificando seus tipos (força, velocidade, resistência, flexibilidade) e as sensações corporais provocadas pela sua prática.","et":"EF","anos":[6,7]},{"codigo":"EF67EF09","texto":"Construir, coletivamente, procedimentos e normas de convívio que viabilizem a participação de todos na prática de exercícios físicos, com o objetivo de promover a saúde.","et":"EF","anos":[6,7]},{"codigo":"EF67EF10","texto":"Diferenciar exercício físico de atividade física e propor alternativas para a prática de exercícios físicos dentro e fora do ambiente escolar.","et":"EF","anos":[6,7]},{"codigo":"EF67EF11","texto":"Experimentar, fruir e recriar danças urbanas, identificando seus elementos constitutivos (ritmo, espaço, gestos).","et":"EF","anos":[6,7]},{"codigo":"EF67EF12","texto":"Planejar e utilizar estratégias para aprender elementos constitutivos das danças urbanas.","et":"EF","anos":[6,7]},{"codigo":"EF67EF13","texto":"Diferenciar as danças urbanas das demais manifestações da dança, valorizando e respeitando os sentidos e significados atribuídos a eles por diferentes grupos sociais.","et":"EF","anos":[6,7]},{"codigo":"EF67EF14","texto":"Experimentar, fruir e recriar diferentes lutas do Brasil, valorizando a própria segurança e integridade física, bem como as dos demais.","et":"EF","anos":[6,7]},{"codigo":"EF67EF15","texto":"Planejar e utilizar estratégias básicas das lutas do Brasil, respeitando o colega como oponente.","et":"EF","anos":[6,7]},{"codigo":"EF67EF16","texto":"Identificar as características (códigos, rituais, elementos técnico-táticos, indumentária, materiais, instalações, instituições) das lutas do Brasil.","et":"EF","anos":[6,7]},{"codigo":"EF67EF17","texto":"Problematizar preconceitos e estereótipos relacionados ao universo das lutas e demais práticas corporais, propondo alternativas para superá-los, com base na solidariedade, na justiça, na equidade e no respeito.","et":"EF","anos":[6,7]},{"codigo":"EF67EF18","texto":"Experimentar e fruir diferentes práticas corporais de aventura urbanas, valorizando a própria segurança e integridade física, bem como as dos demais.","et":"EF","anos":[6,7]},{"codigo":"EF67EF19","texto":"Identificar os riscos durante a realização de práticas corporais de aventura urbanas e planejar estratégias para sua superação.","et":"EF","anos":[6,7]},{"codigo":"EF67EF20","texto":"Executar práticas corporais de aventura urbanas, respeitando o patrimônio público e utilizando alternativas para a prática segura em diversos espaços.","et":"EF","anos":[6,7]},{"codigo":"EF67EF21","texto":"Identificar a origem das práticas corporais de aventura e as possibilidades de recriá-las, reconhecendo as características (instrumentos, equipamentos de segurança, indumentária, organização) e seus tipos de práticas.","et":"EF","anos":[6,7]},{"codigo":"EF89EF01","texto":"Experimentar diferentes papéis (jogador, árbitro e técnico) e fruir os esportes de rede/parede, campo e taco, invasão e combate, valorizando o trabalho coletivo e o protagonismo.","et":"EF","anos":[8,9]},{"codigo":"EF89EF02","texto":"Praticar um ou mais esportes de rede/parede, campo e taco, invasão e combate oferecidos pela escola, usando habilidades técnico-táticas básicas.","et":"EF","anos":[8,9]},{"codigo":"EF89EF03","texto":"Formular e utilizar estratégias para solucionar os desafios técnicos e táticos, tanto nos esportes de campo e taco, rede/parede, invasão e combate como nas modalidades esportivas escolhidas para praticar de forma específica.","et":"EF","anos":[8,9]},{"codigo":"EF89EF04","texto":"Identificar os elementos técnicos ou técnico-táticos individuais, combinações táticas, sistemas de jogo e regras das modalidades esportivas praticadas, bem como diferenciar as modalidades esportivas com base nos critérios da lógica interna das categorias de esporte: rede/parede, campo e taco, invasão e combate.","et":"EF","anos":[8,9]},{"codigo":"EF89EF05","texto":"Identificar as transformações históricas do fenômeno esportivo e discutir alguns de seus problemas (doping, corrupção, violência etc.) e a forma como as mídias os apresentam.","et":"EF","anos":[8,9]},{"codigo":"EF89EF06","texto":"Verificar locais disponíveis na comunidade para a prática de esportes e das demais práticas corporais tematizadas na escola, propondo e produzindo alternativas para utilizá-los no tempo livre.","et":"EF","anos":[8,9]},{"codigo":"EF89EF07","texto":"Experimentar e fruir um ou mais programas de exercícios físicos, identificando as exigências corporais desses diferentes programas e reconhecendo a importância de uma prática individualizada, adequada às características e necessidades de cada sujeito.","et":"EF","anos":[8,9]},{"codigo":"EF89EF08","texto":"Discutir as transformações históricas dos padrões de desempenho, saúde e beleza, considerando a forma como são apresentados nos diferentes meios (científico, midiático etc.).","et":"EF","anos":[8,9]},{"codigo":"EF89EF09","texto":"Problematizar a prática excessiva de exercícios físicos e o uso de medicamentos para a ampliação do rendimento ou potencialização das transformações corporais.","et":"EF","anos":[8,9]},{"codigo":"EF89EF10","texto":"Experimentar e fruir um ou mais tipos de ginástica de conscientização corporal, identificando as exigências corporais dos mesmos.","et":"EF","anos":[8,9]},{"codigo":"EF89EF11","texto":"Identificar as diferenças e semelhanças entre a ginástica de conscientização corporal e as de condicionamento físico e discutir como a prática de cada uma dessas manifestações pode contribuir para a melhoria das condições de vida, saúde, bem-estar e cuidado consigo mesmo.","et":"EF","anos":[8,9]},{"codigo":"EF89EF12","texto":"Experimentar, fruir e recriar danças de salão, valorizando a diversidade cultural e respeitando a tradição dessas culturas.","et":"EF","anos":[8,9]},{"codigo":"EF89EF13","texto":"Planejar e utilizar estratégias para se apropriar dos elementos constitutivos (ritmo, espaço, gestos) das danças de salão.","et":"EF","anos":[8,9]},{"codigo":"EF89EF14","texto":"Discutir estereótipos e preconceitos relativos às danças de salão e demais práticas corporais e propor alternativas para sua superação.","et":"EF","anos":[8,9]},{"codigo":"EF89EF15","texto":"Analisar as características (ritmos, gestos, coreografias e músicas) das danças de salão, bem como suas transformações históricas e os grupos de origem.","et":"EF","anos":[8,9]},{"codigo":"EF89EF16","texto":"Experimentar e fruir a execução dos movimentos pertencentes às lutas do mundo, adotando procedimentos de segurança e respeitando o oponente.","et":"EF","anos":[8,9]},{"codigo":"EF89EF17","texto":"Planejar e utilizar estratégias básicas das lutas experimentadas, reconhecendo as suas características técnico-táticas.","et":"EF","anos":[8,9]},{"codigo":"EF89EF18","texto":"Discutir as transformações históricas, o processo de esportivização e a midiatização de uma ou mais lutas, valorizando e respeitando as culturas de origem.","et":"EF","anos":[8,9]},{"codigo":"EF89EF19","texto":"Experimentar e fruir diferentes práticas corporais de aventura na natureza, valorizando a própria segurança e integridade física, bem como as dos demais, respeitando o patrimônio natural e minimizando os impactos de degradação ambiental.","et":"EF","anos":[8,9]},{"codigo":"EF89EF20","texto":"Identificar riscos, formular estratégias e observar normas de segurança para superar os desafios na realização de práticas corporais de aventura na natureza.","et":"EF","anos":[8,9]},{"codigo":"EF89EF21","texto":"Identificar as características (equipamentos de segurança, instrumentos, indumentária, organização) das práticas corporais de aventura na natureza, bem como suas transformações históricas.","et":"EF","anos":[8,9]},{"codigo":"EM13LGG101","texto":"Compreender e analisar processos de produção e circulação de discursos, nas diferentes linguagens, para fazer escolhas fundamentadas em função de interesses pessoais e coletivos.","et":"EM"},{"codigo":"EM13LGG102","texto":"Analisar visões de mundo, conflitos de interesse, preconceitos e ideologias presentes nos discursos veiculados nas diferentes mídias, ampliando suas possibilidades de explicação, interpretação e intervenção crítica da/na realidade.","et":"EM"},{"codigo":"EM13LGG103","texto":"Analisar o funcionamento das linguagens, para interpretar e produzir criticamente discursos em textos de diversas semioses (visuais, verbais, sonoras, gestuais).","et":"EM"},{"codigo":"EM13LGG104","texto":"Utilizar as diferentes linguagens, levando em conta seus funcionamentos, para a compreensão e produção de textos e discursos em diversos campos de atuação social.","et":"EM"},{"codigo":"EM13LGG105","texto":"Analisar e experimentar diversos processos de remidiação de produções multissemióticas, multimídia e transmídia, desenvolvendo diferentes modos de participação e intervenção social.","et":"EM"},{"codigo":"EM13LGG201","texto":"Utilizar as diversas linguagens (artísticas, corporais e verbais) em diferentes contextos, valorizando-as como fenômeno social, cultural, histórico, variável, heterogêneo e sensível aos contextos de uso.","et":"EM"},{"codigo":"EM13LGG202","texto":"Analisar interesses, relações de poder e perspectivas de mundo nos discursos das diversas práticas de linguagem (artísticas, corporais e verbais), compreendendo criticamente o modo como circulam, constituem-se e (re)produzem significação e ideologias.","et":"EM"},{"codigo":"EM13LGG203","texto":"Analisar os diálogos e os processos de disputa por legitimidade nas práticas de linguagem e em suas produções (artísticas, corporais e verbais).","et":"EM"},{"codigo":"EM13LGG204","texto":"Dialogar e produzir entendimento mútuo, nas diversas linguagens (artísticas, corporais e verbais), com vistas ao interesse comum pautado em princípios e valores de equidade assentados na democracia e nos Direitos Humanos.","et":"EM"},{"codigo":"EM13LGG301","texto":"Participar de processos de produção individual e colaborativa em diferentes linguagens (artísticas, corporais e verbais), levando em conta suas formas e seus funcionamentos, para produzir sentidos em diferentes contextos.","et":"EM"},{"codigo":"EM13LGG302","texto":"Posicionar-se criticamente diante de diversas visões de mundo presentes nos discursos em diferentes linguagens, levando em conta seus contextos de produção e de circulação.","et":"EM"},{"codigo":"EM13LGG303","texto":"Debater questões polêmicas de relevância social, analisando diferentes argumentos e opiniões, para formular, negociar e sustentar posições, frente à análise de perspectivas distintas.","et":"EM"},{"codigo":"EM13LGG304","texto":"Formular propostas, intervir e tomar decisões que levem em conta o bem comum e os Direitos Humanos, a consciência socioambiental e o consumo responsável em âmbito local, regional e global.","et":"EM"},{"codigo":"EM13LGG305","texto":"Mapear e criar, por meio de práticas de linguagem, possibilidades de atuação social, política, artística e cultural para enfrentar desafios contemporâneos, discutindo princípios e objetivos dessa atuação de maneira crítica, criativa, solidária e ética.","et":"EM"},{"codigo":"EM13LGG401","texto":"Analisar criticamente textos de modo a compreender e caracterizar as línguas como fenômeno (geo)político, histórico, social, cultural, variável, heterogêneo e sensível aos contextos de uso.","et":"EM"},{"codigo":"EM13LGG402","texto":"Empregar, nas interações sociais, a variedade e o estilo de língua adequados à situação comunicativa, ao(s) interlocutor(es) e ao gênero do discurso, respeitando os usos das línguas por esse(s) interlocutor(es) e sem preconceito linguístico.","et":"EM"},{"codigo":"EM13LGG403","texto":"Fazer uso do inglês como língua de comunicação global, levando em conta a multiplicidade e variedade de usos, usuários e funções dessa língua no mundo contemporâneo.","et":"EM"},{"codigo":"EM13LGG501","texto":"Selecionar e utilizar movimentos corporais de forma consciente e intencional para interagir socialmente em práticas corporais, de modo a estabelecer relações construtivas, empáticas, éticas e de respeito às diferenças.","et":"EM"},{"codigo":"EM13LGG502","texto":"Analisar criticamente preconceitos, estereótipos e relações de poder presentes nas práticas corporais, adotando posicionamento contrário a qualquer manifestação de injustiça e desrespeito a direitos humanos e valores democráticos.","et":"EM"},{"codigo":"EM13LGG503","texto":"Vivenciar práticas corporais e significá-las em seu projeto de vida, como forma de autoconhecimento, autocuidado com o corpo e com a saúde, socialização e entretenimento.","et":"EM"},{"codigo":"EM13LGG601","texto":"Apropriar-se do patrimônio artístico de diferentes tempos e lugares, compreendendo a sua diversidade, bem como os processos de legitimação das manifestações artísticas na sociedade, desenvolvendo visão crítica e histórica.","et":"EM"},{"codigo":"EM13LGG602","texto":"Fruir e apreciar esteticamente diversas manifestações artísticas e culturais, das locais às mundiais, assim como delas participar, de modo a aguçar continuamente a sensibilidade, a imaginação e a criatividade.","et":"EM"},{"codigo":"EM13LGG603","texto":"Expressar-se e atuar em processos de criação autorais individuais e coletivos nas diferentes linguagens artísticas (artes visuais, audiovisual, dança, música e teatro) e nas intersecções entre elas, recorrendo a referências estéticas e culturais, conhecimentos de naturezas diversas (artísticos, históricos, sociais e políticos) e experiências individuais e coletivas.","et":"EM"},{"codigo":"EM13LGG604","texto":"Relacionar as práticas artísticas às diferentes dimensões da vida social, cultural, política e econômica e identificar o processo de construção histórica dessas práticas.","et":"EM"},{"codigo":"EM13LGG701","texto":"Explorar tecnologias digitais da informação e comunicação (TDIC), compreendendo seus princípios e funcionalidades, e utilizá-las de modo ético, criativo, responsável e adequado a práticas de linguagem em diferentes contextos.","et":"EM"},{"codigo":"EM13LGG702","texto":"Avaliar o impacto das tecnologias digitais da informação e comunicação (TDIC) na formação do sujeito e em suas práticas sociais, para fazer uso crítico dessa mídia em práticas de seleção, compreensão e produção de discursos em ambiente digital.","et":"EM"},{"codigo":"EM13LGG703","texto":"Utilizar diferentes linguagens, mídias e ferramentas digitais em processos de produção coletiva, colaborativa e projetos autorais em ambientes digitais.","et":"EM"},{"codigo":"EM13LGG704","texto":"Apropriar-se criticamente de processos de pesquisa e busca de informação, por meio de ferramentas e dos novos formatos de produção e distribuição do conhecimento na cultura de rede.","et":"EM"}],"Língua Inglesa":[{"codigo":"EF06LI01","texto":"Interagir em situações de intercâmbio oral, demonstrando iniciativa para utilizar a língua inglesa.","et":"EF","anos":[6]},{"codigo":"EF06LI02","texto":"Coletar informações do grupo, perguntando e respondendo sobre a família, os amigos, a escola e a comunidade..","et":"EF","anos":[6]},{"codigo":"EF06LI03","texto":"Solicitar esclarecimentos em língua inglesa sobre o que não entendeu e o significado de palavras ou expressões desconhecidas.","et":"EF","anos":[6]},{"codigo":"EF06LI04","texto":"Reconhecer, com o apoio de palavras cognatas e pistas do contexto discursivo, o assunto e as informações principais em textos orais sobre temas familiares.","et":"EF","anos":[6]},{"codigo":"EF06LI05","texto":"Aplicar os conhecimentos da língua inglesa para falar de si e de outras pessoas, explicitando informações pessoais e características relacionadas a gostos, preferências e rotinas.","et":"EF","anos":[6]},{"codigo":"EF06LI06","texto":"Planejar apresentação sobre a família, a comunidade e a escola, compartilhando-a oralmente com o grupo.","et":"EF","anos":[6]},{"codigo":"EF06LI07","texto":"Formular hipóteses sobre a finalidade de um texto em língua inglesa, com base em sua estrutura, organização textual e pistas gráficas.","et":"EF","anos":[6]},{"codigo":"EF06LI08","texto":"Identificar o assunto de um texto, reconhecendo sua organização textual e palavras cognatas.","et":"EF","anos":[6]},{"codigo":"EF06LI09","texto":"Localizar informações específicas em texto.","et":"EF","anos":[6]},{"codigo":"EF06LI10","texto":"Conhecer a organização de um dicionário bilíngue (impresso e/ou on-line) para construir repertório lexical.","et":"EF","anos":[6]},{"codigo":"EF06LI11","texto":"Explorar ambientes virtuais e/ou aplicativos para construir repertório lexical na língua inglesa.","et":"EF","anos":[6]},{"codigo":"EF06LI12","texto":"Interessar-se pelo texto lido, compartilhando suas ideias sobre o que o texto informa/comunica.","et":"EF","anos":[6]},{"codigo":"EF06LI13","texto":"Listar ideias para a produção de textos, levando em conta o tema e o assunto.","et":"EF","anos":[6]},{"codigo":"EF06LI14","texto":"Organizar ideias, selecionando-as em função da estrutura e do objetivo do texto.","et":"EF","anos":[6]},{"codigo":"EF06LI15","texto":"Produzir textos escritos em língua inglesa (histórias em quadrinhos, cartazes, chats, blogues, agendas, fotolegendas, entre outros), sobre si mesmo, sua família, seus amigos, gostos, preferências e rotinas, sua comunidade e seu contexto escolar.","et":"EF","anos":[6]},{"codigo":"EF06LI16","texto":"Construir repertório relativo às expressões usadas para o convívio social e o uso da língua inglesa em sala de aula.","et":"EF","anos":[6]},{"codigo":"EF06LI17","texto":"Construir repertório lexical relativo a temas familiares (escola, família, rotina diária, atividades de lazer, esportes, entre outros).","et":"EF","anos":[6]},{"codigo":"EF06LI18","texto":"Reconhecer semelhanças e diferenças na pronúncia de palavras da língua inglesa e da língua materna e/ou outras línguas conhecidas.","et":"EF","anos":[6]},{"codigo":"EF06LI19","texto":"Utilizar o presente do indicativo para identificar pessoas (verbo to be) e descrever rotinas diárias.","et":"EF","anos":[6]},{"codigo":"EF06LI20","texto":"Utilizar o presente contínuo para descrever ações em progresso.","et":"EF","anos":[6]},{"codigo":"EF06LI21","texto":"Reconhecer o uso do imperativo em enunciados de atividades, comandos e instruções.","et":"EF","anos":[6]},{"codigo":"EF06LI22","texto":"Descrever relações por meio do uso de apóstrofo (’) + s.","et":"EF","anos":[6]},{"codigo":"EF06LI23","texto":"Empregar, de forma inteligível, os adjetivos possessivos.","et":"EF","anos":[6]},{"codigo":"EF06LI24","texto":"Investigar o alcance da língua inglesa no mundo: como língua materna e/ou oficial (primeira ou segunda língua).","et":"EF","anos":[6]},{"codigo":"EF06LI25","texto":"Identificar a presença da língua inglesa na sociedade brasileira/comunidade (palavras, expressões, suportes e esferas de circulação e consumo) e seu significado.","et":"EF","anos":[6]},{"codigo":"EF06LI26","texto":"Avaliar, problematizando elementos/produtos culturais de países de língua inglesa absorvidos pela sociedade brasileira/comunidade.","et":"EF","anos":[6]},{"codigo":"EF07LI01","texto":"Interagir em situações de intercâmbio oral para realizar as atividades em sala de aula, de forma respeitosa e colaborativa, trocando ideias e engajando-se em brincadeiras e jogos.","et":"EF","anos":[7]},{"codigo":"EF07LI02","texto":"Entrevistar os colegas para conhecer suas histórias de vida.","et":"EF","anos":[7]},{"codigo":"EF07LI03","texto":"Mobilizar conhecimentos prévios para compreender texto oral.","et":"EF","anos":[7]},{"codigo":"EF07LI04","texto":"Identificar o contexto, a finalidade, o assunto e os interlocutores em textos orais presentes no cinema, na internet, na televisão, entre outros.","et":"EF","anos":[7]},{"codigo":"EF07LI05","texto":"Compor, em língua inglesa, narrativas orais sobre fatos, acontecimentos e personalidades marcantes do passado.","et":"EF","anos":[7]},{"codigo":"EF07LI06","texto":"Antecipar o sentido global de textos em língua inglesa por inferências, com base em leitura rápida, observando títulos, primeiras e últimas frases de parágrafos e palavras-chave repetidas.","et":"EF","anos":[7]},{"codigo":"EF07LI07","texto":"Identificar a(s) informação(ões)-chave de partes de um texto em língua inglesa (parágrafos).","et":"EF","anos":[7]},{"codigo":"EF07LI08","texto":"Relacionar as partes de um texto (parágrafos) para construir seu sentido global.","et":"EF","anos":[7]},{"codigo":"EF07LI09","texto":"Selecionar, em um texto, a informação desejada como objetivo de leitura.","et":"EF","anos":[7]},{"codigo":"EF07LI10","texto":"Escolher, em ambientes virtuais, textos em língua inglesa, de fontes confiáveis, para estudos/pesquisas escolares.","et":"EF","anos":[7]},{"codigo":"EF07LI11","texto":"Participar de troca de opiniões e informações sobre textos, lidos na sala de aula ou em outros ambientes.","et":"EF","anos":[7]},{"codigo":"EF07LI12","texto":"Planejar a escrita de textos em função do contexto (público, finalidade, layout e suporte).","et":"EF","anos":[7]},{"codigo":"EF07LI13","texto":"Organizar texto em unidades de sentido, dividindo-o em parágrafos ou tópicos e subtópicos, explorando as possibilidades de organização gráfica, de suporte e de formato do texto.","et":"EF","anos":[7]},{"codigo":"EF07LI14","texto":"Produzir textos diversos sobre fatos, acontecimentos e personalidades do passado (linha do tempo/ timelines, biografias, verbetes de enciclopédias, blogues, entre outros).","et":"EF","anos":[7]},{"codigo":"EF07LI15","texto":"Construir repertório lexical relativo a verbos regulares e irregulares (formas no passado), preposições de tempo (in, on, at) e conectores (and, but, because, then, so, before, after, entre outros).","et":"EF","anos":[7]},{"codigo":"EF07LI16","texto":"Reconhecer a pronúncia de verbos regulares no passado (-ed).","et":"EF","anos":[7]},{"codigo":"EF07LI17","texto":"Explorar o caráter polissêmico de palavras de acordo com o contexto de uso.","et":"EF","anos":[7]},{"codigo":"EF07LI18","texto":"Utilizar o passado simples e o passado contínuo para produzir textos orais e escritos, mostrando relações de sequência e causalidade.","et":"EF","anos":[7]},{"codigo":"EF07LI19","texto":"Discriminar sujeito de objeto utilizando pronomes a eles relacionados.","et":"EF","anos":[7]},{"codigo":"EF07LI20","texto":"Empregar, de forma inteligível, o verbo modal can para descrever habilidades (no presente e no passado).","et":"EF","anos":[7]},{"codigo":"EF07LI21","texto":"Analisar o alcance da língua inglesa e os seus contextos de uso no mundo globalizado.","et":"EF","anos":[7]},{"codigo":"EF07LI22","texto":"Explorar modos de falar em língua inglesa, refutando preconceitos e reconhecendo a variação linguística como fenômeno natural das línguas.","et":"EF","anos":[7]},{"codigo":"EF07LI23","texto":"Reconhecer a variação linguística como manifestação de formas de pensar e expressar o mundo.","et":"EF","anos":[7]},{"codigo":"EF08LI01","texto":"Fazer uso da língua inglesa para resolver mal-entendidos, emitir opiniões e esclarecer informações por meio de paráfrases ou justificativas.","et":"EF","anos":[8]},{"codigo":"EF08LI02","texto":"Explorar o uso de recursos linguísticos (frases incompletas, hesitações, entre outros) e paralinguísticos (gestos, expressões faciais, entre outros) em situações de interação oral.","et":"EF","anos":[8]},{"codigo":"EF08LI03","texto":"Construir o sentido global de textos orais, relacionando suas partes, o assunto principal e informações relevantes.","et":"EF","anos":[8]},{"codigo":"EF08LI04","texto":"Utilizar recursos e repertório linguísticos apropriados para informar/comunicar/falar do futuro: planos, previsões, possibilidades e probabilidades.","et":"EF","anos":[8]},{"codigo":"EF08LI05","texto":"Inferir informações e relações que não aparecem de modo explícito no texto para construção de sentidos.","et":"EF","anos":[8]},{"codigo":"EF08LI06","texto":"Apreciar textos narrativos em língua inglesa (contos, romances, entre outros, em versão original ou simplificada), como forma de valorizar o patrimônio cultural produzido em língua inglesa.","et":"EF","anos":[8]},{"codigo":"EF08LI07","texto":"Explorar ambientes virtuais e/ou aplicativos para acessar e usufruir do patrimônio artístico literário em língua inglesa.","et":"EF","anos":[8]},{"codigo":"EF08LI08","texto":"Analisar, criticamente, o conteúdo de textos, comparando diferentes perspectivas apresentadas sobre um mesmo assunto.","et":"EF","anos":[8]},{"codigo":"EF08LI09","texto":"Avaliar a própria produção escrita e a de colegas, com base no contexto de comunicação (finalidade e adequação ao público, conteúdo a ser comunicado, organização textual, legibilidade, estrutura de frases).","et":"EF","anos":[8]},{"codigo":"EF08LI10","texto":"Reconstruir o texto, com cortes, acréscimos, reformulações e correções, para aprimoramento, edição e publicação final.","et":"EF","anos":[8]},{"codigo":"EF08LI11","texto":"Produzir textos (comentários em fóruns, relatos pessoais, mensagens instantâneas, tweets, reportagens, histórias de ficção, blogues, entre outros), com o uso de estratégias de escrita (planejamento, produção de rascunho, revisão e edição final), apontando sonhos e projetos para o futuro (pessoal, da família, da comunidade ou do planeta).","et":"EF","anos":[8]},{"codigo":"EF08LI12","texto":"Construir repertório lexical relativo a planos, previsões e expectativas para o futuro.","et":"EF","anos":[8]},{"codigo":"EF08LI13","texto":"Reconhecer sufixos e prefixos comuns utilizados na formação de palavras em língua inglesa.","et":"EF","anos":[8]},{"codigo":"EF08LI14","texto":"Utilizar formas verbais do futuro para descrever planos e expectativas e fazer previsões.","et":"EF","anos":[8]},{"codigo":"EF08LI15","texto":"Utilizar, de modo inteligível, as formas comparativas e superlativas de adjetivos para comparar qualidades e quantidades.","et":"EF","anos":[8]},{"codigo":"EF08LI16","texto":"Utilizar, de modo inteligível, corretamente, some, any, many, much.","et":"EF","anos":[8]},{"codigo":"EF08LI17","texto":"Empregar, de modo inteligível, os pronomes relativos (who, which, that, whose) para construir períodos compostos por subordinação.","et":"EF","anos":[8]},{"codigo":"EF08LI18","texto":"Construir repertório cultural por meio do contato com manifestações artístico-culturais vinculadas à língua inglesa (artes plásticas e visuais, literatura, música, cinema, dança, festividades, entre outros), valorizando a diversidade entre culturas.","et":"EF","anos":[8]},{"codigo":"EF08LI19","texto":"Investigar de que forma expressões, gestos e comportamentos são interpretados em função de aspectos culturais.","et":"EF","anos":[8]},{"codigo":"EF08LI20","texto":"Examinar fatores que podem impedir o entendimento entre pessoas de culturas diferentes que falam a língua inglesa.","et":"EF","anos":[8]},{"codigo":"EF09LI01","texto":"Fazer uso da língua inglesa para expor pontos de vista, argumentos e contra-argumentos, considerando o contexto e os recursos linguísticos voltados para a eficácia da comunicação.","et":"EF","anos":[9]},{"codigo":"EF09LI02","texto":"Compilar as ideias-chave de textos por meio de tomada de notas.","et":"EF","anos":[9]},{"codigo":"EF09LI03","texto":"Analisar posicionamentos defendidos e refutados em textos orais sobre temas de interesse social e coletivo.","et":"EF","anos":[9]},{"codigo":"EF09LI04","texto":"Expor resultados de pesquisa ou estudo com o apoio de recursos, tais como notas, gráficos, tabelas, entre outros, adequando as estratégias de construção do texto oral aos objetivos de comunicação e ao contexto.","et":"EF","anos":[9]},{"codigo":"EF09LI05","texto":"Identificar recursos de persuasão (escolha e jogo de palavras, uso de cores e imagens, tamanho de letras), utilizados nos textos publicitários e de propaganda, como elementos de convencimento.","et":"EF","anos":[9]},{"codigo":"EF09LI06","texto":"Distinguir fatos de opiniões em textos argumentativos da esfera jornalística.","et":"EF","anos":[9]},{"codigo":"EF09LI07","texto":"Identificar argumentos principais e as evidências/exemplos que os sustentam.","et":"EF","anos":[9]},{"codigo":"EF09LI08","texto":"Explorar ambientes virtuais de informação e socialização, analisando a qualidade e a validade das informações veiculadas.","et":"EF","anos":[9]},{"codigo":"EF09LI09","texto":"Compartilhar, com os colegas, a leitura dos textos escritos pelo grupo, valorizando os diferentes pontos de vista defendidos, com ética e respeito.","et":"EF","anos":[9]},{"codigo":"EF09LI10","texto":"Propor potenciais argumentos para expor e defender ponto de vista em texto escrito, refletindo sobre o tema proposto e pesquisando dados, evidências e exemplos para sustentar os argumentos, organizando-os em sequência lógica.","et":"EF","anos":[9]},{"codigo":"EF09LI11","texto":"Utilizar recursos verbais e não verbais para construção da persuasão em textos da esfera publicitária, de forma adequada ao contexto de circulação (produção e compreensão).","et":"EF","anos":[9]},{"codigo":"EF09LI12","texto":"Produzir textos (infográficos, fóruns de discussão on-line, fotorreportagens, campanhas publicitárias, memes, entre outros) sobre temas de interesse coletivo local ou global, que revelem posicionamento crítico.","et":"EF","anos":[9]},{"codigo":"EF09LI13","texto":"Reconhecer, nos novos gêneros digitais (blogues, mensagens instantâneas, tweets, entre outros), novas formas de escrita (abreviação de palavras, palavras com combinação de letras e números, pictogramas, símbolos gráficos, entre outros) na constituição das mensagens.","et":"EF","anos":[9]},{"codigo":"EF09LI14","texto":"Utilizar conectores indicadores de adição, condição, oposição, contraste, conclusão e síntese como auxiliares na construção da argumentação e intencionalidade discursiva.","et":"EF","anos":[9]},{"codigo":"EF09LI15","texto":"Empregar, de modo inteligível, as formas verbais em orações condicionais dos tipos 1 e 2 (If-clauses).","et":"EF","anos":[9]},{"codigo":"EF09LI16","texto":"Empregar, de modo inteligível, os verbos should, must, have to, may e might para indicar recomendação, necessidade ou obrigação e probabilidade.","et":"EF","anos":[9]},{"codigo":"EF09LI17","texto":"Debater sobre a expansão da língua inglesa pelo mundo, em função do processo de colonização nas Américas, África, Ásia e Oceania.","et":"EF","anos":[9]},{"codigo":"EF09LI18","texto":"Analisar a importância da língua inglesa para o desenvolvimento das ciências (produção, divulgação e discussão de novos conhecimentos), da economia e da política no cenário mundial.","et":"EF","anos":[9]},{"codigo":"EF09LI19","texto":"Discutir a comunicação intercultural por meio da língua inglesa como mecanismo de valorização pessoal e de construção de identidades no mundo globalizado.","et":"EF","anos":[9]},{"codigo":"EM13LGG101","texto":"Compreender e analisar processos de produção e circulação de discursos, nas diferentes linguagens, para fazer escolhas fundamentadas em função de interesses pessoais e coletivos.","et":"EM"},{"codigo":"EM13LGG102","texto":"Analisar visões de mundo, conflitos de interesse, preconceitos e ideologias presentes nos discursos veiculados nas diferentes mídias, ampliando suas possibilidades de explicação, interpretação e intervenção crítica da/na realidade.","et":"EM"},{"codigo":"EM13LGG103","texto":"Analisar o funcionamento das linguagens, para interpretar e produzir criticamente discursos em textos de diversas semioses (visuais, verbais, sonoras, gestuais).","et":"EM"},{"codigo":"EM13LGG104","texto":"Utilizar as diferentes linguagens, levando em conta seus funcionamentos, para a compreensão e produção de textos e discursos em diversos campos de atuação social.","et":"EM"},{"codigo":"EM13LGG105","texto":"Analisar e experimentar diversos processos de remidiação de produções multissemióticas, multimídia e transmídia, desenvolvendo diferentes modos de participação e intervenção social.","et":"EM"},{"codigo":"EM13LGG201","texto":"Utilizar as diversas linguagens (artísticas, corporais e verbais) em diferentes contextos, valorizando-as como fenômeno social, cultural, histórico, variável, heterogêneo e sensível aos contextos de uso.","et":"EM"},{"codigo":"EM13LGG202","texto":"Analisar interesses, relações de poder e perspectivas de mundo nos discursos das diversas práticas de linguagem (artísticas, corporais e verbais), compreendendo criticamente o modo como circulam, constituem-se e (re)produzem significação e ideologias.","et":"EM"},{"codigo":"EM13LGG203","texto":"Analisar os diálogos e os processos de disputa por legitimidade nas práticas de linguagem e em suas produções (artísticas, corporais e verbais).","et":"EM"},{"codigo":"EM13LGG204","texto":"Dialogar e produzir entendimento mútuo, nas diversas linguagens (artísticas, corporais e verbais), com vistas ao interesse comum pautado em princípios e valores de equidade assentados na democracia e nos Direitos Humanos.","et":"EM"},{"codigo":"EM13LGG301","texto":"Participar de processos de produção individual e colaborativa em diferentes linguagens (artísticas, corporais e verbais), levando em conta suas formas e seus funcionamentos, para produzir sentidos em diferentes contextos.","et":"EM"},{"codigo":"EM13LGG302","texto":"Posicionar-se criticamente diante de diversas visões de mundo presentes nos discursos em diferentes linguagens, levando em conta seus contextos de produção e de circulação.","et":"EM"},{"codigo":"EM13LGG303","texto":"Debater questões polêmicas de relevância social, analisando diferentes argumentos e opiniões, para formular, negociar e sustentar posições, frente à análise de perspectivas distintas.","et":"EM"},{"codigo":"EM13LGG304","texto":"Formular propostas, intervir e tomar decisões que levem em conta o bem comum e os Direitos Humanos, a consciência socioambiental e o consumo responsável em âmbito local, regional e global.","et":"EM"},{"codigo":"EM13LGG305","texto":"Mapear e criar, por meio de práticas de linguagem, possibilidades de atuação social, política, artística e cultural para enfrentar desafios contemporâneos, discutindo princípios e objetivos dessa atuação de maneira crítica, criativa, solidária e ética.","et":"EM"},{"codigo":"EM13LGG401","texto":"Analisar criticamente textos de modo a compreender e caracterizar as línguas como fenômeno (geo)político, histórico, social, cultural, variável, heterogêneo e sensível aos contextos de uso.","et":"EM"},{"codigo":"EM13LGG402","texto":"Empregar, nas interações sociais, a variedade e o estilo de língua adequados à situação comunicativa, ao(s) interlocutor(es) e ao gênero do discurso, respeitando os usos das línguas por esse(s) interlocutor(es) e sem preconceito linguístico.","et":"EM"},{"codigo":"EM13LGG403","texto":"Fazer uso do inglês como língua de comunicação global, levando em conta a multiplicidade e variedade de usos, usuários e funções dessa língua no mundo contemporâneo.","et":"EM"},{"codigo":"EM13LGG501","texto":"Selecionar e utilizar movimentos corporais de forma consciente e intencional para interagir socialmente em práticas corporais, de modo a estabelecer relações construtivas, empáticas, éticas e de respeito às diferenças.","et":"EM"},{"codigo":"EM13LGG502","texto":"Analisar criticamente preconceitos, estereótipos e relações de poder presentes nas práticas corporais, adotando posicionamento contrário a qualquer manifestação de injustiça e desrespeito a direitos humanos e valores democráticos.","et":"EM"},{"codigo":"EM13LGG503","texto":"Vivenciar práticas corporais e significá-las em seu projeto de vida, como forma de autoconhecimento, autocuidado com o corpo e com a saúde, socialização e entretenimento.","et":"EM"},{"codigo":"EM13LGG601","texto":"Apropriar-se do patrimônio artístico de diferentes tempos e lugares, compreendendo a sua diversidade, bem como os processos de legitimação das manifestações artísticas na sociedade, desenvolvendo visão crítica e histórica.","et":"EM"},{"codigo":"EM13LGG602","texto":"Fruir e apreciar esteticamente diversas manifestações artísticas e culturais, das locais às mundiais, assim como delas participar, de modo a aguçar continuamente a sensibilidade, a imaginação e a criatividade.","et":"EM"},{"codigo":"EM13LGG603","texto":"Expressar-se e atuar em processos de criação autorais individuais e coletivos nas diferentes linguagens artísticas (artes visuais, audiovisual, dança, música e teatro) e nas intersecções entre elas, recorrendo a referências estéticas e culturais, conhecimentos de naturezas diversas (artísticos, históricos, sociais e políticos) e experiências individuais e coletivas.","et":"EM"},{"codigo":"EM13LGG604","texto":"Relacionar as práticas artísticas às diferentes dimensões da vida social, cultural, política e econômica e identificar o processo de construção histórica dessas práticas.","et":"EM"},{"codigo":"EM13LGG701","texto":"Explorar tecnologias digitais da informação e comunicação (TDIC), compreendendo seus princípios e funcionalidades, e utilizá-las de modo ético, criativo, responsável e adequado a práticas de linguagem em diferentes contextos.","et":"EM"},{"codigo":"EM13LGG702","texto":"Avaliar o impacto das tecnologias digitais da informação e comunicação (TDIC) na formação do sujeito e em suas práticas sociais, para fazer uso crítico dessa mídia em práticas de seleção, compreensão e produção de discursos em ambiente digital.","et":"EM"},{"codigo":"EM13LGG703","texto":"Utilizar diferentes linguagens, mídias e ferramentas digitais em processos de produção coletiva, colaborativa e projetos autorais em ambientes digitais.","et":"EM"},{"codigo":"EM13LGG704","texto":"Apropriar-se criticamente de processos de pesquisa e busca de informação, por meio de ferramentas e dos novos formatos de produção e distribuição do conhecimento na cultura de rede.","et":"EM"}],"Matemática":[{"codigo":"EF01MA01","texto":"Utilizar números naturais como indicador de quantidade ou de ordem em diferentes situações cotidianas e reconhecer situações em que os números não indicam contagem nem ordem, mas sim código de identificação.","et":"EF","anos":[1]},{"codigo":"EF01MA02","texto":"Contar de maneira exata ou aproximada, utilizando diferentes estratégias como o pareamento e outros agrupamentos.","et":"EF","anos":[1]},{"codigo":"EF01MA03","texto":"Estimar e comparar quantidades de objetos de dois conjuntos (em torno de 20 elementos), por estimativa e/ou por correspondência (um a um, dois a dois) para indicar “tem mais”, “tem menos” ou “tem a mesma quantidade”.","et":"EF","anos":[1]},{"codigo":"EF01MA04","texto":"Contar a quantidade de objetos de coleções até 100 unidades e apresentar o resultado por registros verbais e simbólicos, em situações de seu interesse, como jogos, brincadeiras, materiais da sala de aula, entre outros.","et":"EF","anos":[1]},{"codigo":"EF01MA05","texto":"Comparar números naturais de até duas ordens em situações cotidianas, com e sem suporte da reta numérica.","et":"EF","anos":[1]},{"codigo":"EF01MA06","texto":"Construir fatos básicos da adição e utilizá-los em procedimentos de cálculo para resolver problemas.","et":"EF","anos":[1]},{"codigo":"EF01MA07","texto":"Compor e decompor número de até duas ordens, por meio de diferentes adições, com o suporte de material manipulável, contribuindo para a compreensão de características do sistema de numeração decimal e o desenvolvimento de estratégias de cálculo.","et":"EF","anos":[1]},{"codigo":"EF01MA08","texto":"Resolver e elaborar problemas de adição e de subtração, envolvendo números de até dois algarismos, com os significados de juntar, acrescentar, separar e retirar, com o suporte de imagens e/ou material manipulável, utilizando estratégias e formas de registro pessoais.","et":"EF","anos":[1]},{"codigo":"EF01MA09","texto":"Organizar e ordenar objetos familiares ou representações por figuras, por meio de atributos, tais como cor, forma e medida.","et":"EF","anos":[1]},{"codigo":"EF01MA10","texto":"Descrever, após o reconhecimento e a explicitação de um padrão (ou regularidade), os elementos ausentes em sequências recursivas de números naturais, objetos ou figuras.","et":"EF","anos":[1]},{"codigo":"EF01MA11","texto":"Descrever a localização de pessoas e de objetos no espaço em relação à sua própria posição, utilizando termos como à direita, à esquerda, em frente, atrás.","et":"EF","anos":[1]},{"codigo":"EF01MA12","texto":"Descrever a localização de pessoas e de objetos no espaço segundo um dado ponto de referência, compreendendo que, para a utilização de termos que se referem à posição, como direita, esquerda, em cima, em baixo, é necessário explicitar-se o referencial.","et":"EF","anos":[1]},{"codigo":"EF01MA13","texto":"Relacionar figuras geométricas espaciais (cones, cilindros, esferas e blocos retangulares) a objetos familiares do mundo físico.","et":"EF","anos":[1]},{"codigo":"EF01MA14","texto":"Identificar e nomear figuras planas (círculo, quadrado, retângulo e triângulo) em desenhos apresentados em diferentes disposições ou em contornos de faces de sólidos geométricos.","et":"EF","anos":[1]},{"codigo":"EF01MA15","texto":"Comparar comprimentos, capacidades ou massas, utilizando termos como mais alto, mais baixo, mais comprido, mais curto, mais grosso, mais fino, mais largo, mais pesado, mais leve, cabe mais, cabe menos, entre outros, para ordenar objetos de uso cotidiano.","et":"EF","anos":[1]},{"codigo":"EF01MA16","texto":"Relatar em linguagem verbal ou não verbal sequência de acontecimentos relativos a um dia, utilizando, quando possível, os horários dos eventos.","et":"EF","anos":[1]},{"codigo":"EF01MA17","texto":"Reconhecer e relacionar períodos do dia, dias da semana e meses do ano, utilizando calendário, quando necessário.","et":"EF","anos":[1]},{"codigo":"EF01MA18","texto":"Produzir a escrita de uma data, apresentando o dia, o mês e o ano, e indicar o dia da semana de uma data, consultando calendários.","et":"EF","anos":[1]},{"codigo":"EF01MA19","texto":"Reconhecer e relacionar valores de moedas e cédulas do sistema monetário brasileiro para resolver situações simples do cotidiano do estudante.","et":"EF","anos":[1]},{"codigo":"EF01MA20","texto":"Classificar eventos envolvendo o acaso, tais como “acontecerá com certeza”, “talvez aconteça” e “é impossível acontecer”, em situações do cotidiano.","et":"EF","anos":[1]},{"codigo":"EF01MA21","texto":"Ler dados expressos em tabelas e em gráficos de colunas simples.","et":"EF","anos":[1]},{"codigo":"EF01MA22","texto":"Realizar pesquisa, envolvendo até duas variáveis categóricas de seu interesse e universo de até 30 elementos, e organizar dados por meio de representações pessoais.","et":"EF","anos":[1]},{"codigo":"EF02MA01","texto":"Comparar e ordenar números naturais (até a ordem de centenas) pela compreensão de características do sistema de numeração decimal (valor posicional e função do zero).","et":"EF","anos":[2]},{"codigo":"EF02MA02","texto":"Fazer estimativas por meio de estratégias diversas a respeito da quantidade de objetos de coleções e registrar o resultado da contagem desses objetos (até 1000 unidades).","et":"EF","anos":[2]},{"codigo":"EF02MA03","texto":"Comparar quantidades de objetos de dois conjuntos, por estimativa e/ou por correspondência (um a um, dois a dois, entre outros), para indicar “tem mais”, “tem menos” ou “tem a mesma quantidade”, indicando, quando for o caso, quantos a mais e quantos a menos.","et":"EF","anos":[2]},{"codigo":"EF02MA04","texto":"Compor e decompor números naturais de até três ordens, com suporte de material manipulável, por meio de diferentes adições.","et":"EF","anos":[2]},{"codigo":"EF02MA05","texto":"Construir fatos básicos da adição e subtração e utilizá-los no cálculo mental ou escrito.","et":"EF","anos":[2]},{"codigo":"EF02MA06","texto":"Resolver e elaborar problemas de adição e de subtração, envolvendo números de até três ordens, com os significados de juntar, acrescentar, separar, retirar, utilizando estratégias pessoais.","et":"EF","anos":[2]},{"codigo":"EF02MA07","texto":"Resolver e elaborar problemas de multiplicação (por 2, 3, 4 e 5) com a ideia de adição de parcelas iguais por meio de estratégias e formas de registro pessoais, utilizando ou não suporte de imagens e/ou material manipulável.","et":"EF","anos":[2]},{"codigo":"EF02MA08","texto":"Resolver e elaborar problemas envolvendo dobro, metade, triplo e terça parte, com o suporte de imagens ou material manipulável, utilizando estratégias pessoais.","et":"EF","anos":[2]},{"codigo":"EF02MA09","texto":"Construir sequências de números naturais em ordem crescente ou decrescente a partir de um número qualquer, utilizando uma regularidade estabelecida.","et":"EF","anos":[2]},{"codigo":"EF02MA10","texto":"Descrever um padrão (ou regularidade) de sequências repetitivas e de sequências recursivas, por meio de palavras, símbolos ou desenhos.","et":"EF","anos":[2]},{"codigo":"EF02MA11","texto":"Descrever os elementos ausentes em sequências repetitivas e em sequências recursivas de números naturais, objetos ou figuras.","et":"EF","anos":[2]},{"codigo":"EF02MA12","texto":"Identificar e registrar, em linguagem verbal ou não verbal, a localização e os deslocamentos de pessoas e de objetos no espaço, considerando mais de um ponto de referência, e indicar as mudanças de direção e de sentido.","et":"EF","anos":[2]},{"codigo":"EF02MA13","texto":"Esboçar roteiros a ser seguidos ou plantas de ambientes familiares, assinalando entradas, saídas e alguns pontos de referência.","et":"EF","anos":[2]},{"codigo":"EF02MA14","texto":"Reconhecer, nomear e comparar figuras geométricas espaciais (cubo, bloco retangular, pirâmide, cone, cilindro e esfera), relacionando-as com objetos do mundo físico.","et":"EF","anos":[2]},{"codigo":"EF02MA15","texto":"Reconhecer, comparar e nomear figuras planas (círculo, quadrado, retângulo e triângulo), por meio de características comuns, em desenhos apresentados em diferentes disposições ou em sólidos geométricos.","et":"EF","anos":[2]},{"codigo":"EF02MA16","texto":"Estimar, medir e comparar comprimentos de lados de salas (incluindo contorno) e de polígonos, utilizando unidades de medida não padronizadas e padronizadas (metro, centímetro e milímetro) e instrumentos adequados.","et":"EF","anos":[2]},{"codigo":"EF02MA17","texto":"Estimar, medir e comparar capacidade e massa, utilizando estratégias pessoais e unidades de medida não padronizadas ou padronizadas (litro, mililitro, grama e quilograma).","et":"EF","anos":[2]},{"codigo":"EF02MA18","texto":"Indicar a duração de intervalos de tempo entre duas datas, como dias da semana e meses do ano, utilizando calendário, para planejamentos e organização de agenda.","et":"EF","anos":[2]},{"codigo":"EF02MA19","texto":"Medir a duração de um intervalo de tempo por meio de relógio digital e registrar o horário do início e do fim do intervalo.","et":"EF","anos":[2]},{"codigo":"EF02MA20","texto":"Estabelecer a equivalência de valores entre moedas e cédulas do sistema monetário brasileiro para resolver situações cotidianas.","et":"EF","anos":[2]},{"codigo":"EF02MA21","texto":"Classificar resultados de eventos cotidianos aleatórios como “pouco prováveis”, “muito prováveis”, “improváveis” e “impossíveis”.","et":"EF","anos":[2]},{"codigo":"EF02MA22","texto":"Comparar informações de pesquisas apresentadas por meio de tabelas de dupla entrada e em gráficos de colunas simples ou barras, para melhor compreender aspectos da realidade próxima.","et":"EF","anos":[2]},{"codigo":"EF02MA23","texto":"Realizar pesquisa em universo de até 30 elementos, escolhendo até três variáveis categóricas de seu interesse, organizando os dados coletados em listas, tabelas e gráficos de colunas simples.","et":"EF","anos":[2]},{"codigo":"EF03MA01","texto":"Ler, escrever e comparar números naturais de até a ordem de unidade de milhar, estabelecendo relações entre os registros numéricos e em língua materna.","et":"EF","anos":[3]},{"codigo":"EF03MA02","texto":"Identificar características do sistema de numeração decimal, utilizando a composição e a decomposição de número natural de até quatro ordens.","et":"EF","anos":[3]},{"codigo":"EF03MA03","texto":"Construir e utilizar fatos básicos da adição e da multiplicação para o cálculo mental ou escrito.","et":"EF","anos":[3]},{"codigo":"EF03MA04","texto":"Estabelecer a relação entre números naturais e pontos da reta numérica para utilizá-la na ordenação dos números naturais e também na construção de fatos da adição e da subtração, relacionando-os com deslocamentos para a direita ou para a esquerda.","et":"EF","anos":[3]},{"codigo":"EF03MA05","texto":"Utilizar diferentes procedimentos de cálculo mental e escrito, inclusive os convencionais, para resolver problemas significativos envolvendo adição e subtração com números naturais.","et":"EF","anos":[3]},{"codigo":"EF03MA06","texto":"Resolver e elaborar problemas de adição e subtração com os significados de juntar, acrescentar, separar, retirar, comparar e completar quantidades, utilizando diferentes estratégias de cálculo exato ou aproximado, incluindo cálculo mental.","et":"EF","anos":[3]},{"codigo":"EF03MA07","texto":"Resolver e elaborar problemas de multiplicação (por 2, 3, 4, 5 e 10) com os significados de adição de parcelas iguais e elementos apresentados em disposição retangular, utilizando diferentes estratégias de cálculo e registros.","et":"EF","anos":[3]},{"codigo":"EF03MA08","texto":"Resolver e elaborar problemas de divisão de um número natural por outro (até 10), com resto zero e com resto diferente de zero, com os significados de repartição equitativa e de medida, por meio de estratégias e registros pessoais.","et":"EF","anos":[3]},{"codigo":"EF03MA09","texto":"Associar o quociente de uma divisão com resto zero de um número natural por 2, 3, 4, 5 e 10 às ideias de metade, terça, quarta, quinta e décima partes.","et":"EF","anos":[3]},{"codigo":"EF03MA10","texto":"Identificar regularidades em sequências ordenadas de números naturais, resultantes da realização de adições ou subtrações sucessivas, por um mesmo número, descrever uma regra de formação da sequência e determinar elementos faltantes ou seguintes.","et":"EF","anos":[3]},{"codigo":"EF03MA11","texto":"Compreender a ideia de igualdade para escrever diferentes sentenças de adições ou de subtrações de dois números naturais que resultem na mesma soma ou diferença.","et":"EF","anos":[3]},{"codigo":"EF03MA12","texto":"Descrever e representar, por meio de esboços de trajetos ou utilizando croquis e maquetes, a movimentação de pessoas ou de objetos no espaço, incluindo mudanças de direção e sentido, com base em diferentes pontos de referência.","et":"EF","anos":[3]},{"codigo":"EF03MA13","texto":"Associar figuras geométricas espaciais (cubo, bloco retangular, pirâmide, cone, cilindro e esfera) a objetos do mundo físico e nomear essas figuras.","et":"EF","anos":[3]},{"codigo":"EF03MA14","texto":"Descrever características de algumas figuras geométricas espaciais (prismas retos, pirâmides, cilindros, cones), relacionando-as com suas planificações.","et":"EF","anos":[3]},{"codigo":"EF03MA15","texto":"Classificar e comparar figuras planas (triângulo, quadrado, retângulo, trapézio e paralelogramo) em relação a seus lados (quantidade, posições relativas e comprimento) e vértices.","et":"EF","anos":[3]},{"codigo":"EF03MA16","texto":"Reconhecer figuras congruentes, usando sobreposição e desenhos em malhas quadriculadas ou triangulares, incluindo o uso de tecnologias digitais.","et":"EF","anos":[3]},{"codigo":"EF03MA17","texto":"Reconhecer que o resultado de uma medida depende da unidade de medida utilizada.","et":"EF","anos":[3]},{"codigo":"EF03MA18","texto":"Escolher a unidade de medida e o instrumento mais apropriado para medições de comprimento, tempo e capacidade.","et":"EF","anos":[3]},{"codigo":"EF03MA19","texto":"Estimar, medir e comparar comprimentos, utilizando unidades de medida não padronizadas e padronizadas mais usuais (metro, centímetro e milímetro) e diversos instrumentos de medida.","et":"EF","anos":[3]},{"codigo":"EF03MA20","texto":"Estimar e medir capacidade e massa, utilizando unidades de medida não padronizadas e padronizadas mais usuais (litro, mililitro, quilograma, grama e miligrama), reconhecendo-as em leitura de rótulos e embalagens, entre outros.","et":"EF","anos":[3]},{"codigo":"EF03MA21","texto":"Comparar, visualmente ou por superposição, áreas de faces de objetos, de figuras planas ou de desenhos.","et":"EF","anos":[3]},{"codigo":"EF03MA22","texto":"Ler e registrar medidas e intervalos de tempo, utilizando relógios (analógico e digital) para informar os horários de início e término de realização de uma atividade e sua duração.","et":"EF","anos":[3]},{"codigo":"EF03MA23","texto":"Ler horas em relógios digitais e em relógios analógicos e reconhecer a relação entre hora e minutos e entre minuto e segundos.","et":"EF","anos":[3]},{"codigo":"EF03MA24","texto":"Resolver e elaborar problemas que envolvam a comparação e a equivalência de valores monetários do sistema brasileiro em situações de compra, venda e troca.","et":"EF","anos":[3]},{"codigo":"EF03MA25","texto":"Identificar, em eventos familiares aleatórios, todos os resultados possíveis, estimando os que têm maiores ou menores chances de ocorrência.","et":"EF","anos":[3]},{"codigo":"EF03MA26","texto":"Resolver problemas cujos dados estão apresentados em tabelas de dupla entrada, gráficos de barras ou de colunas.","et":"EF","anos":[3]},{"codigo":"EF03MA27","texto":"Ler, interpretar e comparar dados apresentados em tabelas de dupla entrada, gráficos de barras ou de colunas, envolvendo resultados de pesquisas significativas, utilizando termos como maior e menor frequência, apropriando-se desse tipo de linguagem para compreender aspectos da realidade sociocultural significativos.","et":"EF","anos":[3]},{"codigo":"EF03MA28","texto":"Realizar pesquisa envolvendo variáveis categóricas em um universo de até 50 elementos, organizar os dados coletados utilizando listas, tabelas simples ou de dupla entrada e representá-los em gráficos de colunas simples, com e sem uso de tecnologias digitais.","et":"EF","anos":[3]},{"codigo":"EF04MA01","texto":"Ler, escrever e ordenar números naturais até a ordem de dezenas de milhar.","et":"EF","anos":[4]},{"codigo":"EF04MA02","texto":"Mostrar, por decomposição e composição, que todo número natural pode ser escrito por meio de adições e multiplicações por potências de dez, para compreender o sistema de numeração decimal e desenvolver estratégias de cálculo.","et":"EF","anos":[4]},{"codigo":"EF04MA03","texto":"Resolver e elaborar problemas com números naturais envolvendo adição e subtração, utilizando estratégias diversas, como cálculo, cálculo mental e algoritmos, além de fazer estimativas do resultado.","et":"EF","anos":[4]},{"codigo":"EF04MA04","texto":"Utilizar as relações entre adição e subtração, bem como entre multiplicação e divisão, para ampliar as estratégias de cálculo.","et":"EF","anos":[4]},{"codigo":"EF04MA05","texto":"Utilizar as propriedades das operações para desenvolver estratégias de cálculo.","et":"EF","anos":[4]},{"codigo":"EF04MA06","texto":"Resolver e elaborar problemas envolvendo diferentes significados da multiplicação (adição de parcelas iguais, organização retangular e proporcionalidade), utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.","et":"EF","anos":[4]},{"codigo":"EF04MA07","texto":"Resolver e elaborar problemas de divisão cujo divisor tenha no máximo dois algarismos, envolvendo os significados de repartição equitativa e de medida, utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.","et":"EF","anos":[4]},{"codigo":"EF04MA08","texto":"Resolver, com o suporte de imagem e/ou material manipulável, problemas simples de contagem, como a determinação do número de agrupamentos possíveis ao se combinar cada elemento de uma coleção com todos os elementos de outra, utilizando estratégias e formas de registro pessoais.","et":"EF","anos":[4]},{"codigo":"EF04MA09","texto":"Reconhecer as frações unitárias mais usuais (1/2, 1/3, 1/4, 1/5, 1/10 e 1/100) como unidades de medida menores do que uma unidade, utilizando a reta numérica como recurso.","et":"EF","anos":[4]},{"codigo":"EF04MA10","texto":"Reconhecer que as regras do sistema de numeração decimal podem ser estendidas para a representação decimal de um número racional e relacionar décimos e centésimos com a representação do sistema monetário brasileiro.","et":"EF","anos":[4]},{"codigo":"EF04MA11","texto":"Identificar regularidades em sequências numéricas compostas por múltiplos de um número natural.","et":"EF","anos":[4]},{"codigo":"EF04MA12","texto":"Reconhecer, por meio de investigações, que há grupos de números naturais para os quais as divisões por um determinado número resultam em restos iguais, identificando regularidades.","et":"EF","anos":[4]},{"codigo":"EF04MA13","texto":"Reconhecer, por meio de investigações, utilizando a calculadora quando necessário, as relações inversas entre as operações de adição e de subtração e de multiplicação e de divisão, para aplicá-las na resolução de problemas.","et":"EF","anos":[4]},{"codigo":"EF04MA14","texto":"Reconhecer e mostrar, por meio de exemplos, que a relação de igualdade existente entre dois termos permanece quando se adiciona ou se subtrai um mesmo número a cada um desses termos.","et":"EF","anos":[4]},{"codigo":"EF04MA15","texto":"Determinar o número desconhecido que torna verdadeira uma igualdade que envolve as operações fundamentais com números naturais.","et":"EF","anos":[4]},{"codigo":"EF04MA16","texto":"Descrever deslocamentos e localização de pessoas e de objetos no espaço, por meio de malhas quadriculadas e representações como desenhos, mapas, planta baixa e croquis, empregando termos como direita e esquerda, mudanças de direção e sentido, intersecção, transversais, paralelas e perpendiculares.","et":"EF","anos":[4]},{"codigo":"EF04MA17","texto":"Associar prismas e pirâmides a suas planificações e analisar, nomear e comparar seus atributos, estabelecendo relações entre as representações planas e espaciais.","et":"EF","anos":[4]},{"codigo":"EF04MA18","texto":"Reconhecer ângulos retos e não retos em figuras poligonais com o uso de dobraduras, esquadros ou softwares de geometria.","et":"EF","anos":[4]},{"codigo":"EF04MA19","texto":"Reconhecer simetria de reflexão em figuras e em pares de figuras geométricas planas e utilizá-la na construção de figuras congruentes, com o uso de malhas quadriculadas e de softwares de geometria.","et":"EF","anos":[4]},{"codigo":"EF04MA20","texto":"Medir e estimar comprimentos (incluindo perímetros), massas e capacidades, utilizando unidades de medida padronizadas mais usuais, valorizando e respeitando a cultura local.","et":"EF","anos":[4]},{"codigo":"EF04MA21","texto":"Medir, comparar e estimar área de figuras planas desenhadas em malha quadriculada, pela contagem dos quadradinhos ou de metades de quadradinho, reconhecendo que duas figuras com formatos diferentes podem ter a mesma medida de área.","et":"EF","anos":[4]},{"codigo":"EF04MA22","texto":"Ler e registrar medidas e intervalos de tempo em horas, minutos e segundos em situações relacionadas ao seu cotidiano, como informar os horários de início e término de realização de uma tarefa e sua duração.","et":"EF","anos":[4]},{"codigo":"EF04MA23","texto":"Reconhecer temperatura como grandeza e o grau Celsius como unidade de medida a ela associada e utilizá-lo em comparações de temperaturas em diferentes regiões do Brasil ou no exterior ou, ainda, em discussões que envolvam problemas relacionados ao aquecimento global.","et":"EF","anos":[4]},{"codigo":"EF04MA24","texto":"Registrar as temperaturas máxima e mínima diárias, em locais do seu cotidiano, e elaborar gráficos de colunas com as variações diárias da temperatura, utilizando, inclusive, planilhas eletrônicas.","et":"EF","anos":[4]},{"codigo":"EF04MA25","texto":"Resolver e elaborar problemas que envolvam situações de compra e venda e formas de pagamento, utilizando termos como troco e desconto, enfatizando o consumo ético, consciente e responsável.","et":"EF","anos":[4]},{"codigo":"EF04MA26","texto":"Identificar, entre eventos aleatórios cotidianos, aqueles que têm maior chance de ocorrência, reconhecendo características de resultados mais prováveis, sem utilizar frações.","et":"EF","anos":[4]},{"codigo":"EF04MA27","texto":"Analisar dados apresentados em tabelas simples ou de dupla entrada e em gráficos de colunas ou pictóricos, com base em informações das diferentes áreas do conhecimento, e produzir texto com a síntese de sua análise.","et":"EF","anos":[4]},{"codigo":"EF04MA28","texto":"Realizar pesquisa envolvendo variáveis categóricas e numéricas e organizar dados coletados por meio de tabelas e gráficos de colunas simples ou agrupadas, com e sem uso de tecnologias digitais.","et":"EF","anos":[4]},{"codigo":"EF05MA01","texto":"Ler, escrever e ordenar números naturais até a ordem das centenas de milhar com compreensão das principais características do sistema de numeração decimal.","et":"EF","anos":[5]},{"codigo":"EF05MA02","texto":"Ler, escrever e ordenar números racionais na forma decimal com compreensão das principais características do sistema de numeração decimal, utilizando, como recursos, a composição e decomposição e a reta numérica.","et":"EF","anos":[5]},{"codigo":"EF05MA03","texto":"Identificar e representar frações (menores e maiores que a unidade), associando-as ao resultado de uma divisão ou à ideia de parte de um todo, utilizando a reta numérica como recurso.","et":"EF","anos":[5]},{"codigo":"EF05MA04","texto":"Identificar frações equivalentes.","et":"EF","anos":[5]},{"codigo":"EF05MA05","texto":"Comparar e ordenar números racionais positivos (representações fracionária e decimal), relacionando-os a pontos na reta numérica.","et":"EF","anos":[5]},{"codigo":"EF05MA06","texto":"Associar as representações 10%, 25%, 50%, 75% e 100% respectivamente à décima parte, quarta parte, metade, três quartos e um inteiro, para calcular porcentagens, utilizando estratégias pessoais, cálculo mental e calculadora, em contextos de educação financeira, entre outros.","et":"EF","anos":[5]},{"codigo":"EF05MA07","texto":"Resolver e elaborar problemas de adição e subtração com números naturais e com números racionais, cuja representação decimal seja finita, utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.","et":"EF","anos":[5]},{"codigo":"EF05MA08","texto":"Resolver e elaborar problemas de multiplicação e divisão com números naturais e com números racionais cuja representação decimal é finita (com multiplicador natural e divisor natural e diferente de zero), utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.","et":"EF","anos":[5]},{"codigo":"EF05MA09","texto":"Resolver e elaborar problemas simples de contagem envolvendo o princípio multiplicativo, como a determinação do número de agrupamentos possíveis ao se combinar cada elemento de uma coleção com todos os elementos de outra coleção, por meio de diagramas de árvore ou por tabelas.","et":"EF","anos":[5]},{"codigo":"EF05MA10","texto":"Concluir, por meio de investigações, que a relação de igualdade existente entre dois membros permanece ao adicionar, subtrair, multiplicar ou dividir cada um desses membros por um mesmo número, para construir a noção de equivalência.","et":"EF","anos":[5]},{"codigo":"EF05MA11","texto":"Resolver e elaborar problemas cuja conversão em sentença matemática seja uma igualdade com uma operação em que um dos termos é desconhecido.","et":"EF","anos":[5]},{"codigo":"EF05MA12","texto":"Resolver problemas que envolvam variação de proporcionalidade direta entre duas grandezas, para associar a quantidade de um produto ao valor a pagar, alterar as quantidades de ingredientes de receitas, ampliar ou reduzir escala em mapas, entre outros.","et":"EF","anos":[5]},{"codigo":"EF05MA13","texto":"Resolver problemas envolvendo a partilha de uma quantidade em duas partes desiguais, tais como dividir uma quantidade em duas partes, de modo que uma seja o dobro da outra, com compreensão da ideia de razão entre as partes e delas com o todo.","et":"EF","anos":[5]},{"codigo":"EF05MA14","texto":"Utilizar e compreender diferentes representações para a localização de objetos no plano, como mapas, células em planilhas eletrônicas e coordenadas geográficas, a fim de desenvolver as primeiras noções de coordenadas cartesianas.","et":"EF","anos":[5]},{"codigo":"EF05MA15","texto":"Interpretar, descrever e representar a localização ou movimentação de objetos no plano cartesiano (1º quadrante), utilizando coordenadas cartesianas, indicando mudanças de direção e de sentido e giros.","et":"EF","anos":[5]},{"codigo":"EF05MA16","texto":"Associar figuras espaciais a suas planificações (prismas, pirâmides, cilindros e cones) e analisar, nomear e comparar seus atributos.","et":"EF","anos":[5]},{"codigo":"EF05MA17","texto":"Reconhecer, nomear e comparar polígonos, considerando lados, vértices e ângulos, e desenhá-los, utilizando material de desenho ou tecnologias digitais.","et":"EF","anos":[5]},{"codigo":"EF05MA18","texto":"Reconhecer a congruência dos ângulos e a proporcionalidade entre os lados correspondentes de figuras poligonais em situações de ampliação e de redução em malhas quadriculadas e usando tecnologias digitais.","et":"EF","anos":[5]},{"codigo":"EF05MA19","texto":"Resolver e elaborar problemas envolvendo medidas das grandezas comprimento, área, massa, tempo, temperatura e capacidade, recorrendo a transformações entre as unidades mais usuais em contextos socioculturais.","et":"EF","anos":[5]},{"codigo":"EF05MA20","texto":"Concluir, por meio de investigações, que figuras de perímetros iguais podem ter áreas diferentes e que, também, figuras que têm a mesma área podem ter perímetros diferentes.","et":"EF","anos":[5]},{"codigo":"EF05MA21","texto":"Reconhecer volume como grandeza associada a sólidos geométricos e medir volumes por meio de empilhamento de cubos, utilizando, preferencialmente, objetos concretos.","et":"EF","anos":[5]},{"codigo":"EF05MA22","texto":"Apresentar todos os possíveis resultados de um experimento aleatório, estimando se esses resultados são igualmente prováveis ou não.","et":"EF","anos":[5]},{"codigo":"EF05MA23","texto":"Determinar a probabilidade de ocorrência de um resultado em eventos aleatórios, quando todos os resultados possíveis têm a mesma chance de ocorrer (equiprováveis).","et":"EF","anos":[5]},{"codigo":"EF05MA24","texto":"Interpretar dados estatísticos apresentados em textos, tabelas e gráficos (colunas ou linhas), referentes a outras áreas do conhecimento ou a outros contextos, como saúde e trânsito, e produzir textos com o objetivo de sintetizar conclusões.","et":"EF","anos":[5]},{"codigo":"EF05MA25","texto":"Realizar pesquisa envolvendo variáveis categóricas e numéricas, organizar dados coletados por meio de tabelas, gráficos de colunas, pictóricos e de linhas, com e sem uso de tecnologias digitais, e apresentar texto escrito sobre a finalidade da pesquisa e a síntese dos resultados.","et":"EF","anos":[5]},{"codigo":"EF06MA01","texto":"Comparar, ordenar, ler e escrever números naturais e números racionais cuja representação decimal é finita, fazendo uso da reta numérica.","et":"EF","anos":[6]},{"codigo":"EF06MA02","texto":"Reconhecer o sistema de numeração decimal, como o que prevaleceu no mundo ocidental, e destacar semelhanças e diferenças com outros sistemas, de modo a sistematizar suas principais características (base, valor posicional e função do zero), utilizando, inclusive, a composição e decomposição de números naturais e números racionais em sua representação decimal.","et":"EF","anos":[6]},{"codigo":"EF06MA03","texto":"Resolver e elaborar problemas que envolvam cálculos (mentais ou escritos, exatos ou aproximados) com números naturais, por meio de estratégias variadas, com compreensão dos processos neles envolvidos com e sem uso de calculadora.","et":"EF","anos":[6]},{"codigo":"EF06MA04","texto":"Construir algoritmo em linguagem natural e representá-lo por fluxograma que indique a resolução de um problema simples (por exemplo, se um número natural qualquer é par).","et":"EF","anos":[6]},{"codigo":"EF06MA05","texto":"Classificar números naturais em primos e compostos, estabelecer relações entre números, expressas pelos termos “é múltiplo de”, “é divisor de”, “é fator de”, e estabelecer, por meio de investigações, critérios de divisibilidade por 2, 3, 4, 5, 6, 8, 9, 10, 100 e 1000.","et":"EF","anos":[6]},{"codigo":"EF06MA06","texto":"Resolver e elaborar problemas que envolvam as ideias de múltiplo e de divisor.","et":"EF","anos":[6]},{"codigo":"EF06MA07","texto":"Compreender, comparar e ordenar frações associadas às ideias de partes de inteiros e resultado de divisão, identificando frações equivalentes.","et":"EF","anos":[6]},{"codigo":"EF06MA08","texto":"Reconhecer que os números racionais positivos podem ser expressos nas formas fracionária e decimal, estabelecer relações entre essas representações, passando de uma representação para outra, e relacioná-los a pontos na reta numérica.","et":"EF","anos":[6]},{"codigo":"EF06MA09","texto":"Resolver e elaborar problemas que envolvam o cálculo da fração de uma quantidade e cujo resultado seja um número natural, com e sem uso de calculadora.","et":"EF","anos":[6]},{"codigo":"EF06MA10","texto":"Resolver e elaborar problemas que envolvam adição ou subtração com números racionais positivos na representação fracionária.","et":"EF","anos":[6]},{"codigo":"EF06MA11","texto":"Resolver e elaborar problemas com números racionais positivos na representação decimal, envolvendo as quatro operações fundamentais e a potenciação, por meio de estratégias diversas, utilizando estimativas e arredondamentos para verificar a razoabilidade de respostas, com e sem uso de calculadora.","et":"EF","anos":[6]},{"codigo":"EF06MA12","texto":"Fazer estimativas de quantidades e aproximar números para múltiplos da potência de 10 mais próxima.","et":"EF","anos":[6]},{"codigo":"EF06MA13","texto":"Resolver e elaborar problemas que envolvam porcentagens, com base na ideia de proporcionalidade, sem fazer uso da “regra de três”, utilizando estratégias pessoais, cálculo mental e calculadora, em contextos de educação financeira, entre outros.","et":"EF","anos":[6]},{"codigo":"EF06MA14","texto":"Reconhecer que a relação de igualdade matemática não se altera ao adicionar, subtrair, multiplicar ou dividir os seus dois membros por um mesmo número e utilizar essa noção para determinar valores desconhecidos na resolução de problemas.","et":"EF","anos":[6]},{"codigo":"EF06MA15","texto":"Resolver e elaborar problemas que envolvam a partilha de uma quantidade em duas partes desiguais, envolvendo relações aditivas e multiplicativas, bem como a razão entre as partes e entre uma das partes e o todo.","et":"EF","anos":[6]},{"codigo":"EF06MA16","texto":"Associar pares ordenados de números a pontos do plano cartesiano do 1º quadrante, em situações como a localização dos vértices de um polígono.","et":"EF","anos":[6]},{"codigo":"EF06MA17","texto":"Quantificar e estabelecer relações entre o número de vértices, faces e arestas de prismas e pirâmides, em função do seu polígono da base, para resolver problemas e desenvolver a percepção espacial.","et":"EF","anos":[6]},{"codigo":"EF06MA18","texto":"Reconhecer, nomear e comparar polígonos, considerando lados, vértices e ângulos, e classificá-los em regulares e não regulares, tanto em suas representações no plano como em faces de poliedros.","et":"EF","anos":[6]},{"codigo":"EF06MA19","texto":"Identificar características dos triângulos e classificá-los em relação às medidas dos lados e dos ângulos.","et":"EF","anos":[6]},{"codigo":"EF06MA20","texto":"Identificar características dos quadriláteros, classificá-los em relação a lados e a ângulos e reconhecer a inclusão e a intersecção de classes entre eles.","et":"EF","anos":[6]},{"codigo":"EF06MA21","texto":"Construir figuras planas semelhantes em situações de ampliação e de redução, com o uso de malhas quadriculadas, plano cartesiano ou tecnologias digitais.","et":"EF","anos":[6]},{"codigo":"EF06MA22","texto":"Utilizar instrumentos, como réguas e esquadros, ou softwares para representações de retas paralelas e perpendiculares e construção de quadriláteros, entre outros.","et":"EF","anos":[6]},{"codigo":"EF06MA23","texto":"Construir algoritmo para resolver situações passo a passo (como na construção de dobraduras ou na indicação de deslocamento de um objeto no plano segundo pontos de referência e distâncias fornecidas etc.).","et":"EF","anos":[6]},{"codigo":"EF06MA24","texto":"Resolver e elaborar problemas que envolvam as grandezas comprimento, massa, tempo, temperatura, área (triângulos e retângulos), capacidade e volume (sólidos formados por blocos retangulares), sem uso de fórmulas, inseridos, sempre que possível, em contextos oriundos de situações reais e/ou relacionadas às outras áreas do conhecimento.","et":"EF","anos":[6]},{"codigo":"EF06MA25","texto":"Reconhecer a abertura do ângulo como grandeza associada às figuras geométricas.","et":"EF","anos":[6]},{"codigo":"EF06MA26","texto":"Resolver problemas que envolvam a noção de ângulo em diferentes contextos e em situações reais, como ângulo de visão.","et":"EF","anos":[6]},{"codigo":"EF06MA27","texto":"Determinar medidas da abertura de ângulos, por meio de transferidor e/ou tecnologias digitais.","et":"EF","anos":[6]},{"codigo":"EF06MA28","texto":"Interpretar, descrever e desenhar plantas baixas simples de residências e vistas aéreas.","et":"EF","anos":[6]},{"codigo":"EF06MA29","texto":"Analisar e descrever mudanças que ocorrem no perímetro e na área de um quadrado ao se ampliarem ou reduzirem, igualmente, as medidas de seus lados, para compreender que o perímetro é proporcional à medida do lado, o que não ocorre com a área.","et":"EF","anos":[6]},{"codigo":"EF06MA30","texto":"Calcular a probabilidade de um evento aleatório, expressando-a por número racional (forma fracionária, decimal e percentual) e comparar esse número com a probabilidade obtida por meio de experimentos sucessivos.","et":"EF","anos":[6]},{"codigo":"EF06MA31","texto":"Identificar as variáveis e suas frequências e os elementos constitutivos (título, eixos, legendas, fontes e datas) em diferentes tipos de gráfico.","et":"EF","anos":[6]},{"codigo":"EF06MA32","texto":"Interpretar e resolver situações que envolvam dados de pesquisas sobre contextos ambientais, sustentabilidade, trânsito, consumo responsável, entre outros, apresentadas pela mídia em tabelas e em diferentes tipos de gráficos e redigir textos escritos com o objetivo de sintetizar conclusões.","et":"EF","anos":[6]},{"codigo":"EF06MA33","texto":"Planejar e coletar dados de pesquisa referente a práticas sociais escolhidas pelos alunos e fazer uso de planilhas eletrônicas para registro, representação e interpretação das informações, em tabelas, vários tipos de gráficos e texto.","et":"EF","anos":[6]},{"codigo":"EF06MA34","texto":"Interpretar e desenvolver fluxogramas simples, identificando as relações entre os objetos representados (por exemplo, posição de cidades considerando as estradas que as unem, hierarquia dos funcionários de uma empresa etc.).","et":"EF","anos":[6]},{"codigo":"EF07MA01","texto":"Resolver e elaborar problemas com números naturais, envolvendo as noções de divisor e de múltiplo, podendo incluir máximo divisor comum ou mínimo múltiplo comum, por meio de estratégias diversas, sem a aplicação de algoritmos.","et":"EF","anos":[7]},{"codigo":"EF07MA02","texto":"Resolver e elaborar problemas que envolvam porcentagens, como os que lidam com acréscimos e decréscimos simples, utilizando estratégias pessoais, cálculo mental e calculadora, no contexto de educação financeira, entre outros.","et":"EF","anos":[7]},{"codigo":"EF07MA03","texto":"Comparar e ordenar números inteiros em diferentes contextos, incluindo o histórico, associá-los a pontos da reta numérica e utilizá-los em situações que envolvam adição e subtração.","et":"EF","anos":[7]},{"codigo":"EF07MA04","texto":"Resolver e elaborar problemas que envolvam operações com números inteiros.","et":"EF","anos":[7]},{"codigo":"EF07MA05","texto":"Resolver um mesmo problema utilizando diferentes algoritmos.","et":"EF","anos":[7]},{"codigo":"EF07MA06","texto":"Reconhecer que as resoluções de um grupo de problemas que têm a mesma estrutura podem ser obtidas utilizando os mesmos procedimentos.","et":"EF","anos":[7]},{"codigo":"EF07MA07","texto":"Representar por meio de um fluxograma os passos utilizados para resolver um grupo de problemas.","et":"EF","anos":[7]},{"codigo":"EF07MA08","texto":"Comparar e ordenar frações associadas às ideias de partes de inteiros, resultado da divisão, razão e operador.","et":"EF","anos":[7]},{"codigo":"EF07MA09","texto":"Utilizar, na resolução de problemas, a associação entre razão e fração, como a fração 2/3 para expressar a razão de duas partes de uma grandeza para três partes da mesma ou três partes de outra grandeza.","et":"EF","anos":[7]},{"codigo":"EF07MA10","texto":"Comparar e ordenar números racionais em diferentes contextos e associá-los a pontos da reta numérica.","et":"EF","anos":[7]},{"codigo":"EF07MA11","texto":"Compreender e utilizar a multiplicação e a divisão de números racionais, a relação entre elas e suas propriedades operatórias.","et":"EF","anos":[7]},{"codigo":"EF07MA12","texto":"Resolver e elaborar problemas que envolvam as operações com números racionais.","et":"EF","anos":[7]},{"codigo":"EF07MA13","texto":"Compreender a ideia de variável, representada por letra ou símbolo, para expressar relação entre duas grandezas, diferenciando-a da ideia de incógnita.","et":"EF","anos":[7]},{"codigo":"EF07MA14","texto":"Classificar sequências em recursivas e não recursivas, reconhecendo que o conceito de recursão está presente não apenas na matemática, mas também nas artes e na literatura.","et":"EF","anos":[7]},{"codigo":"EF07MA15","texto":"Utilizar a simbologia algébrica para expressar regularidades encontradas em sequências numéricas.","et":"EF","anos":[7]},{"codigo":"EF07MA16","texto":"Reconhecer se duas expressões algébricas obtidas para descrever a regularidade de uma mesma sequência numérica são ou não equivalentes.","et":"EF","anos":[7]},{"codigo":"EF07MA17","texto":"Resolver e elaborar problemas que envolvam variação de proporcionalidade direta e de proporcionalidade inversa entre duas grandezas, utilizando sentença algébrica para expressar a relação entre elas.","et":"EF","anos":[7]},{"codigo":"EF07MA18","texto":"Resolver e elaborar problemas que possam ser representados por equações polinomiais de 1º grau, redutíveis à forma ax + b = c, fazendo uso das propriedades da igualdade.","et":"EF","anos":[7]},{"codigo":"EF07MA19","texto":"Realizar transformações de polígonos representados no plano cartesiano, decorrentes da multiplicação das coordenadas de seus vértices por um número inteiro.","et":"EF","anos":[7]},{"codigo":"EF07MA20","texto":"Reconhecer e representar, no plano cartesiano, o simétrico de figuras em relação aos eixos e à origem.","et":"EF","anos":[7]},{"codigo":"EF07MA21","texto":"Reconhecer e construir figuras obtidas por simetrias de translação, rotação e reflexão, usando instrumentos de desenho ou softwares de geometria dinâmica e vincular esse estudo a representações planas de obras de arte, elementos arquitetônicos, entre outros.","et":"EF","anos":[7]},{"codigo":"EF07MA22","texto":"Construir circunferências, utilizando compasso, reconhecê-las como lugar geométrico e utilizá-las para fazer composições artísticas e resolver problemas que envolvam objetos equidistantes.","et":"EF","anos":[7]},{"codigo":"EF07MA23","texto":"Verificar relações entre os ângulos formados por retas paralelas cortadas por uma transversal, com e sem uso de softwares de geometria dinâmica.","et":"EF","anos":[7]},{"codigo":"EF07MA24","texto":"Construir triângulos, usando régua e compasso, reconhecer a condição de existência do triângulo quanto à medida dos lados e verificar que a soma das medidas dos ângulos internos de um triângulo é 180°.","et":"EF","anos":[7]},{"codigo":"EF07MA25","texto":"Reconhecer a rigidez geométrica dos triângulos e suas aplicações, como na construção de estruturas arquitetônicas (telhados, estruturas metálicas e outras) ou nas artes plásticas.","et":"EF","anos":[7]},{"codigo":"EF07MA26","texto":"Descrever, por escrito e por meio de um fluxograma, um algoritmo para a construção de um triângulo qualquer, conhecidas as medidas dos três lados.","et":"EF","anos":[7]},{"codigo":"EF07MA27","texto":"Calcular medidas de ângulos internos de polígonos regulares, sem o uso de fórmulas, e estabelecer relações entre ângulos internos e externos de polígonos, preferencialmente vinculadas à construção de mosaicos e de ladrilhamentos.","et":"EF","anos":[7]},{"codigo":"EF07MA28","texto":"Descrever, por escrito e por meio de um fluxograma, um algoritmo para a construção de um polígono regular (como quadrado e triângulo equilátero), conhecida a medida de seu lado.","et":"EF","anos":[7]},{"codigo":"EF07MA29","texto":"Resolver e elaborar problemas que envolvam medidas de grandezas inseridos em contextos oriundos de situações cotidianas ou de outras áreas do conhecimento, reconhecendo que toda medida empírica é aproximada.","et":"EF","anos":[7]},{"codigo":"EF07MA30","texto":"Resolver e elaborar problemas de cálculo de medida do volume de blocos retangulares, envolvendo as unidades usuais (metro cúbico, decímetro cúbico e centímetro cúbico).","et":"EF","anos":[7]},{"codigo":"EF07MA31","texto":"Estabelecer expressões de cálculo de área de triângulos e de quadriláteros.","et":"EF","anos":[7]},{"codigo":"EF07MA32","texto":"Resolver e elaborar problemas de cálculo de medida de área de figuras planas que podem ser decompostas por quadrados, retângulos e/ou triângulos, utilizando a equivalência entre áreas.","et":"EF","anos":[7]},{"codigo":"EF07MA33","texto":"Estabelecer o número π como a razão entre a medida de uma circunferência e seu diâmetro, para compreender e resolver problemas, inclusive os de natureza histórica.","et":"EF","anos":[7]},{"codigo":"EF07MA34","texto":"Planejar e realizar experimentos aleatórios ou simulações que envolvem cálculo de probabilidades ou estimativas por meio de frequência de ocorrências.","et":"EF","anos":[7]},{"codigo":"EF07MA35","texto":"Compreender, em contextos significativos, o significado de média estatística como indicador da tendência de uma pesquisa, calcular seu valor e relacioná-lo, intuitivamente, com a amplitude do conjunto de dados.","et":"EF","anos":[7]},{"codigo":"EF07MA36","texto":"Planejar e realizar pesquisa envolvendo tema da realidade social, identificando a necessidade de ser censitária ou de usar amostra, e interpretar os dados para comunicá-los por meio de relatório escrito, tabelas e gráficos, com o apoio de planilhas eletrônicas.","et":"EF","anos":[7]},{"codigo":"EF07MA37","texto":"Interpretar e analisar dados apresentados em gráfico de setores divulgados pela mídia e compreender quando é possível ou conveniente sua utilização.","et":"EF","anos":[7]},{"codigo":"EF08MA01","texto":"Efetuar cálculos com potências de expoentes inteiros e aplicar esse conhecimento na representação de números em notação científica.","et":"EF","anos":[8]},{"codigo":"EF08MA02","texto":"Resolver e elaborar problemas usando a relação entre potenciação e radiciação, para representar uma raiz como potência de expoente fracionário.","et":"EF","anos":[8]},{"codigo":"EF08MA03","texto":"Resolver e elaborar problemas de contagem cuja resolução envolva a aplicação do princípio multiplicativo.","et":"EF","anos":[8]},{"codigo":"EF08MA04","texto":"Resolver e elaborar problemas, envolvendo cálculo de porcentagens, incluindo o uso de tecnologias digitais.","et":"EF","anos":[8]},{"codigo":"EF08MA05","texto":"Reconhecer e utilizar procedimentos para a obtenção de uma fração geratriz para uma dízima periódica.","et":"EF","anos":[8]},{"codigo":"EF08MA06","texto":"Resolver e elaborar problemas que envolvam cálculo do valor numérico de expressões algébricas, utilizando as propriedades das operações.","et":"EF","anos":[8]},{"codigo":"EF08MA07","texto":"Associar uma equação linear de 1º grau com duas incógnitas a uma reta no plano cartesiano.","et":"EF","anos":[8]},{"codigo":"EF08MA08","texto":"Resolver e elaborar problemas relacionados ao seu contexto próximo, que possam ser representados por sistemas de equações de 1º grau com duas incógnitas e interpretá-los, utilizando, inclusive, o plano cartesiano como recurso.","et":"EF","anos":[8]},{"codigo":"EF08MA09","texto":"Resolver e elaborar, com e sem uso de tecnologias, problemas que possam ser representados por equações polinomiais de 2º grau do tipo ax2 = b.","et":"EF","anos":[8]},{"codigo":"EF08MA10","texto":"Identificar a regularidade de uma sequência numérica ou figural não recursiva e construir um algoritmo por meio de um fluxograma que permita indicar os números ou as figuras seguintes.","et":"EF","anos":[8]},{"codigo":"EF08MA11","texto":"Identificar a regularidade de uma sequência numérica recursiva e construir um algoritmo por meio de um fluxograma que permita indicar os números seguintes.","et":"EF","anos":[8]},{"codigo":"EF08MA12","texto":"Identificar a natureza da variação de duas grandezas, diretamente, inversamente proporcionais ou não proporcionais, expressando a relação existente por meio de sentença algébrica e representá-la no plano cartesiano.","et":"EF","anos":[8]},{"codigo":"EF08MA13","texto":"Resolver e elaborar problemas que envolvam grandezas diretamente ou inversamente proporcionais, por meio de estratégias variadas.","et":"EF","anos":[8]},{"codigo":"EF08MA14","texto":"Demonstrar propriedades de quadriláteros por meio da identificação da congruência de triângulos.","et":"EF","anos":[8]},{"codigo":"EF08MA15","texto":"Construir, utilizando instrumentos de desenho ou softwares de geometria dinâmica, mediatriz, bissetriz, ângulos de 90°, 60°, 45° e 30° e polígonos regulares.","et":"EF","anos":[8]},{"codigo":"EF08MA16","texto":"Descrever, por escrito e por meio de um fluxograma, um algoritmo para a construção de um hexágono regular de qualquer área, a partir da medida do ângulo central e da utilização de esquadros e compasso.","et":"EF","anos":[8]},{"codigo":"EF08MA17","texto":"Aplicar os conceitos de mediatriz e bissetriz como lugares geométricos na resolução de problemas.","et":"EF","anos":[8]},{"codigo":"EF08MA18","texto":"Reconhecer e construir figuras obtidas por composições de transformações geométricas (translação, reflexão e rotação), com o uso de instrumentos de desenho ou de softwares de geometria dinâmica.","et":"EF","anos":[8]},{"codigo":"EF08MA19","texto":"Resolver e elaborar problemas que envolvam medidas de área de figuras geométricas, utilizando expressões de cálculo de área (quadriláteros, triângulos e círculos), em situações como determinar medida de terrenos.","et":"EF","anos":[8]},{"codigo":"EF08MA20","texto":"Reconhecer a relação entre um litro e um decímetro cúbico e a relação entre litro e metro cúbico, para resolver problemas de cálculo de capacidade de recipientes.","et":"EF","anos":[8]},{"codigo":"EF08MA21","texto":"Resolver e elaborar problemas que envolvam o cálculo do volume de recipiente cujo formato é o de um bloco retangular.","et":"EF","anos":[8]},{"codigo":"EF08MA22","texto":"Calcular a probabilidade de eventos, com base na construção do espaço amostral, utilizando o princípio multiplicativo, e reconhecer que a soma das probabilidades de todos os elementos do espaço amostral é igual a 1.","et":"EF","anos":[8]},{"codigo":"EF08MA23","texto":"Avaliar a adequação de diferentes tipos de gráficos para representar um conjunto de dados de uma pesquisa.","et":"EF","anos":[8]},{"codigo":"EF08MA24","texto":"Classificar as frequências de uma variável contínua de uma pesquisa em classes, de modo que resumam os dados de maneira adequada para a tomada de decisões.","et":"EF","anos":[8]},{"codigo":"EF08MA25","texto":"Obter os valores de medidas de tendência central de uma pesquisa estatística (média, moda e mediana) com a compreensão de seus significados e relacioná-los com a dispersão de dados, indicada pela amplitude.","et":"EF","anos":[8]},{"codigo":"EF08MA26","texto":"Selecionar razões, de diferentes naturezas (física, ética ou econômica), que justificam a realização de pesquisas amostrais e não censitárias, e reconhecer que a seleção da amostra pode ser feita de diferentes maneiras (amostra casual simples, sistemática e estratificada).","et":"EF","anos":[8]},{"codigo":"EF08MA27","texto":"Planejar e executar pesquisa amostral, selecionando uma técnica de amostragem adequada, e escrever relatório que contenha os gráficos apropriados para representar os conjuntos de dados, destacando aspectos como as medidas de tendência central, a amplitude e as conclusões.","et":"EF","anos":[8]},{"codigo":"EF09MA01","texto":"Reconhecer que, uma vez fixada uma unidade de comprimento, existem segmentos de reta cujo comprimento não é expresso por número racional (como as medidas de diagonais de um polígono e alturas de um triângulo, quando se toma a medida de cada lado como unidade).","et":"EF","anos":[9]},{"codigo":"EF09MA02","texto":"Reconhecer um número irracional como um número real cuja representação decimal é infinita e não periódica, e estimar a localização de alguns deles na reta numérica.","et":"EF","anos":[9]},{"codigo":"EF09MA03","texto":"Efetuar cálculos com números reais, inclusive potências com expoentes fracionários.","et":"EF","anos":[9]},{"codigo":"EF09MA04","texto":"Resolver e elaborar problemas com números reais, inclusive em notação científica, envolvendo diferentes operações.","et":"EF","anos":[9]},{"codigo":"EF09MA05","texto":"Resolver e elaborar problemas que envolvam porcentagens, com a ideia de aplicação de percentuais sucessivos e a determinação das taxas percentuais, preferencialmente com o uso de tecnologias digitais, no contexto da educação financeira.","et":"EF","anos":[9]},{"codigo":"EF09MA06","texto":"Compreender as funções como relações de dependência unívoca entre duas variáveis e suas representações numérica, algébrica e gráfica e utilizar esse conceito para analisar situações que envolvam relações funcionais entre duas variáveis.","et":"EF","anos":[9]},{"codigo":"EF09MA07","texto":"Resolver problemas que envolvam a razão entre duas grandezas de espécies diferentes, como velocidade e densidade demográfica.","et":"EF","anos":[9]},{"codigo":"EF09MA08","texto":"Resolver e elaborar problemas que envolvam relações de proporcionalidade direta e inversa entre duas ou mais grandezas, inclusive escalas, divisão em partes proporcionais e taxa de variação, em contextos socioculturais, ambientais e de outras áreas.","et":"EF","anos":[9]},{"codigo":"EF09MA09","texto":"Compreender os processos de fatoração de expressões algébricas, com base em suas relações com os produtos notáveis, para resolver e elaborar problemas que possam ser representados por equações polinomiais do 2º grau.","et":"EF","anos":[9]},{"codigo":"EF09MA10","texto":"Demonstrar relações simples entre os ângulos formados por retas paralelas cortadas por uma transversal.","et":"EF","anos":[9]},{"codigo":"EF09MA11","texto":"Resolver problemas por meio do estabelecimento de relações entre arcos, ângulos centrais e ângulos inscritos na circunferência, fazendo uso, inclusive, de softwares de geometria dinâmica.","et":"EF","anos":[9]},{"codigo":"EF09MA12","texto":"Reconhecer as condições necessárias e suficientes para que dois triângulos sejam semelhantes.","et":"EF","anos":[9]},{"codigo":"EF09MA13","texto":"Demonstrar relações métricas do triângulo retângulo, entre elas o teorema de Pitágoras, utilizando, inclusive, a semelhança de triângulos.","et":"EF","anos":[9]},{"codigo":"EF09MA14","texto":"Resolver e elaborar problemas de aplicação do teorema de Pitágoras ou das relações de proporcionalidade envolvendo retas paralelas cortadas por secantes.","et":"EF","anos":[9]},{"codigo":"EF09MA15","texto":"Descrever, por escrito e por meio de um fluxograma, um algoritmo para a construção de um polígono regular cuja medida do lado é conhecida, utilizando régua e compasso, como também softwares.","et":"EF","anos":[9]},{"codigo":"EF09MA16","texto":"Determinar o ponto médio de um segmento de reta e a distância entre dois pontos quaisquer, dadas as coordenadas desses pontos no plano cartesiano, sem o uso de fórmulas, e utilizar esse conhecimento para calcular, por exemplo, medidas de perímetros e áreas de figuras planas construídas no plano.","et":"EF","anos":[9]},{"codigo":"EF09MA17","texto":"Reconhecer vistas ortogonais de figuras espaciais e aplicar esse conhecimento para desenhar objetos em perspectiva.","et":"EF","anos":[9]},{"codigo":"EF09MA18","texto":"Reconhecer e empregar unidades usadas para expressar medidas muito grandes ou muito pequenas, tais como distância entre planetas e sistemas solares, tamanho de vírus ou de células, capacidade de armazenamento de computadores, entre outros.","et":"EF","anos":[9]},{"codigo":"EF09MA19","texto":"Resolver e elaborar problemas que envolvam medidas de volumes de prismas e de cilindros retos, inclusive com uso de expressões de cálculo, em situações cotidianas.","et":"EF","anos":[9]},{"codigo":"EF09MA20","texto":"Reconhecer, em experimentos aleatórios, eventos independentes e dependentes e calcular a probabilidade de sua ocorrência, nos dois casos.","et":"EF","anos":[9]},{"codigo":"EF09MA21","texto":"Analisar e identificar, em gráficos divulgados pela mídia, os elementos que podem induzir, às vezes propositadamente, erros de leitura, como escalas inapropriadas, legendas não explicitadas corretamente, omissão de informações importantes (fontes e datas), entre outros.","et":"EF","anos":[9]},{"codigo":"EF09MA22","texto":"Escolher e construir o gráfico mais adequado (colunas, setores, linhas), com ou sem uso de planilhas eletrônicas, para apresentar um determinado conjunto de dados, destacando aspectos como as medidas de tendência central.","et":"EF","anos":[9]},{"codigo":"EF09MA23","texto":"Planejar e executar pesquisa amostral envolvendo tema da realidade social e comunicar os resultados por meio de relatório contendo avaliação de medidas de tendência central e da amplitude, tabelas e gráficos adequados, construídos com o apoio de planilhas eletrônicas.","et":"EF","anos":[9]},{"codigo":"EM13MAT101","texto":"Interpretar criticamente situações econômicas, sociais e fatos relativos às Ciências da Natureza que envolvam a variação de grandezas, pela análise dos gráficos das funções representadas e das taxas de variação, com ou sem apoio de tecnologias digitais.","et":"EM"},{"codigo":"EM13MAT102","texto":"Analisar tabelas, gráficos e amostras de pesquisas estatísticas apresentadas em relatórios divulgados por diferentes meios de comunicação, identificando, quando for o caso, inadequações que possam induzir a erros de interpretação, como escalas e amostras não apropriadas.","et":"EM"},{"codigo":"EM13MAT103","texto":"Interpretar e compreender textos científicos ou divulgados pelas mídias, que empregam unidades de medida de diferentes grandezas e as conversões possíveis entre elas, adotadas ou não pelo Sistema Internacional (SI), como as de armazenamento e velocidade de transferência de dados, ligadas aos avanços tecnológicos.","et":"EM"},{"codigo":"EM13MAT104","texto":"Interpretar taxas e índices de natureza socioeconômica (índice de desenvolvimento humano, taxas de inflação, entre outros), investigando os processos de cálculo desses números, para analisar criticamente a realidade e produzir argumentos.","et":"EM"},{"codigo":"EM13MAT105","texto":"Utilizar as noções de transformações isométricas (translação, reflexão, rotação e composições destas) e transformações homotéticas para construir figuras e analisar elementos da natureza e diferentes produções humanas (fractais, construções civis, obras de arte, entre outras).","et":"EM"},{"codigo":"EM13MAT106","texto":"Identificar situações da vida cotidiana nas quais seja necessário fazer escolhas levando-se em conta os riscos probabilísticos (usar este ou aquele método contraceptivo, optar por um tratamento médico em detrimento de outro etc.).","et":"EM"},{"codigo":"EM13MAT201","texto":"Propor ou participar de ações adequadas às demandas da região, preferencialmente para sua comunidade, envolvendo medições e cálculos de perímetro, de área, de volume, de capacidade ou de massa.","et":"EM"},{"codigo":"EM13MAT202","texto":"Planejar e executar pesquisa amostral sobre questões relevantes, usando dados coletados diretamente ou em diferentes fontes, e comunicar os resultados por meio de relatório contendo gráficos e interpretação das medidas de tendência central e das medidas de dispersão (amplitude e desvio padrão), utilizando ou não recursos tecnológicos.","et":"EM"},{"codigo":"EM13MAT203","texto":"Aplicar conceitos matemáticos no planejamento, na execução e na análise de ações envolvendo a utilização de aplicativos e a criação de planilhas (para o controle de orçamento familiar, simuladores de cálculos de juros simples e compostos, entre outros), para tomar decisões.","et":"EM"},{"codigo":"EM13MAT301","texto":"Resolver e elaborar problemas do cotidiano, da Matemática e de outras áreas do conhecimento, que envolvem equações lineares simultâneas, usando técnicas algébricas e gráficas, com ou sem apoio de tecnologias digitais.","et":"EM"},{"codigo":"EM13MAT302","texto":"Construir modelos empregando as funções polinomiais de 1º ou 2º graus, para resolver problemas em contextos diversos, com ou sem apoio de tecnologias digitais.","et":"EM"},{"codigo":"EM13MAT303","texto":"Interpretar e comparar situações que envolvam juros simples com as que envolvem juros compostos, por meio de representações gráficas ou análise de planilhas, destacando o crescimento linear ou exponencial de cada caso.","et":"EM"},{"codigo":"EM13MAT304","texto":"Resolver e elaborar problemas com funções exponenciais nos quais seja necessário compreender e interpretar a variação das grandezas envolvidas, em contextos como o da Matemática Financeira, entre outros.","et":"EM"},{"codigo":"EM13MAT305","texto":"Resolver e elaborar problemas com funções logarítmicas nos quais seja necessário compreender e interpretar a variação das grandezas envolvidas, em contextos como os de abalos sísmicos, pH, radioatividade, Matemática Financeira, entre outros.","et":"EM"},{"codigo":"EM13MAT306","texto":"Resolver e elaborar problemas em contextos que envolvem fenômenos periódicos reais (ondas sonoras, fases da lua, movimentos cíclicos, entre outros) e comparar suas representações com as funções seno e cosseno, no plano cartesiano, com ou sem apoio de aplicativos de álgebra e geometria.","et":"EM"},{"codigo":"EM13MAT307","texto":"Empregar diferentes métodos para a obtenção da medida da área de uma superfície (reconfigurações, aproximação por cortes etc.) e deduzir expressões de cálculo para aplicá-las em situações reais (como o remanejamento e a distribuição de plantações, entre outros), com ou sem apoio de tecnologias digitais.","et":"EM"},{"codigo":"EM13MAT308","texto":"Aplicar as relações métricas, incluindo as leis do seno e do cosseno ou as noções de congruência e semelhança, para resolver e elaborar problemas que envolvem triângulos, em variados contextos.","et":"EM"},{"codigo":"EM13MAT309","texto":"Resolver e elaborar problemas que envolvem o cálculo de áreas totais e de volumes de prismas, pirâmides e corpos redondos em situações reais (como o cálculo do gasto de material para revestimento ou pinturas de objetos cujos formatos sejam composições dos sólidos estudados), com ou sem apoio de tecnologias digitais.","et":"EM"},{"codigo":"EM13MAT310","texto":"Resolver e elaborar problemas de contagem envolvendo agrupamentos ordenáveis ou não de elementos, por meio dos princípios multiplicativo e aditivo, recorrendo a estratégias diversas, como o diagrama de árvore.","et":"EM"},{"codigo":"EM13MAT311","texto":"Identificar e descrever o espaço amostral de eventos aleatórios, realizando contagem das possibilidades, para resolver e elaborar problemas que envolvem o cálculo da probabilidade.","et":"EM"},{"codigo":"EM13MAT312","texto":"Resolver e elaborar problemas que envolvem o cálculo de probabilidade de eventos em experimentos aleatórios sucessivos.","et":"EM"},{"codigo":"EM13MAT313","texto":"Utilizar, quando necessário, a notação científica para expressar uma medida, compreendendo as noções de algarismos significativos e algarismos duvidosos, e reconhecendo que toda medida é inevitavelmente acompanhada de erro.","et":"EM"},{"codigo":"EM13MAT314","texto":"Resolver e elaborar problemas que envolvem grandezas determinadas pela razão ou pelo produto de outras (velocidade, densidade demográfica, energia elétrica etc.).","et":"EM"},{"codigo":"EM13MAT315","texto":"Investigar e registrar, por meio de um fluxograma, quando possível, um algoritmo que resolve um problema.","et":"EM"},{"codigo":"EM13MAT316","texto":"Resolver e elaborar problemas, em diferentes contextos, que envolvem cálculo e interpretação das medidas de tendência central (média, moda, mediana) e das medidas de dispersão (amplitude, variância e desvio padrão).","et":"EM"},{"codigo":"EM13MAT401","texto":"Converter representações algébricas de funções polinomiais de 1º grau em representações geométricas no plano cartesiano, distinguindo os casos nos quais o comportamento é proporcional, recorrendo ou não a softwares ou aplicativos de álgebra e geometria dinâmica.","et":"EM"},{"codigo":"EM13MAT402","texto":"Converter representações algébricas de funções polinomiais de 2º grau em representações geométricas no plano cartesiano, distinguindo os casos nos quais uma variável for diretamente proporcional ao quadrado da outra, recorrendo ou não a softwares ou aplicativos de álgebra e geometria dinâmica, entre outros materiais.","et":"EM"},{"codigo":"EM13MAT403","texto":"Analisar e estabelecer relações, com ou sem apoio de tecnologias digitais, entre as representações de funções exponencial e logarítmica expressas em tabelas e em plano cartesiano, para identificar as características fundamentais (domínio, imagem, crescimento) de cada função.","et":"EM"},{"codigo":"EM13MAT404","texto":"Analisar funções definidas por uma ou mais sentenças (tabela do Imposto de Renda, contas de luz, água, gás etc.), em suas representações algébrica e gráfica, identificando domínios de validade, imagem, crescimento e decrescimento, e convertendo essas representações de uma para outra, com ou sem apoio de tecnologias digitais.","et":"EM"},{"codigo":"EM13MAT405","texto":"Utilizar conceitos iniciais de uma linguagem de programação na implementação de algoritmos escritos em linguagem corrente e/ou matemática.","et":"EM"},{"codigo":"EM13MAT406","texto":"Construir e interpretar tabelas e gráficos de frequências com base em dados obtidos em pesquisas por amostras estatísticas, incluindo ou não o uso de softwares que inter-relacionem estatística, geometria e álgebra.","et":"EM"},{"codigo":"EM13MAT407","texto":"Interpretar e comparar conjuntos de dados estatísticos por meio de diferentes diagramas e gráficos (histograma, de caixa (box-plot), de ramos e folhas, entre outros), reconhecendo os mais eficientes para sua análise.","et":"EM"},{"codigo":"EM13MAT501","texto":"Investigar relações entre números expressos em tabelas para representá-los no plano cartesiano, identificando padrões e criando conjecturas para generalizar e expressar algebricamente essa generalização, reconhecendo quando essa representação é de função polinomial de 1º grau.","et":"EM"},{"codigo":"EM13MAT502","texto":"Investigar relações entre números expressos em tabelas para representá-los no plano cartesiano, identificando padrões e criando conjecturas para generalizar e expressar algebricamente essa generalização, reconhecendo quando essa representação é de função polinomial de 2º grau do tipo y = ax2.","et":"EM"},{"codigo":"EM13MAT503","texto":"Investigar pontos de máximo ou de mínimo de funções quadráticas em contextos envolvendo superfícies, Matemática Financeira ou Cinemática, entre outros, com apoio de tecnologias digitais.","et":"EM"},{"codigo":"EM13MAT504","texto":"Investigar processos de obtenção da medida do volume de prismas, pirâmides, cilindros e cones, incluindo o princípio de Cavalieri, para a obtenção das fórmulas de cálculo da medida do volume dessas figuras.","et":"EM"},{"codigo":"EM13MAT505","texto":"Resolver problemas sobre ladrilhamento do plano, com ou sem apoio de aplicativos de geometria dinâmica, para conjecturar a respeito dos tipos ou composição de polígonos que podem ser utilizados em ladrilhamento, generalizando padrões observados.","et":"EM"},{"codigo":"EM13MAT506","texto":"Representar graficamente a variação da área e do perímetro de um polígono regular quando os comprimentos de seus lados variam, analisando e classificando as funções envolvidas.","et":"EM"},{"codigo":"EM13MAT507","texto":"Identificar e associar progressões aritméticas (PA) a funções afins de domínios discretos, para análise de propriedades, dedução de algumas fórmulas e resolução de problemas.","et":"EM"},{"codigo":"EM13MAT508","texto":"Identificar e associar progressões geométricas (PG) a funções exponenciais de domínios discretos, para análise de propriedades, dedução de algumas fórmulas e resolução de problemas.","et":"EM"},{"codigo":"EM13MAT509","texto":"Investigar a deformação de ângulos e áreas provocada pelas diferentes projeções usadas em cartografia (como a cilíndrica e a cônica), com ou sem suporte de tecnologia digital.","et":"EM"},{"codigo":"EM13MAT510","texto":"Investigar conjuntos de dados relativos ao comportamento de duas variáveis numéricas, usando ou não tecnologias da informação, e, quando apropriado, levar em conta a variação e utilizar uma reta para descrever a relação observada.","et":"EM"},{"codigo":"EM13MAT511","texto":"Reconhecer a existência de diferentes tipos de espaços amostrais, discretos ou não, e de eventos, equiprováveis ou não, e investigar implicações no cálculo de probabilidades.","et":"EM"}],"Geografia":[{"codigo":"EF01GE01","texto":"Descrever características observadas de seus lugares de vivência (moradia, escola etc.) e identificar semelhanças e diferenças entre esses lugares.","et":"EF","anos":[1]},{"codigo":"EF01GE02","texto":"Identificar semelhanças e diferenças entre jogos e brincadeiras de diferentes épocas e lugares.","et":"EF","anos":[1]},{"codigo":"EF01GE03","texto":"Identificar e relatar semelhanças e diferenças de usos do espaço público (praças, parques) para o lazer e diferentes manifestações.","et":"EF","anos":[1]},{"codigo":"EF01GE04","texto":"Discutir e elaborar, coletivamente, regras de convívio em diferentes espaços (sala de aula, escola etc.).","et":"EF","anos":[1]},{"codigo":"EF01GE05","texto":"Observar e descrever ritmos naturais (dia e noite, variação de temperatura e umidade etc.) em diferentes escalas espaciais e temporais, comparando a sua realidade com outras.","et":"EF","anos":[1]},{"codigo":"EF01GE06","texto":"Descrever e comparar diferentes tipos de moradia ou objetos de uso cotidiano (brinquedos, roupas, mobiliários), considerando técnicas e materiais utilizados em sua produção.","et":"EF","anos":[1]},{"codigo":"EF01GE07","texto":"Descrever atividades de trabalho relacionadas com o dia a dia da sua comunidade.","et":"EF","anos":[1]},{"codigo":"EF01GE08","texto":"Criar mapas mentais e desenhos com base em itinerários, contos literários, histórias inventadas e brincadeiras.","et":"EF","anos":[1]},{"codigo":"EF01GE09","texto":"Elaborar e utilizar mapas simples para localizar elementos do local de vivência, considerando referenciais espaciais (frente e atrás, esquerda e direita, em cima e embaixo, dentro e fora) e tendo o corpo como referência.","et":"EF","anos":[1]},{"codigo":"EF01GE10","texto":"Descrever características de seus lugares de vivência relacionadas aos ritmos da natureza (chuva, vento, calor etc.).","et":"EF","anos":[1]},{"codigo":"EF01GE11","texto":"Associar mudanças de vestuário e hábitos alimentares em sua comunidade ao longo do ano, decorrentes da variação de temperatura e umidade no ambiente.","et":"EF","anos":[1]},{"codigo":"EF02GE01","texto":"Descrever a história das migrações no bairro ou comunidade em que vive.","et":"EF","anos":[2]},{"codigo":"EF02GE02","texto":"Comparar costumes e tradições de diferentes populações inseridas no bairro ou comunidade em que vive, reconhecendo a importância do respeito às diferenças.","et":"EF","anos":[2]},{"codigo":"EF02GE03","texto":"Comparar diferentes meios de transporte e de comunicação, indicando o seu papel na conexão entre lugares, e discutir os riscos para a vida e para o ambiente e seu uso responsável.","et":"EF","anos":[2]},{"codigo":"EF02GE04","texto":"Reconhecer semelhanças e diferenças nos hábitos, nas relações com a natureza e no modo de viver de pessoas em diferentes lugares.","et":"EF","anos":[2]},{"codigo":"EF02GE05","texto":"Analisar mudanças e permanências, comparando imagens de um mesmo lugar em diferentes tempos.","et":"EF","anos":[2]},{"codigo":"EF02GE06","texto":"Relacionar o dia e a noite a diferentes tipos de atividades sociais (horário escolar, comercial, sono etc.).","et":"EF","anos":[2]},{"codigo":"EF02GE07","texto":"Descrever as atividades extrativas (minerais, agropecuárias e industriais) de diferentes lugares, identificando os impactos ambientais.","et":"EF","anos":[2]},{"codigo":"EF02GE08","texto":"Identificar e elaborar diferentes formas de representação (desenhos, mapas mentais, maquetes) para representar componentes da paisagem dos lugares de vivência.","et":"EF","anos":[2]},{"codigo":"EF02GE09","texto":"Identificar objetos e lugares de vivência (escola e moradia) em imagens aéreas e mapas (visão vertical) e fotografias (visão oblíqua).","et":"EF","anos":[2]},{"codigo":"EF02GE10","texto":"Aplicar princípios de localização e posição de objetos (referenciais espaciais, como frente e atrás, esquerda e direita, em cima e embaixo, dentro e fora) por meio de representações espaciais da sala de aula e da escola.","et":"EF","anos":[2]},{"codigo":"EF02GE11","texto":"Reconhecer a importância do solo e da água para a vida, identificando seus diferentes usos (plantação e extração de materiais, entre outras possibilidades) e os impactos desses usos no cotidiano da cidade e do campo.","et":"EF","anos":[2]},{"codigo":"EF03GE01","texto":"Identificar e comparar aspectos culturais dos grupos sociais de seus lugares de vivência, seja na cidade, seja no campo.","et":"EF","anos":[3]},{"codigo":"EF03GE02","texto":"Identificar, em seus lugares de vivência, marcas de contribuição cultural e econômica de grupos de diferentes origens.","et":"EF","anos":[3]},{"codigo":"EF03GE03","texto":"Reconhecer os diferentes modos de vida de povos e comunidades tradicionais em distintos lugares.","et":"EF","anos":[3]},{"codigo":"EF03GE04","texto":"Explicar como os processos naturais e históricos atuam na produção e na mudança das paisagens naturais e antrópicas nos seus lugares de vivência, comparando-os a outros lugares.","et":"EF","anos":[3]},{"codigo":"EF03GE05","texto":"Identificar alimentos, minerais e outros produtos cultivados e extraídos da natureza, comparando as atividades de trabalho em diferentes lugares.","et":"EF","anos":[3]},{"codigo":"EF03GE06","texto":"Identificar e interpretar imagens bidimensionais e tridimensionais em diferentes tipos de representação cartográfica.","et":"EF","anos":[3]},{"codigo":"EF03GE07","texto":"Reconhecer e elaborar legendas com símbolos de diversos tipos de representações em diferentes escalas cartográficas.","et":"EF","anos":[3]},{"codigo":"EF03GE08","texto":"Relacionar a produção de lixo doméstico ou da escola aos problemas causados pelo consumo excessivo e construir propostas para o consumo consciente, considerando a ampliação de hábitos de redução, reúso e reciclagem/ descarte de materiais consumidos em casa, na escola e/ou no entorno.","et":"EF","anos":[3]},{"codigo":"EF03GE09","texto":"Investigar os usos dos recursos naturais, com destaque para os usos da água em atividades cotidianas (alimentação, higiene, cultivo de plantas etc.), e discutir os problemas ambientais provocados por esses usos.","et":"EF","anos":[3]},{"codigo":"EF03GE10","texto":"Identificar os cuidados necessários para utilização da água na agricultura e na geração de energia de modo a garantir a manutenção do provimento de água potável.","et":"EF","anos":[3]},{"codigo":"EF03GE11","texto":"Comparar impactos das atividades econômicas urbanas e rurais sobre o ambiente físico natural, assim como os riscos provenientes do uso de ferramentas e máquinas.","et":"EF","anos":[3]},{"codigo":"EF04GE01","texto":"Selecionar, em seus lugares de vivência e em suas histórias familiares e/ou da comunidade, elementos de distintas culturas (indígenas, afro-brasileiras, de outras regiões do país, latino-americanas, europeias, asiáticas etc.), valorizando o que é próprio em cada uma delas e sua contribuição para a formação da cultura local, regional e brasileira.","et":"EF","anos":[4]},{"codigo":"EF04GE02","texto":"Descrever processos migratórios e suas contribuições para a formação da sociedade brasileira.","et":"EF","anos":[4]},{"codigo":"EF04GE03","texto":"Distinguir funções e papéis dos órgãos do poder público municipal e canais de participação social na gestão do Município, incluindo a Câmara de Vereadores e Conselhos Municipais.","et":"EF","anos":[4]},{"codigo":"EF04GE04","texto":"Reconhecer especificidades e analisar a interdependência do campo e da cidade, considerando fluxos econômicos, de informações, de ideias e de pessoas.","et":"EF","anos":[4]},{"codigo":"EF04GE05","texto":"Distinguir unidades político-administrativas oficiais nacionais (Distrito, Município, Unidade da Federação e grande região), suas fronteiras e sua hierarquia, localizando seus lugares de vivência.","et":"EF","anos":[4]},{"codigo":"EF04GE06","texto":"Identificar e descrever territórios étnico-culturais existentes no Brasil, tais como terras indígenas e de comunidades remanescentes de quilombos, reconhecendo a legitimidade da demarcação desses territórios.","et":"EF","anos":[4]},{"codigo":"EF04GE07","texto":"Comparar as características do trabalho no campo e na cidade.","et":"EF","anos":[4]},{"codigo":"EF04GE08","texto":"Descrever e discutir o processo de produção (transformação de matérias-primas), circulação e consumo de diferentes produtos.","et":"EF","anos":[4]},{"codigo":"EF04GE09","texto":"Utilizar as direções cardeais na localização de componentes físicos e humanos nas paisagens rurais e urbanas.","et":"EF","anos":[4]},{"codigo":"EF04GE10","texto":"Comparar tipos variados de mapas, identificando suas características, elaboradores, finalidades, diferenças e semelhanças.","et":"EF","anos":[4]},{"codigo":"EF04GE11","texto":"Identificar as características das paisagens naturais e antrópicas (relevo, cobertura vegetal, rios etc.) no ambiente em que vive, bem como a ação humana na conservação ou degradação dessas áreas.","et":"EF","anos":[4]},{"codigo":"EF05GE01","texto":"Descrever e analisar dinâmicas populacionais na Unidade da Federação em que vive, estabelecendo relações entre migrações e condições de infraestrutura.","et":"EF","anos":[5]},{"codigo":"EF05GE02","texto":"Identificar diferenças étnico-raciais e étnico-culturais e desigualdades sociais entre grupos em diferentes territórios.","et":"EF","anos":[5]},{"codigo":"EF05GE03","texto":"Identificar as formas e funções das cidades e analisar as mudanças sociais, econômicas e ambientais provocadas pelo seu crescimento.","et":"EF","anos":[5]},{"codigo":"EF05GE04","texto":"Reconhecer as características da cidade e analisar as interações entre a cidade e o campo e entre cidades na rede urbana.","et":"EF","anos":[5]},{"codigo":"EF05GE05","texto":"Identificar e comparar as mudanças dos tipos de trabalho e desenvolvimento tecnológico na agropecuária, na indústria, no comércio e nos serviços.","et":"EF","anos":[5]},{"codigo":"EF05GE06","texto":"Identificar e comparar transformações dos meios de transporte e de comunicação.","et":"EF","anos":[5]},{"codigo":"EF05GE07","texto":"Identificar os diferentes tipos de energia utilizados na produção industrial, agrícola e extrativa e no cotidiano das populações.","et":"EF","anos":[5]},{"codigo":"EF05GE08","texto":"Analisar transformações de paisagens nas cidades, comparando sequência de fotografias, fotografias aéreas e imagens de satélite de épocas diferentes.","et":"EF","anos":[5]},{"codigo":"EF05GE09","texto":"Estabelecer conexões e hierarquias entre diferentes cidades, utilizando mapas temáticos e representações gráficas.","et":"EF","anos":[5]},{"codigo":"EF05GE10","texto":"Reconhecer e comparar atributos da qualidade ambiental e algumas formas de poluição dos cursos de água e dos oceanos (esgotos, efluentes industriais, marés negras etc.).","et":"EF","anos":[5]},{"codigo":"EF05GE11","texto":"Identificar e descrever problemas ambientais que ocorrem no entorno da escola e da residência (lixões, indústrias poluentes, destruição do patrimônio histórico etc.), propondo soluções (inclusive tecnológicas) para esses problemas.","et":"EF","anos":[5]},{"codigo":"EF05GE12","texto":"Identificar órgãos do poder público e canais de participação social responsáveis por buscar soluções para a melhoria da qualidade de vida (em áreas como meio ambiente, mobilidade, moradia e direito à cidade) e discutir as propostas implementadas por esses órgãos que afetam a comunidade em que vive.","et":"EF","anos":[5]},{"codigo":"EF06GE01","texto":"Comparar modificações das paisagens nos lugares de vivência e os usos desses lugares em diferentes tempos.","et":"EF","anos":[6]},{"codigo":"EF06GE02","texto":"Analisar modificações de paisagens por diferentes tipos de sociedade, com destaque para os povos originários.","et":"EF","anos":[6]},{"codigo":"EF06GE03","texto":"Descrever os movimentos do planeta e sua relação com a circulação geral da atmosfera, o tempo atmosférico e os padrões climáticos.","et":"EF","anos":[6]},{"codigo":"EF06GE04","texto":"Descrever o ciclo da água, comparando o escoamento superficial no ambiente urbano e rural, reconhecendo os principais componentes da morfologia das bacias e das redes hidrográficas e a sua localização no modelado da superfície terrestre e da cobertura vegetal.","et":"EF","anos":[6]},{"codigo":"EF06GE05","texto":"Relacionar padrões climáticos, tipos de solo, relevo e formações vegetais.","et":"EF","anos":[6]},{"codigo":"EF06GE06","texto":"Identificar as características das paisagens transformadas pelo trabalho humano a partir do desenvolvimento da agropecuária e do processo de industrialização.","et":"EF","anos":[6]},{"codigo":"EF06GE07","texto":"Explicar as mudanças na interação humana com a natureza a partir do surgimento das cidades.","et":"EF","anos":[6]},{"codigo":"EF06GE08","texto":"Medir distâncias na superfície pelas escalas gráficas e numéricas dos mapas.","et":"EF","anos":[6]},{"codigo":"EF06GE09","texto":"Elaborar modelos tridimensionais, blocos-diagramas e perfis topográficos e de vegetação, visando à representação de elementos e estruturas da superfície terrestre.","et":"EF","anos":[6]},{"codigo":"EF06GE10","texto":"Explicar as diferentes formas de uso do solo (rotação de terras, terraceamento, aterros etc.) e de apropriação dos recursos hídricos (sistema de irrigação, tratamento e redes de distribuição), bem como suas vantagens e desvantagens em diferentes épocas e lugares.","et":"EF","anos":[6]},{"codigo":"EF06GE11","texto":"Analisar distintas interações das sociedades com a natureza, com base na distribuição dos componentes físico-naturais, incluindo as transformações da biodiversidade local e do mundo.","et":"EF","anos":[6]},{"codigo":"EF06GE12","texto":"Identificar o consumo dos recursos hídricos e o uso das principais bacias hidrográficas no Brasil e no mundo, enfatizando as transformações nos ambientes urbanos.","et":"EF","anos":[6]},{"codigo":"EF06GE13","texto":"Analisar consequências, vantagens e desvantagens das práticas humanas na dinâmica climática (ilha de calor etc.).","et":"EF","anos":[6]},{"codigo":"EF07GE01","texto":"Avaliar, por meio de exemplos extraídos dos meios de comunicação, ideias e estereótipos acerca das paisagens e da formação territorial do Brasil.","et":"EF","anos":[7]},{"codigo":"EF07GE02","texto":"Analisar a influência dos fluxos econômicos e populacionais na formação socioeconômica e territorial do Brasil, compreendendo os conflitos e as tensões históricas e contemporâneas.","et":"EF","anos":[7]},{"codigo":"EF07GE03","texto":"Selecionar argumentos que reconheçam as territorialidades dos povos indígenas originários, das comunidades remanescentes de quilombos, de povos das florestas e do cerrado, de ribeirinhos e caiçaras, entre outros grupos sociais do campo e da cidade, como direitos legais dessas comunidades.","et":"EF","anos":[7]},{"codigo":"EF07GE04","texto":"Analisar a distribuição territorial da população brasileira, considerando a diversidade étnico-cultural (indígena, africana, europeia e asiática), assim como aspectos de renda, sexo e idade nas regiões brasileiras.","et":"EF","anos":[7]},{"codigo":"EF07GE05","texto":"Analisar fatos e situações representativas das alterações ocorridas entre o período mercantilista e o advento do capitalismo.","et":"EF","anos":[7]},{"codigo":"EF07GE06","texto":"Discutir em que medida a produção, a circulação e o consumo de mercadorias provocam impactos ambientais, assim como influem na distribuição de riquezas, em diferentes lugares.","et":"EF","anos":[7]},{"codigo":"EF07GE07","texto":"Analisar a influência e o papel das redes de transporte e comunicação na configuração do território brasileiro.","et":"EF","anos":[7]},{"codigo":"EF07GE08","texto":"Estabelecer relações entre os processos de industrialização e inovação tecnológica com as transformações socioeconômicas do território brasileiro.","et":"EF","anos":[7]},{"codigo":"EF07GE09","texto":"Interpretar e elaborar mapas temáticos e históricos, inclusive utilizando tecnologias digitais, com informações demográficas e econômicas do Brasil (cartogramas), identificando padrões espaciais, regionalizações e analogias espaciais.","et":"EF","anos":[7]},{"codigo":"EF07GE10","texto":"Elaborar e interpretar gráficos de barras, gráficos de setores e histogramas, com base em dados socioeconômicos das regiões brasileiras.","et":"EF","anos":[7]},{"codigo":"EF07GE11","texto":"Caracterizar dinâmicas dos componentes físico-naturais no território nacional, bem como sua distribuição e biodiversidade (Florestas Tropicais, Cerrados, Caatingas, Campos Sulinos e Matas de Araucária).","et":"EF","anos":[7]},{"codigo":"EF07GE12","texto":"Comparar unidades de conservação existentes no Município de residência e em outras localidades brasileiras, com base na organização do Sistema Nacional de Unidades de Conservação (SNUC).","et":"EF","anos":[7]},{"codigo":"EF08GE01","texto":"Descrever as rotas de dispersão da população humana pelo planeta e os principais fluxos migratórios em diferentes períodos da história, discutindo os fatores históricos e condicionantes físico-naturais associados à distribuição da população humana pelos continentes.","et":"EF","anos":[8]},{"codigo":"EF08GE02","texto":"Relacionar fatos e situações representativas da história das famílias do Município em que se localiza a escola, considerando a diversidade e os fluxos migratórios da população mundial.","et":"EF","anos":[8]},{"codigo":"EF08GE03","texto":"Analisar aspectos representativos da dinâmica demográfica, considerando características da população (perfil etário, crescimento vegetativo e mobilidade espacial).","et":"EF","anos":[8]},{"codigo":"EF08GE04","texto":"Compreender os fluxos de migração na América Latina (movimentos voluntários e forçados, assim como fatores e áreas de expulsão e atração) e as principais políticas migratórias da região.","et":"EF","anos":[8]},{"codigo":"EF08GE05","texto":"Aplicar os conceitos de Estado, nação, território, governo e país para o entendimento de conflitos e tensões na contemporaneidade, com destaque para as situações geopolíticas na América e na África e suas múltiplas regionalizações a partir do pós-guerra.","et":"EF","anos":[8]},{"codigo":"EF08GE06","texto":"Analisar a atuação das organizações mundiais nos processos de integração cultural e econômica nos contextos americano e africano, reconhecendo, em seus lugares de vivência, marcas desses processos.","et":"EF","anos":[8]},{"codigo":"EF08GE07","texto":"Analisar os impactos geoeconômicos, geoestratégicos e geopolíticos da ascensão dos Estados Unidos da América no cenário internacional em sua posição de liderança global e na relação com a China e o Brasil.","et":"EF","anos":[8]},{"codigo":"EF08GE08","texto":"Analisar a situação do Brasil e de outros países da América Latina e da África, assim como da potência estadunidense na ordem mundial do pós-guerra.","et":"EF","anos":[8]},{"codigo":"EF08GE09","texto":"Analisar os padrões econômicos mundiais de produção, distribuição e intercâmbio dos produtos agrícolas e industrializados, tendo como referência os Estados Unidos da América e os países denominados de Brics (Brasil, Rússia, Índia, China e África do Sul).","et":"EF","anos":[8]},{"codigo":"EF08GE10","texto":"Distinguir e analisar conflitos e ações dos movimentos sociais brasileiros, no campo e na cidade, comparando com outros movimentos sociais existentes nos países latino-americanos.","et":"EF","anos":[8]},{"codigo":"EF08GE11","texto":"Analisar áreas de conflito e tensões nas regiões de fronteira do continente latino-americano e o papel de organismos internacionais e regionais de cooperação nesses cenários.","et":"EF","anos":[8]},{"codigo":"EF08GE12","texto":"Compreender os objetivos e analisar a importância dos organismos de integração do território americano (Mercosul, OEA, OEI, Nafta, Unasul, Alba, Comunidade Andina, Aladi, entre outros).","et":"EF","anos":[8]},{"codigo":"EF08GE13","texto":"Analisar a influência do desenvolvimento científico e tecnológico na caracterização dos tipos de trabalho e na economia dos espaços urbanos e rurais da América e da África.","et":"EF","anos":[8]},{"codigo":"EF08GE14","texto":"Analisar os processos de desconcentração, descentralização e recentralização das atividades econômicas a partir do capital estadunidense e chinês em diferentes regiões no mundo, com destaque para o Brasil.","et":"EF","anos":[8]},{"codigo":"EF08GE15","texto":"Analisar a importância dos principais recursos hídricos da America Latina (Aquífero Guarani, Bacias do rio da Prata, do Amazonas e do Orinoco, sistemas de nuvens na Amazônia e nos Andes, entre outros) e discutir os desafios relacionados à gestão e comercialização da água.","et":"EF","anos":[8]},{"codigo":"EF08GE16","texto":"Analisar as principais problemáticas comuns às grandes cidades latino-americanas, particularmente aquelas relacionadas à distribuição, estrutura e dinâmica da população e às condições de vida e trabalho.","et":"EF","anos":[8]},{"codigo":"EF08GE17","texto":"Analisar a segregação socioespacial em ambientes urbanos da América Latina, com atenção especial ao estudo de favelas, alagados e zona de riscos.","et":"EF","anos":[8]},{"codigo":"EF08GE18","texto":"Elaborar mapas ou outras formas de representação cartográfica para analisar as redes e as dinâmicas urbanas e rurais, ordenamento territorial, contextos culturais, modo de vida e usos e ocupação de solos da África e América.","et":"EF","anos":[8]},{"codigo":"EF08GE19","texto":"Interpretar cartogramas, mapas esquemáticos (croquis) e anamorfoses geográficas com informações geográficas acerca da África e América.","et":"EF","anos":[8]},{"codigo":"EF08GE20","texto":"Analisar características de países e grupos de países da América e da África no que se refere aos aspectos populacionais, urbanos, políticos e econômicos, e discutir as desigualdades sociais e econômicas e as pressões sobre a natureza e suas riquezas (sua apropriação e valoração na produção e circulação), o que resulta na espoliação desses povos.","et":"EF","anos":[8]},{"codigo":"EF08GE21","texto":"Analisar o papel ambiental e territorial da Antártica no contexto geopolítico, sua relevância para os países da América do Sul e seu valor como área destinada à pesquisa e à compreensão do ambiente global.","et":"EF","anos":[8]},{"codigo":"EF08GE22","texto":"Identificar os principais recursos naturais dos países da América Latina, analisando seu uso para a produção de matéria-prima e energia e sua relevância para a cooperação entre os países do Mercosul.","et":"EF","anos":[8]},{"codigo":"EF08GE23","texto":"Identificar paisagens da América Latina e associá-las, por meio da cartografia, aos diferentes povos da região, com base em aspectos da geomorfologia, da biogeografia e da climatologia.","et":"EF","anos":[8]},{"codigo":"EF08GE24","texto":"Analisar as principais características produtivas dos países latino-americanos (como exploração mineral na Venezuela; agricultura de alta especialização e exploração mineira no Chile; circuito da carne nos pampas argentinos e no Brasil; circuito da cana-de-açúcar em Cuba; polígono industrial do sudeste brasileiro e plantações de soja no centro-oeste; maquiladoras mexicanas, entre outros).","et":"EF","anos":[8]},{"codigo":"EF09GE01","texto":"Analisar criticamente de que forma a hegemonia europeia foi exercida em várias regiões do planeta, notadamente em situações de conflito, intervenções militares e/ou influência cultural em diferentes tempos e lugares.","et":"EF","anos":[9]},{"codigo":"EF09GE02","texto":"Analisar a atuação das corporações internacionais e das organizações econômicas mundiais na vida da população em relação ao consumo, à cultura e à mobilidade.","et":"EF","anos":[9]},{"codigo":"EF09GE03","texto":"Identificar diferentes manifestações culturais de minorias étnicas como forma de compreender a multiplicidade cultural na escala mundial, defendendo o princípio do respeito às diferenças.","et":"EF","anos":[9]},{"codigo":"EF09GE04","texto":"Relacionar diferenças de paisagens aos modos de viver de diferentes povos na Europa, Ásia e Oceania, valorizando identidades e interculturalidades regionais.","et":"EF","anos":[9]},{"codigo":"EF09GE05","texto":"Analisar fatos e situações para compreender a integração mundial (econômica, política e cultural), comparando as diferentes interpretações: globalização e mundialização.","et":"EF","anos":[9]},{"codigo":"EF09GE06","texto":"Associar o critério de divisão do mundo em Ocidente e Oriente com o Sistema Colonial implantado pelas potências europeias.","et":"EF","anos":[9]},{"codigo":"EF09GE07","texto":"Analisar os componentes físico-naturais da Eurásia e os determinantes histórico-geográficos de sua divisão em Europa e Ásia.","et":"EF","anos":[9]},{"codigo":"EF09GE08","texto":"Analisar transformações territoriais, considerando o movimento de fronteiras, tensões, conflitos e múltiplas regionalidades na Europa, na Ásia e na Oceania.","et":"EF","anos":[9]},{"codigo":"EF09GE09","texto":"Analisar características de países e grupos de países europeus, asiáticos e da Oceania em seus aspectos populacionais, urbanos, políticos e econômicos, e discutir suas desigualdades sociais e econômicas e pressões sobre seus ambientes físico-naturais.","et":"EF","anos":[9]},{"codigo":"EF09GE10","texto":"Analisar os impactos do processo de industrialização na produção e circulação de produtos e culturas na Europa, na Ásia e na Oceania.","et":"EF","anos":[9]},{"codigo":"EF09GE11","texto":"Relacionar as mudanças técnicas e científicas decorrentes do processo de industrialização com as transformações no trabalho em diferentes regiões do mundo e suas consequências no Brasil.","et":"EF","anos":[9]},{"codigo":"EF09GE12","texto":"Relacionar o processo de urbanização às transformações da produção agropecuária, à expansão do desemprego estrutural e ao papel crescente do capital financeiro em diferentes países, com destaque para o Brasil.","et":"EF","anos":[9]},{"codigo":"EF09GE13","texto":"Analisar a importância da produção agropecuária na sociedade urbano-industrial ante o problema da desigualdade mundial de acesso aos recursos alimentares e à matéria-prima.","et":"EF","anos":[9]},{"codigo":"EF09GE14","texto":"Elaborar e interpretar gráficos de barras e de setores, mapas temáticos e esquemáticos (croquis) e anamorfoses geográficas para analisar, sintetizar e apresentar dados e informações sobre diversidade, diferenças e desigualdades sociopolíticas e geopolíticas mundiais.","et":"EF","anos":[9]},{"codigo":"EF09GE15","texto":"Comparar e classificar diferentes regiões do mundo com base em informações populacionais, econômicas e socioambientais representadas em mapas temáticos e com diferentes projeções cartográficas.","et":"EF","anos":[9]},{"codigo":"EF09GE16","texto":"Identificar e comparar diferentes domínios morfoclimáticos da Europa, da Ásia e da Oceania.","et":"EF","anos":[9]},{"codigo":"EF09GE17","texto":"Explicar as características físico-naturais e a forma de ocupação e usos da terra em diferentes regiões da Europa, da Ásia e da Oceania.","et":"EF","anos":[9]},{"codigo":"EF09GE18","texto":"Identificar e analisar as cadeias industriais e de inovação e as consequências dos usos de recursos naturais e das diferentes fontes de energia (tais como termoelétrica, hidrelétrica, eólica e nuclear) em diferentes países.","et":"EF","anos":[9]},{"codigo":"EM13CHS101","texto":"Identificar, analisar e comparar diferentes fontes e narrativas expressas em diversas linguagens, com vistas à compreensão de ideias filosóficas e de processos e eventos históricos, geográficos, políticos, econômicos, sociais, ambientais e culturais.","et":"EM"},{"codigo":"EM13CHS102","texto":"Identificar, analisar e discutir as circunstâncias históricas, geográficas, políticas, econômicas, sociais, ambientais e culturais de matrizes conceituais (etnocentrismo, racismo, evolução, modernidade, cooperativismo/desenvolvimento etc.), avaliando criticamente seu significado histórico e comparando-as a narrativas que contemplem outros agentes e discursos.","et":"EM"},{"codigo":"EM13CHS103","texto":"Elaborar hipóteses, selecionar evidências e compor argumentos relativos a processos políticos, econômicos, sociais, ambientais, culturais e epistemológicos, com base na sistematização de dados e informações de diversas naturezas (expressões artísticas, textos filosóficos e sociológicos, documentos históricos e geográficos, gráficos, mapas, tabelas, tradições orais, entre outros).","et":"EM"},{"codigo":"EM13CHS104","texto":"Analisar objetos e vestígios da cultura material e imaterial de modo a identificar conhecimentos, valores, crenças e práticas que caracterizam a identidade e a diversidade cultural de diferentes sociedades inseridas no tempo e no espaço.","et":"EM"},{"codigo":"EM13CHS105","texto":"Identificar, contextualizar e criticar tipologias evolutivas (populações nômades e sedentárias, entre outras) e oposições dicotômicas (cidade/campo, cultura/ natureza, civilizados/bárbaros, razão/emoção, material/virtual etc.), explicitando suas ambiguidades.","et":"EM"},{"codigo":"EM13CHS106","texto":"Utilizar as linguagens cartográfica, gráfica e iconográfica, diferentes gêneros textuais e tecnologias digitais de informação e comunicação de forma crítica, significativa, reflexiva e ética nas diversas práticas sociais, incluindo as escolares, para se comunicar, acessar e difundir informações, produzir conhecimentos, resolver problemas e exercer protagonismo e autoria na vida pessoal e coletiva.","et":"EM"},{"codigo":"EM13CHS201","texto":"Analisar e caracterizar as dinâmicas das populações, das mercadorias e do capital nos diversos continentes, com destaque para a mobilidade e a fixação de pessoas, grupos humanos e povos, em função de eventos naturais, políticos, econômicos, sociais, religiosos e culturais, de modo a compreender e posicionar-se criticamente em relação a esses processos e às possíveis relações entre eles.","et":"EM"},{"codigo":"EM13CHS202","texto":"Analisar e avaliar os impactos das tecnologias na estruturação e nas dinâmicas de grupos, povos e sociedades contemporâneos (fluxos populacionais, financeiros, de mercadorias, de informações, de valores éticos e culturais etc.), bem como suas interferências nas decisões políticas, sociais, ambientais, econômicas e culturais.","et":"EM"},{"codigo":"EM13CHS203","texto":"Comparar os significados de território, fronteiras e vazio (espacial, temporal e cultural) em diferentes sociedades, contextualizando e relativizando visões dualistas (civilização/barbárie, nomadismo/sedentarismo, esclarecimento/obscurantismo, cidade/campo, entre outras).","et":"EM"},{"codigo":"EM13CHS204","texto":"Comparar e avaliar os processos de ocupação do espaço e a formação de territórios, territorialidades e fronteiras, identificando o papel de diferentes agentes (como grupos sociais e culturais, impérios, Estados Nacionais e organismos internacionais) e considerando os conflitos populacionais (internos e externos), a diversidade étnico-cultural e as características socioeconômicas, políticas e tecnológicas.","et":"EM"},{"codigo":"EM13CHS205","texto":"Analisar a produção de diferentes territorialidades em suas dimensões culturais, econômicas, ambientais, políticas e sociais, no Brasil e no mundo contemporâneo, com destaque para as culturas juvenis.","et":"EM"},{"codigo":"EM13CHS206","texto":"Analisar a ocupação humana e a produção do espaço em diferentes tempos, aplicando os princípios de localização, distribuição, ordem, extensão, conexão, arranjos, casualidade, entre outros que contribuem para o raciocínio geográfico.","et":"EM"},{"codigo":"EM13CHS301","texto":"Problematizar hábitos e práticas individuais e coletivos de produção, reaproveitamento e descarte de resíduos em metrópoles, áreas urbanas e rurais, e comunidades com diferentes características socioeconômicas, e elaborar e/ou selecionar propostas de ação que promovam a sustentabilidade socioambiental, o combate à poluição sistêmica e o consumo responsável.","et":"EM"},{"codigo":"EM13CHS302","texto":"Analisar e avaliar criticamente os impactos econômicos e socioambientais de cadeias produtivas ligadas à exploração de recursos naturais e às atividades agropecuárias em diferentes ambientes e escalas de análise, considerando o modo de vida das populações locais - entre elas as indígenas, quilombolas e demais comunidades tradicionais -, suas práticas agroextrativistas e o compromisso com a sustentabilidade.","et":"EM"},{"codigo":"EM13CHS303","texto":"Debater e avaliar o papel da indústria cultural e das culturas de massa no estímulo ao consumismo, seus impactos econômicos e socioambientais, com vistas à percepção crítica das necessidades criadas pelo consumo e à adoção de hábitos sustentáveis.","et":"EM"},{"codigo":"EM13CHS304","texto":"Analisar os impactos socioambientais decorrentes de práticas de instituições governamentais, de empresas e de indivíduos, discutindo as origens dessas práticas, selecionando, incorporando e promovendo aquelas que favoreçam a consciência e a ética socioambiental e o consumo responsável.","et":"EM"},{"codigo":"EM13CHS305","texto":"Analisar e discutir o papel e as competências legais dos organismos nacionais e internacionais de regulação, controle e fiscalização ambiental e dos acordos internacionais para a promoção e a garantia de práticas ambientais sustentáveis.","et":"EM"},{"codigo":"EM13CHS306","texto":"Contextualizar, comparar e avaliar os impactos de diferentes modelos socioeconômicos no uso dos recursos naturais e na promoção da sustentabilidade econômica e socioambiental do planeta (como a adoção dos sistemas da agrobiodiversidade e agroflorestal por diferentes comunidades, entre outros).","et":"EM"},{"codigo":"EM13CHS401","texto":"Identificar e analisar as relações entre sujeitos, grupos, classes sociais e sociedades com culturas distintas diante das transformações técnicas, tecnológicas e informacionais e das novas formas de trabalho ao longo do tempo, em diferentes espaços (urbanos e rurais) e contextos.","et":"EM"},{"codigo":"EM13CHS402","texto":"Analisar e comparar indicadores de emprego, trabalho e renda em diferentes espaços, escalas e tempos, associando-os a processos de estratificação e desigualdade socioeconômica.","et":"EM"},{"codigo":"EM13CHS403","texto":"Caracterizar e analisar os impactos das transformações tecnológicas nas relações sociais e de trabalho próprias da contemporaneidade, promovendo ações voltadas à superação das desigualdades sociais, da opressão e da violação dos Direitos Humanos.","et":"EM"},{"codigo":"EM13CHS404","texto":"Identificar e discutir os múltiplos aspectos do trabalho em diferentes circunstâncias e contextos históricos e/ou geográficos e seus efeitos sobre as gerações, em especial, os jovens, levando em consideração, na atualidade, as transformações técnicas, tecnológicas e informacionais.","et":"EM"},{"codigo":"EM13CHS501","texto":"Analisar os fundamentos da ética em diferentes culturas, tempos e espaços, identificando processos que contribuem para a formação de sujeitos éticos que valorizem a liberdade, a cooperação, a autonomia, o empreendedorismo, a convivência democrática e a solidariedade.","et":"EM"},{"codigo":"EM13CHS502","texto":"Analisar situações da vida cotidiana, estilos de vida, valores, condutas etc., desnaturalizando e problematizando formas de desigualdade, preconceito, intolerância e discriminação, e identificar ações que promovam os Direitos Humanos, a solidariedade e o respeito às diferenças e às liberdades individuais.","et":"EM"},{"codigo":"EM13CHS503","texto":"Identificar diversas formas de violência (física, simbólica, psicológica etc.), suas principais vítimas, suas causas sociais, psicológicas e afetivas, seus significados e usos políticos, sociais e culturais, discutindo e avaliando mecanismos para combatê-las, com base em argumentos éticos.","et":"EM"},{"codigo":"EM13CHS504","texto":"Analisar e avaliar os impasses ético-políticos decorrentes das transformações culturais, sociais, históricas, científicas e tecnológicas no mundo contemporâneo e seus desdobramentos nas atitudes e nos valores de indivíduos, grupos sociais, sociedades e culturas.","et":"EM"},{"codigo":"EM13CHS601","texto":"Identificar e analisar as demandas e os protagonismos políticos, sociais e culturais dos povos indígenas e das populações afrodescendentes (incluindo as quilombolas) no Brasil contemporâneo considerando a história das Américas e o contexto de exclusão e inclusão precária desses grupos na ordem social e econômica atual, promovendo ações para a redução das desigualdades étnico-raciais no país.","et":"EM"},{"codigo":"EM13CHS602","texto":"Identificar e caracterizar a presença do paternalismo, do autoritarismo e do populismo na política, na sociedade e nas culturas brasileira e latino-americana, em períodos ditatoriais e democráticos, relacionando-os com as formas de organização e de articulação das sociedades em defesa da autonomia, da liberdade, do diálogo e da promoção da democracia, da cidadania e dos direitos humanos na sociedade atual.","et":"EM"},{"codigo":"EM13CHS603","texto":"Analisar a formação de diferentes países, povos e nações e de suas experiências políticas e de exercício da cidadania, aplicando conceitos políticos básicos (Estado, poder, formas, sistemas e regimes de governo, soberania etc.).","et":"EM"},{"codigo":"EM13CHS604","texto":"Discutir o papel dos organismos internacionais no contexto mundial, com vistas à elaboração de uma visão crítica sobre seus limites e suas formas de atuação nos países, considerando os aspectos positivos e negativos dessa atuação para as populações locais.","et":"EM"},{"codigo":"EM13CHS605","texto":"Analisar os princípios da declaração dos Direitos Humanos, recorrendo às noções de justiça, igualdade e fraternidade, identificar os progressos e entraves à concretização desses direitos nas diversas sociedades contemporâneas e promover ações concretas diante da desigualdade e das violações desses direitos em diferentes espaços de vivência, respeitando a identidade de cada grupo e de cada indivíduo.","et":"EM"},{"codigo":"EM13CHS606","texto":"Analisar as características socioeconômicas da sociedade brasileira - com base na análise de documentos (dados, tabelas, mapas etc.) de diferentes fontes - e propor medidas para enfrentar os problemas identificados e construir uma sociedade mais próspera, justa e inclusiva, que valorize o protagonismo de seus cidadãos e promova o autoconhecimento, a autoestima, a autoconfiança e a empatia.","et":"EM"}],"História":[{"codigo":"EF01HI01","texto":"Identificar aspectos do seu crescimento por meio do registro das lembranças particulares ou de lembranças dos membros de sua família e/ou de sua comunidade.","et":"EF","anos":[1]},{"codigo":"EF01HI02","texto":"Identificar a relação entre as suas histórias e as histórias de sua família e de sua comunidade.","et":"EF","anos":[1]},{"codigo":"EF01HI03","texto":"Descrever e distinguir os seus papéis e responsabilidades relacionados à família, à escola e à comunidade.","et":"EF","anos":[1]},{"codigo":"EF01HI04","texto":"Identificar as diferenças entre os variados ambientes em que vive (doméstico, escolar e da comunidade), reconhecendo as especificidades dos hábitos e das regras que os regem.","et":"EF","anos":[1]},{"codigo":"EF01HI05","texto":"Identificar semelhanças e diferenças entre jogos e brincadeiras atuais e de outras épocas e lugares.","et":"EF","anos":[1]},{"codigo":"EF01HI06","texto":"Conhecer as histórias da família e da escola e identificar o papel desempenhado por diferentes sujeitos em diferentes espaços.","et":"EF","anos":[1]},{"codigo":"EF01HI07","texto":"Identificar mudanças e permanências nas formas de organização familiar.","et":"EF","anos":[1]},{"codigo":"EF01HI08","texto":"Reconhecer o significado das comemorações e festas escolares, diferenciando-as das datas festivas comemoradas no âmbito familiar ou da comunidade.","et":"EF","anos":[1]},{"codigo":"EF02HI01","texto":"Reconhecer espaços de sociabilidade e identificar os motivos que aproximam e separam as pessoas em diferentes grupos sociais ou de parentesco.","et":"EF","anos":[2]},{"codigo":"EF02HI02","texto":"Identificar e descrever práticas e papéis sociais que as pessoas exercem em diferentes comunidades.","et":"EF","anos":[2]},{"codigo":"EF02HI03","texto":"Selecionar situações cotidianas que remetam à percepção de mudança, pertencimento e memória.","et":"EF","anos":[2]},{"codigo":"EF02HI04","texto":"Selecionar e compreender o significado de objetos e documentos pessoais como fontes de memórias e histórias nos âmbitos pessoal, familiar, escolar e comunitário.","et":"EF","anos":[2]},{"codigo":"EF02HI05","texto":"Selecionar objetos e documentos pessoais e de grupos próximos ao seu convívio e compreender sua função, seu uso e seu significado.","et":"EF","anos":[2]},{"codigo":"EF02HI06","texto":"Identificar e organizar, temporalmente, fatos da vida cotidiana, usando noções relacionadas ao tempo (antes, durante, ao mesmo tempo e depois).","et":"EF","anos":[2]},{"codigo":"EF02HI07","texto":"Identificar e utilizar diferentes marcadores do tempo presentes na comunidade, como relógio e calendário.","et":"EF","anos":[2]},{"codigo":"EF02HI08","texto":"Compilar histórias da família e/ou da comunidade registradas em diferentes fontes.","et":"EF","anos":[2]},{"codigo":"EF02HI09","texto":"Identificar objetos e documentos pessoais que remetam à própria experiência no âmbito da família e/ou da comunidade, discutindo as razões pelas quais alguns objetos são preservados e outros são descartados.","et":"EF","anos":[2]},{"codigo":"EF02HI10","texto":"Identificar diferentes formas de trabalho existentes na comunidade em que vive, seus significados, suas especificidades e importância.","et":"EF","anos":[2]},{"codigo":"EF02HI11","texto":"Identificar impactos no ambiente causados pelas diferentes formas de trabalho existentes na comunidade em que vive.","et":"EF","anos":[2]},{"codigo":"EF03HI01","texto":"Identificar os grupos populacionais que formam a cidade, o município e a região, as relações estabelecidas entre eles e os eventos que marcam a formação da cidade, como fenômenos migratórios (vida rural/vida urbana), desmatamentos, estabelecimento de grandes empresas etc.","et":"EF","anos":[3]},{"codigo":"EF03HI02","texto":"Selecionar, por meio da consulta de fontes de diferentes naturezas, e registrar acontecimentos ocorridos ao longo do tempo na cidade ou região em que vive.","et":"EF","anos":[3]},{"codigo":"EF03HI03","texto":"Identificar e comparar pontos de vista em relação a eventos significativos do local em que vive, aspectos relacionados a condições sociais e à presença de diferentes grupos sociais e culturais, com especial destaque para as culturas africanas, indígenas e de migrantes.","et":"EF","anos":[3]},{"codigo":"EF03HI04","texto":"Identificar os patrimônios históricos e culturais de sua cidade ou região e discutir as razões culturais, sociais e políticas para que assim sejam considerados.","et":"EF","anos":[3]},{"codigo":"EF03HI05","texto":"Identificar os marcos históricos do lugar em que vive e compreender seus significados.","et":"EF","anos":[3]},{"codigo":"EF03HI06","texto":"Identificar os registros de memória na cidade (nomes de ruas, monumentos, edifícios etc.), discutindo os critérios que explicam a escolha desses nomes.","et":"EF","anos":[3]},{"codigo":"EF03HI07","texto":"Identificar semelhanças e diferenças existentes entre comunidades de sua cidade ou região, e descrever o papel dos diferentes grupos sociais que as formam.","et":"EF","anos":[3]},{"codigo":"EF03HI08","texto":"Identificar modos de vida na cidade e no campo no presente, comparando-os com os do passado.","et":"EF","anos":[3]},{"codigo":"EF03HI09","texto":"Mapear os espaços públicos no lugar em que vive (ruas, praças, escolas, hospitais, prédios da Prefeitura e da Câmara de Vereadores etc.) e identificar suas funções.","et":"EF","anos":[3]},{"codigo":"EF03HI10","texto":"Identificar as diferenças entre o espaço doméstico, os espaços públicos e as áreas de conservação ambiental, compreendendo a importância dessa distinção.","et":"EF","anos":[3]},{"codigo":"EF03HI11","texto":"Identificar diferenças entre formas de trabalho realizadas na cidade e no campo, considerando também o uso da tecnologia nesses diferentes contextos.","et":"EF","anos":[3]},{"codigo":"EF03HI12","texto":"Comparar as relações de trabalho e lazer do presente com as de outros tempos e espaços, analisando mudanças e permanências.","et":"EF","anos":[3]},{"codigo":"EF04HI01","texto":"Reconhecer a história como resultado da ação do ser humano no tempo e no espaço, com base na identificação de mudanças e permanências ao longo do tempo.","et":"EF","anos":[4]},{"codigo":"EF04HI02","texto":"Identificar mudanças e permanências ao longo do tempo, discutindo os sentidos dos grandes marcos da história da humanidade (nomadismo, desenvolvimento da agricultura e do pastoreio, criação da indústria etc.).","et":"EF","anos":[4]},{"codigo":"EF04HI03","texto":"Identificar as transformações ocorridas na cidade ao longo do tempo e discutir suas interferências nos modos de vida de seus habitantes, tomando como ponto de partida o presente.","et":"EF","anos":[4]},{"codigo":"EF04HI04","texto":"Identificar as relações entre os indivíduos e a natureza e discutir o significado do nomadismo e da fixação das primeiras comunidades humanas.","et":"EF","anos":[4]},{"codigo":"EF04HI05","texto":"Relacionar os processos de ocupação do campo a intervenções na natureza, avaliando os resultados dessas intervenções.","et":"EF","anos":[4]},{"codigo":"EF04HI06","texto":"Identificar as transformações ocorridas nos processos de deslocamento das pessoas e mercadorias, analisando as formas de adaptação ou marginalização.","et":"EF","anos":[4]},{"codigo":"EF04HI07","texto":"Identificar e descrever a importância dos caminhos terrestres, fluviais e marítimos para a dinâmica da vida comercial.","et":"EF","anos":[4]},{"codigo":"EF04HI08","texto":"Identificar as transformações ocorridas nos meios de comunicação (cultura oral, imprensa, rádio, televisão, cinema, internet e demais tecnologias digitais de informação e comunicação) e discutir seus significados para os diferentes grupos ou estratos sociais.","et":"EF","anos":[4]},{"codigo":"EF04HI09","texto":"Identificar as motivações dos processos migratórios em diferentes tempos e espaços e avaliar o papel desempenhado pela migração nas regiões de destino.","et":"EF","anos":[4]},{"codigo":"EF04HI10","texto":"Analisar diferentes fluxos populacionais e suas contribuições para a formação da sociedade brasileira.","et":"EF","anos":[4]},{"codigo":"EF04HI11","texto":"Analisar, na sociedade em que vive, a existência ou não de mudanças associadas à migração (interna e internacional).","et":"EF","anos":[4]},{"codigo":"EF05HI01","texto":"Identificar os processos de formação das culturas e dos povos, relacionando-os com o espaço geográfico ocupado.","et":"EF","anos":[5]},{"codigo":"EF05HI02","texto":"Identificar os mecanismos de organização do poder político com vistas à compreensão da ideia de Estado e/ou de outras formas de ordenação social.","et":"EF","anos":[5]},{"codigo":"EF05HI03","texto":"Analisar o papel das culturas e das religiões na composição identitária dos povos antigos.","et":"EF","anos":[5]},{"codigo":"EF05HI04","texto":"Associar a noção de cidadania com os princípios de respeito à diversidade, à pluralidade e aos direitos humanos.","et":"EF","anos":[5]},{"codigo":"EF05HI05","texto":"Associar o conceito de cidadania à conquista de direitos dos povos e das sociedades, compreendendo-o como conquista histórica.","et":"EF","anos":[5]},{"codigo":"EF05HI06","texto":"Comparar o uso de diferentes linguagens e tecnologias no processo de comunicação e avaliar os significados sociais, políticos e culturais atribuídos a elas.","et":"EF","anos":[5]},{"codigo":"EF05HI07","texto":"Identificar os processos de produção, hierarquização e difusão dos marcos de memória e discutir a presença e/ou a ausência de diferentes grupos que compõem a sociedade na nomeação desses marcos de memória.","et":"EF","anos":[5]},{"codigo":"EF05HI08","texto":"Identificar formas de marcação da passagem do tempo em distintas sociedades, incluindo os povos indígenas originários e os povos africanos.","et":"EF","anos":[5]},{"codigo":"EF05HI09","texto":"Comparar pontos de vista sobre temas que impactam a vida cotidiana no tempo presente, por meio do acesso a diferentes fontes, incluindo orais.","et":"EF","anos":[5]},{"codigo":"EF05HI10","texto":"Inventariar os patrimônios materiais e imateriais da humanidade e analisar mudanças e permanências desses patrimônios ao longo do tempo.","et":"EF","anos":[5]},{"codigo":"EF06HI01","texto":"Identificar diferentes formas de compreensão da noção de tempo e de periodização dos processos históricos (continuidades e rupturas).","et":"EF","anos":[6]},{"codigo":"EF06HI02","texto":"Identificar a gênese da produção do saber histórico e analisar o significado das fontes que originaram determinadas formas de registro em sociedades e épocas distintas.","et":"EF","anos":[6]},{"codigo":"EF06HI03","texto":"Identificar as hipóteses científicas sobre o surgimento da espécie humana e sua historicidade e analisar os significados dos mitos de fundação.","et":"EF","anos":[6]},{"codigo":"EF06HI04","texto":"Conhecer as teorias sobre a origem do homem americano.","et":"EF","anos":[6]},{"codigo":"EF06HI05","texto":"Descrever modificações da natureza e da paisagem realizadas por diferentes tipos de sociedade, com destaque para os povos indígenas originários e povos africanos, e discutir a natureza e a lógica das transformações ocorridas.","et":"EF","anos":[6]},{"codigo":"EF06HI06","texto":"Identificar geograficamente as rotas de povoamento no território americano.","et":"EF","anos":[6]},{"codigo":"EF06HI07","texto":"Identificar aspectos e formas de registro das sociedades antigas na África, no Oriente Médio e nas Américas, distinguindo alguns significados presentes na cultura material e na tradição oral dessas sociedades.","et":"EF","anos":[6]},{"codigo":"EF06HI08","texto":"Identificar os espaços territoriais ocupados e os aportes culturais, científicos, sociais e econômicos dos astecas, maias e incas e dos povos indígenas de diversas regiões brasileiras.","et":"EF","anos":[6]},{"codigo":"EF06HI09","texto":"Discutir o conceito de Antiguidade Clássica, seu alcance e limite na tradição ocidental, assim como os impactos sobre outras sociedades e culturas.","et":"EF","anos":[6]},{"codigo":"EF06HI10","texto":"Explicar a formação da Grécia Antiga, com ênfase na formação da pólis e nas transformações políticas, sociais e culturais.","et":"EF","anos":[6]},{"codigo":"EF06HI11","texto":"Caracterizar o processo de formação da Roma Antiga e suas configurações sociais e políticas nos períodos monárquico e republicano.","et":"EF","anos":[6]},{"codigo":"EF06HI12","texto":"Associar o conceito de cidadania a dinâmicas de inclusão e exclusão na Grécia e Roma antigas.","et":"EF","anos":[6]},{"codigo":"EF06HI13","texto":"Conceituar “império” no mundo antigo, com vistas à análise das diferentes formas de equilíbrio e desequilíbrio entre as partes envolvidas.","et":"EF","anos":[6]},{"codigo":"EF06HI14","texto":"Identificar e analisar diferentes formas de contato, adaptação ou exclusão entre populações em diferentes tempos e espaços.","et":"EF","anos":[6]},{"codigo":"EF06HI15","texto":"Descrever as dinâmicas de circulação de pessoas, produtos e culturas no Mediterrâneo e seu significado.","et":"EF","anos":[6]},{"codigo":"EF06HI16","texto":"Caracterizar e comparar as dinâmicas de abastecimento e as formas de organização do trabalho e da vida social em diferentes sociedades e períodos, com destaque para as relações entre senhores e servos.","et":"EF","anos":[6]},{"codigo":"EF06HI17","texto":"Diferenciar escravidão, servidão e trabalho livre no mundo antigo.","et":"EF","anos":[6]},{"codigo":"EF06HI18","texto":"Analisar o papel da religião cristã na cultura e nos modos de organização social no período medieval.","et":"EF","anos":[6]},{"codigo":"EF06HI19","texto":"Descrever e analisar os diferentes papéis sociais das mulheres no mundo antigo e nas sociedades medievais.","et":"EF","anos":[6]},{"codigo":"EF07HI01","texto":"Explicar o significado de “modernidade” e suas lógicas de inclusão e exclusão, com base em uma concepção europeia.","et":"EF","anos":[7]},{"codigo":"EF07HI02","texto":"Identificar conexões e interações entre as sociedades do Novo Mundo, da Europa, da África e da Ásia no contexto das navegações e indicar a complexidade e as interações que ocorrem nos Oceanos Atlântico, Índico e Pacífico.","et":"EF","anos":[7]},{"codigo":"EF07HI03","texto":"Identificar aspectos e processos específicos das sociedades africanas e americanas antes da chegada dos europeus, com destaque para as formas de organização social e o desenvolvimento de saberes e técnicas.","et":"EF","anos":[7]},{"codigo":"EF07HI04","texto":"Identificar as principais características dos Humanismos e dos Renascimentos e analisar seus significados.","et":"EF","anos":[7]},{"codigo":"EF07HI05","texto":"Identificar e relacionar as vinculações entre as reformas religiosas e os processos culturais e sociais do período moderno na Europa e na América.","et":"EF","anos":[7]},{"codigo":"EF07HI06","texto":"Comparar as navegações no Atlântico e no Pacífico entre os séculos XIV e XVI.","et":"EF","anos":[7]},{"codigo":"EF07HI07","texto":"Descrever os processos de formação e consolidação das monarquias e suas principais características com vistas à compreensão das razões da centralização política.","et":"EF","anos":[7]},{"codigo":"EF07HI08","texto":"Descrever as formas de organização das sociedades americanas no tempo da conquista com vistas à compreensão dos mecanismos de alianças, confrontos e resistências.","et":"EF","anos":[7]},{"codigo":"EF07HI09","texto":"Analisar os diferentes impactos da conquista europeia da América para as populações ameríndias e identificar as formas de resistência.","et":"EF","anos":[7]},{"codigo":"EF07HI10","texto":"Analisar, com base em documentos históricos, diferentes interpretações sobre as dinâmicas das sociedades americanas no período colonial.","et":"EF","anos":[7]},{"codigo":"EF07HI11","texto":"Analisar a formação histórico-geográfica do território da América portuguesa por meio de mapas históricos.","et":"EF","anos":[7]},{"codigo":"EF07HI12","texto":"Identificar a distribuição territorial da população brasileira em diferentes épocas, considerando a diversidade étnico-racial e étnico-cultural (indígena, africana, europeia e asiática).","et":"EF","anos":[7]},{"codigo":"EF07HI13","texto":"Caracterizar a ação dos europeus e suas lógicas mercantis visando ao domínio no mundo atlântico.","et":"EF","anos":[7]},{"codigo":"EF07HI14","texto":"Descrever as dinâmicas comerciais das sociedades americanas e africanas e analisar suas interações com outras sociedades do Ocidente e do Oriente.","et":"EF","anos":[7]},{"codigo":"EF07HI15","texto":"Discutir o conceito de escravidão moderna e suas distinções em relação ao escravismo antigo e à servidão medieval.","et":"EF","anos":[7]},{"codigo":"EF07HI16","texto":"Analisar os mecanismos e as dinâmicas de comércio de escravizados em suas diferentes fases, identificando os agentes responsáveis pelo tráfico e as regiões e zonas africanas de procedência dos escravizados.","et":"EF","anos":[7]},{"codigo":"EF07HI17","texto":"Discutir as razões da passagem do mercantilismo para o capitalismo.","et":"EF","anos":[7]},{"codigo":"EF08HI01","texto":"Identificar os principais aspectos conceituais do iluminismo e do liberalismo e discutir a relação entre eles e a organização do mundo contemporâneo.","et":"EF","anos":[8]},{"codigo":"EF08HI02","texto":"Identificar as particularidades político-sociais da Inglaterra do século XVII e analisar os desdobramentos posteriores à Revolução Gloriosa.","et":"EF","anos":[8]},{"codigo":"EF08HI03","texto":"Analisar os impactos da Revolução Industrial na produção e circulação de povos, produtos e culturas.","et":"EF","anos":[8]},{"codigo":"EF08HI04","texto":"Identificar e relacionar os processos da Revolução Francesa e seus desdobramentos na Europa e no mundo.","et":"EF","anos":[8]},{"codigo":"EF08HI05","texto":"Explicar os movimentos e as rebeliões da América portuguesa, articulando as temáticas locais e suas interfaces com processos ocorridos na Europa e nas Américas.","et":"EF","anos":[8]},{"codigo":"EF08HI06","texto":"Aplicar os conceitos de Estado, nação, território, governo e país para o entendimento de conflitos e tensões.","et":"EF","anos":[8]},{"codigo":"EF08HI07","texto":"Identificar e contextualizar as especificidades dos diversos processos de independência nas Américas, seus aspectos populacionais e suas conformações territoriais.","et":"EF","anos":[8]},{"codigo":"EF08HI08","texto":"Conhecer o ideário dos líderes dos movimentos independentistas e seu papel nas revoluções que levaram à independência das colônias hispano-americanas.","et":"EF","anos":[8]},{"codigo":"EF08HI09","texto":"Conhecer as características e os principais pensadores do Pan-americanismo.","et":"EF","anos":[8]},{"codigo":"EF08HI10","texto":"Identificar a Revolução de São Domingo como evento singular e desdobramento da Revolução Francesa e avaliar suas implicações.","et":"EF","anos":[8]},{"codigo":"EF08HI11","texto":"Identificar e explicar os protagonismos e a atuação de diferentes grupos sociais e étnicos nas lutas de independência no Brasil, na América espanhola e no Haiti.","et":"EF","anos":[8]},{"codigo":"EF08HI12","texto":"Caracterizar a organização política e social no Brasil desde a chegada da Corte portuguesa, em 1808, até 1822 e seus desdobramentos para a história política brasileira.","et":"EF","anos":[8]},{"codigo":"EF08HI13","texto":"Analisar o processo de independência em diferentes países latino-americanos e comparar as formas de governo neles adotadas.","et":"EF","anos":[8]},{"codigo":"EF08HI14","texto":"Discutir a noção da tutela dos grupos indígenas e a participação dos negros na sociedade brasileira do final do período colonial, identificando permanências na forma de preconceitos, estereótipos e violências sobre as populações indígenas e negras no Brasil e nas Américas.","et":"EF","anos":[8]},{"codigo":"EF08HI15","texto":"Identificar e analisar o equilíbrio das forças e os sujeitos envolvidos nas disputas políticas durante o Primeiro e o Segundo Reinado.","et":"EF","anos":[8]},{"codigo":"EF08HI16","texto":"Identificar, comparar e analisar a diversidade política, social e regional nas rebeliões e nos movimentos contestatórios ao poder centralizado.","et":"EF","anos":[8]},{"codigo":"EF08HI17","texto":"Relacionar as transformações territoriais, em razão de questões de fronteiras, com as tensões e conflitos durante o Império.","et":"EF","anos":[8]},{"codigo":"EF08HI18","texto":"Identificar as questões internas e externas sobre a atuação do Brasil na Guerra do Paraguai e discutir diferentes versões sobre o conflito.","et":"EF","anos":[8]},{"codigo":"EF08HI19","texto":"Formular questionamentos sobre o legado da escravidão nas Américas, com base na seleção e consulta de fontes de diferentes naturezas.","et":"EF","anos":[8]},{"codigo":"EF08HI20","texto":"Identificar e relacionar aspectos das estruturas sociais da atualidade com os legados da escravidão no Brasil e discutir a importância de ações afirmativas.","et":"EF","anos":[8]},{"codigo":"EF08HI21","texto":"Identificar e analisar as políticas oficiais com relação ao indígena durante o Império.","et":"EF","anos":[8]},{"codigo":"EF08HI22","texto":"Discutir o papel das culturas letradas, não letradas e das artes na produção das identidades no Brasil do século XIX.","et":"EF","anos":[8]},{"codigo":"EF08HI23","texto":"Estabelecer relações causais entre as ideologias raciais e o determinismo no contexto do imperialismo europeu e seus impactos na África e na Ásia.","et":"EF","anos":[8]},{"codigo":"EF08HI24","texto":"Reconhecer os principais produtos, utilizados pelos europeus, procedentes do continente africano durante o imperialismo e analisar os impactos sobre as comunidades locais na forma de organização e exploração econômica.","et":"EF","anos":[8]},{"codigo":"EF08HI25","texto":"Caracterizar e contextualizar aspectos das relações entre os Estados Unidos da América e a América Latina no século XIX.","et":"EF","anos":[8]},{"codigo":"EF08HI26","texto":"Identificar e contextualizar o protagonismo das populações locais na resistência ao imperialismo na África e Ásia.","et":"EF","anos":[8]},{"codigo":"EF08HI27","texto":"Identificar as tensões e os significados dos discursos civilizatórios, avaliando seus impactos negativos para os povos indígenas originários e as populações negras nas Américas.","et":"EF","anos":[8]},{"codigo":"EF09HI01","texto":"Descrever e contextualizar os principais aspectos sociais, culturais, econômicos e políticos da emergência da República no Brasil.","et":"EF","anos":[9]},{"codigo":"EF09HI02","texto":"Caracterizar e compreender os ciclos da história republicana, identificando particularidades da história local e regional até 1954.","et":"EF","anos":[9]},{"codigo":"EF09HI03","texto":"Identificar os mecanismos de inserção dos negros na sociedade brasileira pós-abolição e avaliar os seus resultados.","et":"EF","anos":[9]},{"codigo":"EF09HI04","texto":"Discutir a importância da participação da população negra na formação econômica, política e social do Brasil.","et":"EF","anos":[9]},{"codigo":"EF09HI05","texto":"Identificar os processos de urbanização e modernização da sociedade brasileira e avaliar suas contradições e impactos na região em que vive.","et":"EF","anos":[9]},{"codigo":"EF09HI06","texto":"Identificar e discutir o papel do trabalhismo como força política, social e cultural no Brasil, em diferentes escalas (nacional, regional, cidade, comunidade).","et":"EF","anos":[9]},{"codigo":"EF09HI07","texto":"Identificar e explicar, em meio a lógicas de inclusão e exclusão, as pautas dos povos indígenas, no contexto republicano (até 1964), e das populações afrodescendentes.","et":"EF","anos":[9]},{"codigo":"EF09HI08","texto":"Identificar as transformações ocorridas no debate sobre as questões da diversidade no Brasil durante o século XX e compreender o significado das mudanças de abordagem em relação ao tema.","et":"EF","anos":[9]},{"codigo":"EF09HI09","texto":"Relacionar as conquistas de direitos políticos, sociais e civis à atuação de movimentos sociais.","et":"EF","anos":[9]},{"codigo":"EF09HI10","texto":"Identificar e relacionar as dinâmicas do capitalismo e suas crises, os grandes conflitos mundiais e os conflitos vivenciados na Europa.","et":"EF","anos":[9]},{"codigo":"EF09HI11","texto":"Identificar as especificidades e os desdobramentos mundiais da Revolução Russa e seu significado histórico.","et":"EF","anos":[9]},{"codigo":"EF09HI12","texto":"Analisar a crise capitalista de 1929 e seus desdobramentos em relação à economia global.","et":"EF","anos":[9]},{"codigo":"EF09HI13","texto":"Descrever e contextualizar os processos da emergência do fascismo e do nazismo, a consolidação dos estados totalitários e as práticas de extermínio (como o holocausto).","et":"EF","anos":[9]},{"codigo":"EF09HI14","texto":"Caracterizar e discutir as dinâmicas do colonialismo no continente africano e asiático e as lógicas de resistência das populações locais diante das questões internacionais.","et":"EF","anos":[9]},{"codigo":"EF09HI15","texto":"Discutir as motivações que levaram à criação da Organização das Nações Unidas (ONU) no contexto do pós-guerra e os propósitos dessa organização.","et":"EF","anos":[9]},{"codigo":"EF09HI16","texto":"Relacionar a Carta dos Direitos Humanos ao processo de afirmação dos direitos fundamentais e de defesa da dignidade humana, valorizando as instituições voltadas para a defesa desses direitos e para a identificação dos agentes responsáveis por sua violação.","et":"EF","anos":[9]},{"codigo":"EF09HI17","texto":"Identificar e analisar processos sociais, econômicos, culturais e políticos do Brasil a partir de 1946.","et":"EF","anos":[9]},{"codigo":"EF09HI18","texto":"Descrever e analisar as relações entre as transformações urbanas e seus impactos na cultura brasileira entre 1946 e 1964 e na produção das desigualdades regionais e sociais.","et":"EF","anos":[9]},{"codigo":"EF09HI19","texto":"Identificar e compreender o processo que resultou na ditadura civil-militar no Brasil e discutir a emergência de questões relacionadas à memória e à justiça sobre os casos de violação dos direitos humanos.","et":"EF","anos":[9]},{"codigo":"EF09HI20","texto":"Discutir os processos de resistência e as propostas de reorganização da sociedade brasileira durante a ditadura civil-militar.","et":"EF","anos":[9]},{"codigo":"EF09HI21","texto":"Identificar e relacionar as demandas indígenas e quilombolas como forma de contestação ao modelo desenvolvimentista da ditadura.","et":"EF","anos":[9]},{"codigo":"EF09HI22","texto":"Discutir o papel da mobilização da sociedade brasileira do final do período ditatorial até a Constituição de 1988.","et":"EF","anos":[9]},{"codigo":"EF09HI23","texto":"Identificar direitos civis, políticos e sociais expressos na Constituição de 1988 e relacioná-los à noção de cidadania e ao pacto da sociedade brasileira de combate a diversas formas de preconceito, como o racismo.","et":"EF","anos":[9]},{"codigo":"EF09HI24","texto":"Analisar as transformações políticas, econômicas, sociais e culturais de 1989 aos dias atuais, identificando questões prioritárias para a promoção da cidadania e dos valores democráticos.","et":"EF","anos":[9]},{"codigo":"EF09HI25","texto":"Relacionar as transformações da sociedade brasileira aos protagonismos da sociedade civil após 1989.","et":"EF","anos":[9]},{"codigo":"EF09HI26","texto":"Discutir e analisar as causas da violência contra populações marginalizadas (negros, indígenas, mulheres, homossexuais, camponeses, pobres etc.) com vistas à tomada de consciência e à construção de uma cultura de paz, empatia e respeito às pessoas.","et":"EF","anos":[9]},{"codigo":"EF09HI27","texto":"Relacionar aspectos das mudanças econômicas, culturais e sociais ocorridas no Brasil a partir da década de 1990 ao papel do País no cenário internacional na era da globalização.","et":"EF","anos":[9]},{"codigo":"EF09HI28","texto":"Identificar e analisar aspectos da Guerra Fria, seus principais conflitos e as tensões geopolíticas no interior dos blocos liderados por soviéticos e estadunidenses.","et":"EF","anos":[9]},{"codigo":"EF09HI29","texto":"Descrever e analisar as experiências ditatoriais na América Latina, seus procedimentos e vínculos com o poder, em nível nacional e internacional, e a atuação de movimentos de contestação às ditaduras.","et":"EF","anos":[9]},{"codigo":"EF09HI30","texto":"Comparar as características dos regimes ditatoriais latino-americanos, com especial atenção para a censura política, a opressão e o uso da força, bem como para as reformas econômicas e sociais e seus impactos.","et":"EF","anos":[9]},{"codigo":"EF09HI31","texto":"Descrever e avaliar os processos de descolonização na África e na Ásia.","et":"EF","anos":[9]},{"codigo":"EF09HI32","texto":"Analisar mudanças e permanências associadas ao processo de globalização, considerando os argumentos dos movimentos críticos às políticas globais.","et":"EF","anos":[9]},{"codigo":"EF09HI33","texto":"Analisar as transformações nas relações políticas locais e globais geradas pelo desenvolvimento das tecnologias digitais de informação e comunicação.","et":"EF","anos":[9]},{"codigo":"EF09HI34","texto":"Discutir as motivações da adoção de diferentes políticas econômicas na América Latina, assim como seus impactos sociais nos países da região.","et":"EF","anos":[9]},{"codigo":"EF09HI35","texto":"Analisar os aspectos relacionados ao fenômeno do terrorismo na contemporaneidade, incluindo os movimentos migratórios e os choques entre diferentes grupos e culturas.","et":"EF","anos":[9]},{"codigo":"EF09HI36","texto":"Identificar e discutir as diversidades identitárias e seus significados históricos no início do século XXI, combatendo qualquer forma de preconceito e violência.","et":"EF","anos":[9]},{"codigo":"EM13CHS101","texto":"Identificar, analisar e comparar diferentes fontes e narrativas expressas em diversas linguagens, com vistas à compreensão de ideias filosóficas e de processos e eventos históricos, geográficos, políticos, econômicos, sociais, ambientais e culturais.","et":"EM"},{"codigo":"EM13CHS102","texto":"Identificar, analisar e discutir as circunstâncias históricas, geográficas, políticas, econômicas, sociais, ambientais e culturais de matrizes conceituais (etnocentrismo, racismo, evolução, modernidade, cooperativismo/desenvolvimento etc.), avaliando criticamente seu significado histórico e comparando-as a narrativas que contemplem outros agentes e discursos.","et":"EM"},{"codigo":"EM13CHS103","texto":"Elaborar hipóteses, selecionar evidências e compor argumentos relativos a processos políticos, econômicos, sociais, ambientais, culturais e epistemológicos, com base na sistematização de dados e informações de diversas naturezas (expressões artísticas, textos filosóficos e sociológicos, documentos históricos e geográficos, gráficos, mapas, tabelas, tradições orais, entre outros).","et":"EM"},{"codigo":"EM13CHS104","texto":"Analisar objetos e vestígios da cultura material e imaterial de modo a identificar conhecimentos, valores, crenças e práticas que caracterizam a identidade e a diversidade cultural de diferentes sociedades inseridas no tempo e no espaço.","et":"EM"},{"codigo":"EM13CHS105","texto":"Identificar, contextualizar e criticar tipologias evolutivas (populações nômades e sedentárias, entre outras) e oposições dicotômicas (cidade/campo, cultura/ natureza, civilizados/bárbaros, razão/emoção, material/virtual etc.), explicitando suas ambiguidades.","et":"EM"},{"codigo":"EM13CHS106","texto":"Utilizar as linguagens cartográfica, gráfica e iconográfica, diferentes gêneros textuais e tecnologias digitais de informação e comunicação de forma crítica, significativa, reflexiva e ética nas diversas práticas sociais, incluindo as escolares, para se comunicar, acessar e difundir informações, produzir conhecimentos, resolver problemas e exercer protagonismo e autoria na vida pessoal e coletiva.","et":"EM"},{"codigo":"EM13CHS201","texto":"Analisar e caracterizar as dinâmicas das populações, das mercadorias e do capital nos diversos continentes, com destaque para a mobilidade e a fixação de pessoas, grupos humanos e povos, em função de eventos naturais, políticos, econômicos, sociais, religiosos e culturais, de modo a compreender e posicionar-se criticamente em relação a esses processos e às possíveis relações entre eles.","et":"EM"},{"codigo":"EM13CHS202","texto":"Analisar e avaliar os impactos das tecnologias na estruturação e nas dinâmicas de grupos, povos e sociedades contemporâneos (fluxos populacionais, financeiros, de mercadorias, de informações, de valores éticos e culturais etc.), bem como suas interferências nas decisões políticas, sociais, ambientais, econômicas e culturais.","et":"EM"},{"codigo":"EM13CHS203","texto":"Comparar os significados de território, fronteiras e vazio (espacial, temporal e cultural) em diferentes sociedades, contextualizando e relativizando visões dualistas (civilização/barbárie, nomadismo/sedentarismo, esclarecimento/obscurantismo, cidade/campo, entre outras).","et":"EM"},{"codigo":"EM13CHS204","texto":"Comparar e avaliar os processos de ocupação do espaço e a formação de territórios, territorialidades e fronteiras, identificando o papel de diferentes agentes (como grupos sociais e culturais, impérios, Estados Nacionais e organismos internacionais) e considerando os conflitos populacionais (internos e externos), a diversidade étnico-cultural e as características socioeconômicas, políticas e tecnológicas.","et":"EM"},{"codigo":"EM13CHS205","texto":"Analisar a produção de diferentes territorialidades em suas dimensões culturais, econômicas, ambientais, políticas e sociais, no Brasil e no mundo contemporâneo, com destaque para as culturas juvenis.","et":"EM"},{"codigo":"EM13CHS206","texto":"Analisar a ocupação humana e a produção do espaço em diferentes tempos, aplicando os princípios de localização, distribuição, ordem, extensão, conexão, arranjos, casualidade, entre outros que contribuem para o raciocínio geográfico.","et":"EM"},{"codigo":"EM13CHS301","texto":"Problematizar hábitos e práticas individuais e coletivos de produção, reaproveitamento e descarte de resíduos em metrópoles, áreas urbanas e rurais, e comunidades com diferentes características socioeconômicas, e elaborar e/ou selecionar propostas de ação que promovam a sustentabilidade socioambiental, o combate à poluição sistêmica e o consumo responsável.","et":"EM"},{"codigo":"EM13CHS302","texto":"Analisar e avaliar criticamente os impactos econômicos e socioambientais de cadeias produtivas ligadas à exploração de recursos naturais e às atividades agropecuárias em diferentes ambientes e escalas de análise, considerando o modo de vida das populações locais - entre elas as indígenas, quilombolas e demais comunidades tradicionais -, suas práticas agroextrativistas e o compromisso com a sustentabilidade.","et":"EM"},{"codigo":"EM13CHS303","texto":"Debater e avaliar o papel da indústria cultural e das culturas de massa no estímulo ao consumismo, seus impactos econômicos e socioambientais, com vistas à percepção crítica das necessidades criadas pelo consumo e à adoção de hábitos sustentáveis.","et":"EM"},{"codigo":"EM13CHS304","texto":"Analisar os impactos socioambientais decorrentes de práticas de instituições governamentais, de empresas e de indivíduos, discutindo as origens dessas práticas, selecionando, incorporando e promovendo aquelas que favoreçam a consciência e a ética socioambiental e o consumo responsável.","et":"EM"},{"codigo":"EM13CHS305","texto":"Analisar e discutir o papel e as competências legais dos organismos nacionais e internacionais de regulação, controle e fiscalização ambiental e dos acordos internacionais para a promoção e a garantia de práticas ambientais sustentáveis.","et":"EM"},{"codigo":"EM13CHS306","texto":"Contextualizar, comparar e avaliar os impactos de diferentes modelos socioeconômicos no uso dos recursos naturais e na promoção da sustentabilidade econômica e socioambiental do planeta (como a adoção dos sistemas da agrobiodiversidade e agroflorestal por diferentes comunidades, entre outros).","et":"EM"},{"codigo":"EM13CHS401","texto":"Identificar e analisar as relações entre sujeitos, grupos, classes sociais e sociedades com culturas distintas diante das transformações técnicas, tecnológicas e informacionais e das novas formas de trabalho ao longo do tempo, em diferentes espaços (urbanos e rurais) e contextos.","et":"EM"},{"codigo":"EM13CHS402","texto":"Analisar e comparar indicadores de emprego, trabalho e renda em diferentes espaços, escalas e tempos, associando-os a processos de estratificação e desigualdade socioeconômica.","et":"EM"},{"codigo":"EM13CHS403","texto":"Caracterizar e analisar os impactos das transformações tecnológicas nas relações sociais e de trabalho próprias da contemporaneidade, promovendo ações voltadas à superação das desigualdades sociais, da opressão e da violação dos Direitos Humanos.","et":"EM"},{"codigo":"EM13CHS404","texto":"Identificar e discutir os múltiplos aspectos do trabalho em diferentes circunstâncias e contextos históricos e/ou geográficos e seus efeitos sobre as gerações, em especial, os jovens, levando em consideração, na atualidade, as transformações técnicas, tecnológicas e informacionais.","et":"EM"},{"codigo":"EM13CHS501","texto":"Analisar os fundamentos da ética em diferentes culturas, tempos e espaços, identificando processos que contribuem para a formação de sujeitos éticos que valorizem a liberdade, a cooperação, a autonomia, o empreendedorismo, a convivência democrática e a solidariedade.","et":"EM"},{"codigo":"EM13CHS502","texto":"Analisar situações da vida cotidiana, estilos de vida, valores, condutas etc., desnaturalizando e problematizando formas de desigualdade, preconceito, intolerância e discriminação, e identificar ações que promovam os Direitos Humanos, a solidariedade e o respeito às diferenças e às liberdades individuais.","et":"EM"},{"codigo":"EM13CHS503","texto":"Identificar diversas formas de violência (física, simbólica, psicológica etc.), suas principais vítimas, suas causas sociais, psicológicas e afetivas, seus significados e usos políticos, sociais e culturais, discutindo e avaliando mecanismos para combatê-las, com base em argumentos éticos.","et":"EM"},{"codigo":"EM13CHS504","texto":"Analisar e avaliar os impasses ético-políticos decorrentes das transformações culturais, sociais, históricas, científicas e tecnológicas no mundo contemporâneo e seus desdobramentos nas atitudes e nos valores de indivíduos, grupos sociais, sociedades e culturas.","et":"EM"},{"codigo":"EM13CHS601","texto":"Identificar e analisar as demandas e os protagonismos políticos, sociais e culturais dos povos indígenas e das populações afrodescendentes (incluindo as quilombolas) no Brasil contemporâneo considerando a história das Américas e o contexto de exclusão e inclusão precária desses grupos na ordem social e econômica atual, promovendo ações para a redução das desigualdades étnico-raciais no país.","et":"EM"},{"codigo":"EM13CHS602","texto":"Identificar e caracterizar a presença do paternalismo, do autoritarismo e do populismo na política, na sociedade e nas culturas brasileira e latino-americana, em períodos ditatoriais e democráticos, relacionando-os com as formas de organização e de articulação das sociedades em defesa da autonomia, da liberdade, do diálogo e da promoção da democracia, da cidadania e dos direitos humanos na sociedade atual.","et":"EM"},{"codigo":"EM13CHS603","texto":"Analisar a formação de diferentes países, povos e nações e de suas experiências políticas e de exercício da cidadania, aplicando conceitos políticos básicos (Estado, poder, formas, sistemas e regimes de governo, soberania etc.).","et":"EM"},{"codigo":"EM13CHS604","texto":"Discutir o papel dos organismos internacionais no contexto mundial, com vistas à elaboração de uma visão crítica sobre seus limites e suas formas de atuação nos países, considerando os aspectos positivos e negativos dessa atuação para as populações locais.","et":"EM"},{"codigo":"EM13CHS605","texto":"Analisar os princípios da declaração dos Direitos Humanos, recorrendo às noções de justiça, igualdade e fraternidade, identificar os progressos e entraves à concretização desses direitos nas diversas sociedades contemporâneas e promover ações concretas diante da desigualdade e das violações desses direitos em diferentes espaços de vivência, respeitando a identidade de cada grupo e de cada indivíduo.","et":"EM"},{"codigo":"EM13CHS606","texto":"Analisar as características socioeconômicas da sociedade brasileira - com base na análise de documentos (dados, tabelas, mapas etc.) de diferentes fontes - e propor medidas para enfrentar os problemas identificados e construir uma sociedade mais próspera, justa e inclusiva, que valorize o protagonismo de seus cidadãos e promova o autoconhecimento, a autoestima, a autoconfiança e a empatia.","et":"EM"}],"Filosofia":[{"codigo":"EM13CHS101","texto":"Identificar, analisar e comparar diferentes fontes e narrativas expressas em diversas linguagens, com vistas à compreensão de ideias filosóficas e de processos e eventos históricos, geográficos, políticos, econômicos, sociais, ambientais e culturais.","et":"EM"},{"codigo":"EM13CHS102","texto":"Identificar, analisar e discutir as circunstâncias históricas, geográficas, políticas, econômicas, sociais, ambientais e culturais de matrizes conceituais (etnocentrismo, racismo, evolução, modernidade, cooperativismo/desenvolvimento etc.), avaliando criticamente seu significado histórico e comparando-as a narrativas que contemplem outros agentes e discursos.","et":"EM"},{"codigo":"EM13CHS103","texto":"Elaborar hipóteses, selecionar evidências e compor argumentos relativos a processos políticos, econômicos, sociais, ambientais, culturais e epistemológicos, com base na sistematização de dados e informações de diversas naturezas (expressões artísticas, textos filosóficos e sociológicos, documentos históricos e geográficos, gráficos, mapas, tabelas, tradições orais, entre outros).","et":"EM"},{"codigo":"EM13CHS104","texto":"Analisar objetos e vestígios da cultura material e imaterial de modo a identificar conhecimentos, valores, crenças e práticas que caracterizam a identidade e a diversidade cultural de diferentes sociedades inseridas no tempo e no espaço.","et":"EM"},{"codigo":"EM13CHS105","texto":"Identificar, contextualizar e criticar tipologias evolutivas (populações nômades e sedentárias, entre outras) e oposições dicotômicas (cidade/campo, cultura/ natureza, civilizados/bárbaros, razão/emoção, material/virtual etc.), explicitando suas ambiguidades.","et":"EM"},{"codigo":"EM13CHS106","texto":"Utilizar as linguagens cartográfica, gráfica e iconográfica, diferentes gêneros textuais e tecnologias digitais de informação e comunicação de forma crítica, significativa, reflexiva e ética nas diversas práticas sociais, incluindo as escolares, para se comunicar, acessar e difundir informações, produzir conhecimentos, resolver problemas e exercer protagonismo e autoria na vida pessoal e coletiva.","et":"EM"},{"codigo":"EM13CHS201","texto":"Analisar e caracterizar as dinâmicas das populações, das mercadorias e do capital nos diversos continentes, com destaque para a mobilidade e a fixação de pessoas, grupos humanos e povos, em função de eventos naturais, políticos, econômicos, sociais, religiosos e culturais, de modo a compreender e posicionar-se criticamente em relação a esses processos e às possíveis relações entre eles.","et":"EM"},{"codigo":"EM13CHS202","texto":"Analisar e avaliar os impactos das tecnologias na estruturação e nas dinâmicas de grupos, povos e sociedades contemporâneos (fluxos populacionais, financeiros, de mercadorias, de informações, de valores éticos e culturais etc.), bem como suas interferências nas decisões políticas, sociais, ambientais, econômicas e culturais.","et":"EM"},{"codigo":"EM13CHS203","texto":"Comparar os significados de território, fronteiras e vazio (espacial, temporal e cultural) em diferentes sociedades, contextualizando e relativizando visões dualistas (civilização/barbárie, nomadismo/sedentarismo, esclarecimento/obscurantismo, cidade/campo, entre outras).","et":"EM"},{"codigo":"EM13CHS204","texto":"Comparar e avaliar os processos de ocupação do espaço e a formação de territórios, territorialidades e fronteiras, identificando o papel de diferentes agentes (como grupos sociais e culturais, impérios, Estados Nacionais e organismos internacionais) e considerando os conflitos populacionais (internos e externos), a diversidade étnico-cultural e as características socioeconômicas, políticas e tecnológicas.","et":"EM"},{"codigo":"EM13CHS205","texto":"Analisar a produção de diferentes territorialidades em suas dimensões culturais, econômicas, ambientais, políticas e sociais, no Brasil e no mundo contemporâneo, com destaque para as culturas juvenis.","et":"EM"},{"codigo":"EM13CHS206","texto":"Analisar a ocupação humana e a produção do espaço em diferentes tempos, aplicando os princípios de localização, distribuição, ordem, extensão, conexão, arranjos, casualidade, entre outros que contribuem para o raciocínio geográfico.","et":"EM"},{"codigo":"EM13CHS301","texto":"Problematizar hábitos e práticas individuais e coletivos de produção, reaproveitamento e descarte de resíduos em metrópoles, áreas urbanas e rurais, e comunidades com diferentes características socioeconômicas, e elaborar e/ou selecionar propostas de ação que promovam a sustentabilidade socioambiental, o combate à poluição sistêmica e o consumo responsável.","et":"EM"},{"codigo":"EM13CHS302","texto":"Analisar e avaliar criticamente os impactos econômicos e socioambientais de cadeias produtivas ligadas à exploração de recursos naturais e às atividades agropecuárias em diferentes ambientes e escalas de análise, considerando o modo de vida das populações locais - entre elas as indígenas, quilombolas e demais comunidades tradicionais -, suas práticas agroextrativistas e o compromisso com a sustentabilidade.","et":"EM"},{"codigo":"EM13CHS303","texto":"Debater e avaliar o papel da indústria cultural e das culturas de massa no estímulo ao consumismo, seus impactos econômicos e socioambientais, com vistas à percepção crítica das necessidades criadas pelo consumo e à adoção de hábitos sustentáveis.","et":"EM"},{"codigo":"EM13CHS304","texto":"Analisar os impactos socioambientais decorrentes de práticas de instituições governamentais, de empresas e de indivíduos, discutindo as origens dessas práticas, selecionando, incorporando e promovendo aquelas que favoreçam a consciência e a ética socioambiental e o consumo responsável.","et":"EM"},{"codigo":"EM13CHS305","texto":"Analisar e discutir o papel e as competências legais dos organismos nacionais e internacionais de regulação, controle e fiscalização ambiental e dos acordos internacionais para a promoção e a garantia de práticas ambientais sustentáveis.","et":"EM"},{"codigo":"EM13CHS306","texto":"Contextualizar, comparar e avaliar os impactos de diferentes modelos socioeconômicos no uso dos recursos naturais e na promoção da sustentabilidade econômica e socioambiental do planeta (como a adoção dos sistemas da agrobiodiversidade e agroflorestal por diferentes comunidades, entre outros).","et":"EM"},{"codigo":"EM13CHS401","texto":"Identificar e analisar as relações entre sujeitos, grupos, classes sociais e sociedades com culturas distintas diante das transformações técnicas, tecnológicas e informacionais e das novas formas de trabalho ao longo do tempo, em diferentes espaços (urbanos e rurais) e contextos.","et":"EM"},{"codigo":"EM13CHS402","texto":"Analisar e comparar indicadores de emprego, trabalho e renda em diferentes espaços, escalas e tempos, associando-os a processos de estratificação e desigualdade socioeconômica.","et":"EM"},{"codigo":"EM13CHS403","texto":"Caracterizar e analisar os impactos das transformações tecnológicas nas relações sociais e de trabalho próprias da contemporaneidade, promovendo ações voltadas à superação das desigualdades sociais, da opressão e da violação dos Direitos Humanos.","et":"EM"},{"codigo":"EM13CHS404","texto":"Identificar e discutir os múltiplos aspectos do trabalho em diferentes circunstâncias e contextos históricos e/ou geográficos e seus efeitos sobre as gerações, em especial, os jovens, levando em consideração, na atualidade, as transformações técnicas, tecnológicas e informacionais.","et":"EM"},{"codigo":"EM13CHS501","texto":"Analisar os fundamentos da ética em diferentes culturas, tempos e espaços, identificando processos que contribuem para a formação de sujeitos éticos que valorizem a liberdade, a cooperação, a autonomia, o empreendedorismo, a convivência democrática e a solidariedade.","et":"EM"},{"codigo":"EM13CHS502","texto":"Analisar situações da vida cotidiana, estilos de vida, valores, condutas etc., desnaturalizando e problematizando formas de desigualdade, preconceito, intolerância e discriminação, e identificar ações que promovam os Direitos Humanos, a solidariedade e o respeito às diferenças e às liberdades individuais.","et":"EM"},{"codigo":"EM13CHS503","texto":"Identificar diversas formas de violência (física, simbólica, psicológica etc.), suas principais vítimas, suas causas sociais, psicológicas e afetivas, seus significados e usos políticos, sociais e culturais, discutindo e avaliando mecanismos para combatê-las, com base em argumentos éticos.","et":"EM"},{"codigo":"EM13CHS504","texto":"Analisar e avaliar os impasses ético-políticos decorrentes das transformações culturais, sociais, históricas, científicas e tecnológicas no mundo contemporâneo e seus desdobramentos nas atitudes e nos valores de indivíduos, grupos sociais, sociedades e culturas.","et":"EM"},{"codigo":"EM13CHS601","texto":"Identificar e analisar as demandas e os protagonismos políticos, sociais e culturais dos povos indígenas e das populações afrodescendentes (incluindo as quilombolas) no Brasil contemporâneo considerando a história das Américas e o contexto de exclusão e inclusão precária desses grupos na ordem social e econômica atual, promovendo ações para a redução das desigualdades étnico-raciais no país.","et":"EM"},{"codigo":"EM13CHS602","texto":"Identificar e caracterizar a presença do paternalismo, do autoritarismo e do populismo na política, na sociedade e nas culturas brasileira e latino-americana, em períodos ditatoriais e democráticos, relacionando-os com as formas de organização e de articulação das sociedades em defesa da autonomia, da liberdade, do diálogo e da promoção da democracia, da cidadania e dos direitos humanos na sociedade atual.","et":"EM"},{"codigo":"EM13CHS603","texto":"Analisar a formação de diferentes países, povos e nações e de suas experiências políticas e de exercício da cidadania, aplicando conceitos políticos básicos (Estado, poder, formas, sistemas e regimes de governo, soberania etc.).","et":"EM"},{"codigo":"EM13CHS604","texto":"Discutir o papel dos organismos internacionais no contexto mundial, com vistas à elaboração de uma visão crítica sobre seus limites e suas formas de atuação nos países, considerando os aspectos positivos e negativos dessa atuação para as populações locais.","et":"EM"},{"codigo":"EM13CHS605","texto":"Analisar os princípios da declaração dos Direitos Humanos, recorrendo às noções de justiça, igualdade e fraternidade, identificar os progressos e entraves à concretização desses direitos nas diversas sociedades contemporâneas e promover ações concretas diante da desigualdade e das violações desses direitos em diferentes espaços de vivência, respeitando a identidade de cada grupo e de cada indivíduo.","et":"EM"},{"codigo":"EM13CHS606","texto":"Analisar as características socioeconômicas da sociedade brasileira - com base na análise de documentos (dados, tabelas, mapas etc.) de diferentes fontes - e propor medidas para enfrentar os problemas identificados e construir uma sociedade mais próspera, justa e inclusiva, que valorize o protagonismo de seus cidadãos e promova o autoconhecimento, a autoestima, a autoconfiança e a empatia.","et":"EM"}],"Sociologia":[{"codigo":"EM13CHS101","texto":"Identificar, analisar e comparar diferentes fontes e narrativas expressas em diversas linguagens, com vistas à compreensão de ideias filosóficas e de processos e eventos históricos, geográficos, políticos, econômicos, sociais, ambientais e culturais.","et":"EM"},{"codigo":"EM13CHS102","texto":"Identificar, analisar e discutir as circunstâncias históricas, geográficas, políticas, econômicas, sociais, ambientais e culturais de matrizes conceituais (etnocentrismo, racismo, evolução, modernidade, cooperativismo/desenvolvimento etc.), avaliando criticamente seu significado histórico e comparando-as a narrativas que contemplem outros agentes e discursos.","et":"EM"},{"codigo":"EM13CHS103","texto":"Elaborar hipóteses, selecionar evidências e compor argumentos relativos a processos políticos, econômicos, sociais, ambientais, culturais e epistemológicos, com base na sistematização de dados e informações de diversas naturezas (expressões artísticas, textos filosóficos e sociológicos, documentos históricos e geográficos, gráficos, mapas, tabelas, tradições orais, entre outros).","et":"EM"},{"codigo":"EM13CHS104","texto":"Analisar objetos e vestígios da cultura material e imaterial de modo a identificar conhecimentos, valores, crenças e práticas que caracterizam a identidade e a diversidade cultural de diferentes sociedades inseridas no tempo e no espaço.","et":"EM"},{"codigo":"EM13CHS105","texto":"Identificar, contextualizar e criticar tipologias evolutivas (populações nômades e sedentárias, entre outras) e oposições dicotômicas (cidade/campo, cultura/ natureza, civilizados/bárbaros, razão/emoção, material/virtual etc.), explicitando suas ambiguidades.","et":"EM"},{"codigo":"EM13CHS106","texto":"Utilizar as linguagens cartográfica, gráfica e iconográfica, diferentes gêneros textuais e tecnologias digitais de informação e comunicação de forma crítica, significativa, reflexiva e ética nas diversas práticas sociais, incluindo as escolares, para se comunicar, acessar e difundir informações, produzir conhecimentos, resolver problemas e exercer protagonismo e autoria na vida pessoal e coletiva.","et":"EM"},{"codigo":"EM13CHS201","texto":"Analisar e caracterizar as dinâmicas das populações, das mercadorias e do capital nos diversos continentes, com destaque para a mobilidade e a fixação de pessoas, grupos humanos e povos, em função de eventos naturais, políticos, econômicos, sociais, religiosos e culturais, de modo a compreender e posicionar-se criticamente em relação a esses processos e às possíveis relações entre eles.","et":"EM"},{"codigo":"EM13CHS202","texto":"Analisar e avaliar os impactos das tecnologias na estruturação e nas dinâmicas de grupos, povos e sociedades contemporâneos (fluxos populacionais, financeiros, de mercadorias, de informações, de valores éticos e culturais etc.), bem como suas interferências nas decisões políticas, sociais, ambientais, econômicas e culturais.","et":"EM"},{"codigo":"EM13CHS203","texto":"Comparar os significados de território, fronteiras e vazio (espacial, temporal e cultural) em diferentes sociedades, contextualizando e relativizando visões dualistas (civilização/barbárie, nomadismo/sedentarismo, esclarecimento/obscurantismo, cidade/campo, entre outras).","et":"EM"},{"codigo":"EM13CHS204","texto":"Comparar e avaliar os processos de ocupação do espaço e a formação de territórios, territorialidades e fronteiras, identificando o papel de diferentes agentes (como grupos sociais e culturais, impérios, Estados Nacionais e organismos internacionais) e considerando os conflitos populacionais (internos e externos), a diversidade étnico-cultural e as características socioeconômicas, políticas e tecnológicas.","et":"EM"},{"codigo":"EM13CHS205","texto":"Analisar a produção de diferentes territorialidades em suas dimensões culturais, econômicas, ambientais, políticas e sociais, no Brasil e no mundo contemporâneo, com destaque para as culturas juvenis.","et":"EM"},{"codigo":"EM13CHS206","texto":"Analisar a ocupação humana e a produção do espaço em diferentes tempos, aplicando os princípios de localização, distribuição, ordem, extensão, conexão, arranjos, casualidade, entre outros que contribuem para o raciocínio geográfico.","et":"EM"},{"codigo":"EM13CHS301","texto":"Problematizar hábitos e práticas individuais e coletivos de produção, reaproveitamento e descarte de resíduos em metrópoles, áreas urbanas e rurais, e comunidades com diferentes características socioeconômicas, e elaborar e/ou selecionar propostas de ação que promovam a sustentabilidade socioambiental, o combate à poluição sistêmica e o consumo responsável.","et":"EM"},{"codigo":"EM13CHS302","texto":"Analisar e avaliar criticamente os impactos econômicos e socioambientais de cadeias produtivas ligadas à exploração de recursos naturais e às atividades agropecuárias em diferentes ambientes e escalas de análise, considerando o modo de vida das populações locais - entre elas as indígenas, quilombolas e demais comunidades tradicionais -, suas práticas agroextrativistas e o compromisso com a sustentabilidade.","et":"EM"},{"codigo":"EM13CHS303","texto":"Debater e avaliar o papel da indústria cultural e das culturas de massa no estímulo ao consumismo, seus impactos econômicos e socioambientais, com vistas à percepção crítica das necessidades criadas pelo consumo e à adoção de hábitos sustentáveis.","et":"EM"},{"codigo":"EM13CHS304","texto":"Analisar os impactos socioambientais decorrentes de práticas de instituições governamentais, de empresas e de indivíduos, discutindo as origens dessas práticas, selecionando, incorporando e promovendo aquelas que favoreçam a consciência e a ética socioambiental e o consumo responsável.","et":"EM"},{"codigo":"EM13CHS305","texto":"Analisar e discutir o papel e as competências legais dos organismos nacionais e internacionais de regulação, controle e fiscalização ambiental e dos acordos internacionais para a promoção e a garantia de práticas ambientais sustentáveis.","et":"EM"},{"codigo":"EM13CHS306","texto":"Contextualizar, comparar e avaliar os impactos de diferentes modelos socioeconômicos no uso dos recursos naturais e na promoção da sustentabilidade econômica e socioambiental do planeta (como a adoção dos sistemas da agrobiodiversidade e agroflorestal por diferentes comunidades, entre outros).","et":"EM"},{"codigo":"EM13CHS401","texto":"Identificar e analisar as relações entre sujeitos, grupos, classes sociais e sociedades com culturas distintas diante das transformações técnicas, tecnológicas e informacionais e das novas formas de trabalho ao longo do tempo, em diferentes espaços (urbanos e rurais) e contextos.","et":"EM"},{"codigo":"EM13CHS402","texto":"Analisar e comparar indicadores de emprego, trabalho e renda em diferentes espaços, escalas e tempos, associando-os a processos de estratificação e desigualdade socioeconômica.","et":"EM"},{"codigo":"EM13CHS403","texto":"Caracterizar e analisar os impactos das transformações tecnológicas nas relações sociais e de trabalho próprias da contemporaneidade, promovendo ações voltadas à superação das desigualdades sociais, da opressão e da violação dos Direitos Humanos.","et":"EM"},{"codigo":"EM13CHS404","texto":"Identificar e discutir os múltiplos aspectos do trabalho em diferentes circunstâncias e contextos históricos e/ou geográficos e seus efeitos sobre as gerações, em especial, os jovens, levando em consideração, na atualidade, as transformações técnicas, tecnológicas e informacionais.","et":"EM"},{"codigo":"EM13CHS501","texto":"Analisar os fundamentos da ética em diferentes culturas, tempos e espaços, identificando processos que contribuem para a formação de sujeitos éticos que valorizem a liberdade, a cooperação, a autonomia, o empreendedorismo, a convivência democrática e a solidariedade.","et":"EM"},{"codigo":"EM13CHS502","texto":"Analisar situações da vida cotidiana, estilos de vida, valores, condutas etc., desnaturalizando e problematizando formas de desigualdade, preconceito, intolerância e discriminação, e identificar ações que promovam os Direitos Humanos, a solidariedade e o respeito às diferenças e às liberdades individuais.","et":"EM"},{"codigo":"EM13CHS503","texto":"Identificar diversas formas de violência (física, simbólica, psicológica etc.), suas principais vítimas, suas causas sociais, psicológicas e afetivas, seus significados e usos políticos, sociais e culturais, discutindo e avaliando mecanismos para combatê-las, com base em argumentos éticos.","et":"EM"},{"codigo":"EM13CHS504","texto":"Analisar e avaliar os impasses ético-políticos decorrentes das transformações culturais, sociais, históricas, científicas e tecnológicas no mundo contemporâneo e seus desdobramentos nas atitudes e nos valores de indivíduos, grupos sociais, sociedades e culturas.","et":"EM"},{"codigo":"EM13CHS601","texto":"Identificar e analisar as demandas e os protagonismos políticos, sociais e culturais dos povos indígenas e das populações afrodescendentes (incluindo as quilombolas) no Brasil contemporâneo considerando a história das Américas e o contexto de exclusão e inclusão precária desses grupos na ordem social e econômica atual, promovendo ações para a redução das desigualdades étnico-raciais no país.","et":"EM"},{"codigo":"EM13CHS602","texto":"Identificar e caracterizar a presença do paternalismo, do autoritarismo e do populismo na política, na sociedade e nas culturas brasileira e latino-americana, em períodos ditatoriais e democráticos, relacionando-os com as formas de organização e de articulação das sociedades em defesa da autonomia, da liberdade, do diálogo e da promoção da democracia, da cidadania e dos direitos humanos na sociedade atual.","et":"EM"},{"codigo":"EM13CHS603","texto":"Analisar a formação de diferentes países, povos e nações e de suas experiências políticas e de exercício da cidadania, aplicando conceitos políticos básicos (Estado, poder, formas, sistemas e regimes de governo, soberania etc.).","et":"EM"},{"codigo":"EM13CHS604","texto":"Discutir o papel dos organismos internacionais no contexto mundial, com vistas à elaboração de uma visão crítica sobre seus limites e suas formas de atuação nos países, considerando os aspectos positivos e negativos dessa atuação para as populações locais.","et":"EM"},{"codigo":"EM13CHS605","texto":"Analisar os princípios da declaração dos Direitos Humanos, recorrendo às noções de justiça, igualdade e fraternidade, identificar os progressos e entraves à concretização desses direitos nas diversas sociedades contemporâneas e promover ações concretas diante da desigualdade e das violações desses direitos em diferentes espaços de vivência, respeitando a identidade de cada grupo e de cada indivíduo.","et":"EM"},{"codigo":"EM13CHS606","texto":"Analisar as características socioeconômicas da sociedade brasileira - com base na análise de documentos (dados, tabelas, mapas etc.) de diferentes fontes - e propor medidas para enfrentar os problemas identificados e construir uma sociedade mais próspera, justa e inclusiva, que valorize o protagonismo de seus cidadãos e promova o autoconhecimento, a autoestima, a autoconfiança e a empatia.","et":"EM"}],"Ensino Religioso":[{"codigo":"EF01ER01","texto":"Identificar e acolher as semelhanças e diferenças entre o eu, o outro e o nós.","et":"EF","anos":[1]},{"codigo":"EF01ER02","texto":"Reconhecer que o seu nome e o das demais pessoas os identificam e os diferenciam.","et":"EF","anos":[1]},{"codigo":"EF01ER03","texto":"Reconhecer e respeitar as características físicas e subjetivas de cada um.","et":"EF","anos":[1]},{"codigo":"EF01ER04","texto":"Valorizar a diversidade de formas de vida.","et":"EF","anos":[1]},{"codigo":"EF01ER05","texto":"Identificar e acolher sentimentos, lembranças, memórias e saberes de cada um.","et":"EF","anos":[1]},{"codigo":"EF01ER06","texto":"Identificar as diferentes formas pelas quais as pessoas manifestam sentimentos, ideias, memórias, gostos e crenças em diferentes espaços.","et":"EF","anos":[1]},{"codigo":"EF02ER01","texto":"Reconhecer os diferentes espaços de convivência.","et":"EF","anos":[2]},{"codigo":"EF02ER02","texto":"Identificar costumes, crenças e formas diversas de viver em variados ambientes de convivência.","et":"EF","anos":[2]},{"codigo":"EF02ER03","texto":"Identificar as diferentes formas de registro das memórias pessoais, familiares e escolares (fotos, músicas, narrativas, álbuns...).","et":"EF","anos":[2]},{"codigo":"EF02ER04","texto":"Identificar os símbolos presentes nos variados espaços de convivência.","et":"EF","anos":[2]},{"codigo":"EF02ER05","texto":"Identificar, distinguir e respeitar símbolos religiosos de distintas manifestações, tradições e instituições religiosas.","et":"EF","anos":[2]},{"codigo":"EF02ER06","texto":"Exemplificar alimentos considerados sagrados por diferentes culturas, tradições e expressões religiosas.","et":"EF","anos":[2]},{"codigo":"EF02ER07","texto":"Identificar significados atribuídos a alimentos em diferentes manifestações e tradições religiosas.","et":"EF","anos":[2]},{"codigo":"EF03ER01","texto":"Identificar e respeitar os diferentes espaços e territórios religiosos de diferentes tradições e movimentos religiosos.","et":"EF","anos":[3]},{"codigo":"EF03ER02","texto":"Caracterizar os espaços e territórios religiosos como locais de realização das práticas celebrativas.","et":"EF","anos":[3]},{"codigo":"EF03ER03","texto":"Identificar e respeitar práticas celebrativas (cerimônias, orações, festividades, peregrinações, entre outras) de diferentes tradições religiosas.","et":"EF","anos":[3]},{"codigo":"EF03ER04","texto":"Caracterizar as práticas celebrativas como parte integrante do conjunto das manifestações religiosas de diferentes culturas e sociedades.","et":"EF","anos":[3]},{"codigo":"EF03ER05","texto":"Reconhecer as indumentárias (roupas, acessórios, símbolos, pinturas corporais) utilizadas em diferentes manifestações e tradições religiosas.","et":"EF","anos":[3]},{"codigo":"EF03ER06","texto":"Caracterizar as indumentárias como elementos integrantes das identidades religiosas.","et":"EF","anos":[3]},{"codigo":"EF04ER01","texto":"Identificar ritos presentes no cotidiano pessoal, familiar, escolar e comunitário.","et":"EF","anos":[4]},{"codigo":"EF04ER02","texto":"Identificar ritos e suas funções em diferentes manifestações e tradições religiosas.","et":"EF","anos":[4]},{"codigo":"EF04ER03","texto":"Caracterizar ritos de iniciação e de passagem em diversos grupos religiosos (nascimento, casamento e morte).","et":"EF","anos":[4]},{"codigo":"EF04ER04","texto":"Identificar as diversas formas de expressão da espiritualidade (orações, cultos, gestos, cantos, dança, meditação) nas diferentes tradições religiosas.","et":"EF","anos":[4]},{"codigo":"EF04ER05","texto":"Identificar representações religiosas em diferentes expressões artísticas (pinturas, arquitetura, esculturas, ícones, símbolos, imagens), reconhecendo-as como parte da identidade de diferentes culturas e tradições religiosas.","et":"EF","anos":[4]},{"codigo":"EF04ER06","texto":"Identificar nomes, significados e representações de divindades nos contextos familiar e comunitário.","et":"EF","anos":[4]},{"codigo":"EF04ER07","texto":"Reconhecer e respeitar as ideias de divindades de diferentes manifestações e tradições religiosas.","et":"EF","anos":[4]},{"codigo":"EF05ER01","texto":"Identificar e respeitar acontecimentos sagrados de diferentes culturas e tradições religiosas como recurso para preservar a memória.","et":"EF","anos":[5]},{"codigo":"EF05ER02","texto":"Identificar mitos de criação em diferentes culturas e tradições religiosas.","et":"EF","anos":[5]},{"codigo":"EF05ER03","texto":"Reconhecer funções e mensagens religiosas contidas nos mitos de criação (concepções de mundo, natureza, ser humano, divindades, vida e morte).","et":"EF","anos":[5]},{"codigo":"EF05ER04","texto":"Reconhecer a importância da tradição oral para preservar memórias e acontecimentos religiosos.","et":"EF","anos":[5]},{"codigo":"EF05ER05","texto":"Identificar elementos da tradição oral nas culturas e religiosidades indígenas, afro-brasileiras, ciganas, entre outras.","et":"EF","anos":[5]},{"codigo":"EF05ER06","texto":"Identificar o papel dos sábios e anciãos na comunicação e preservação da tradição oral.","et":"EF","anos":[5]},{"codigo":"EF05ER07","texto":"Reconhecer, em textos orais, ensinamentos relacionados a modos de ser e viver.","et":"EF","anos":[5]},{"codigo":"EF06ER01","texto":"Reconhecer o papel da tradição escrita na preservação de memórias, acontecimentos e ensinamentos religiosos.","et":"EF","anos":[6]},{"codigo":"EF06ER02","texto":"Reconhecer e valorizar a diversidade de textos religiosos escritos (textos do Budismo, Cristianismo, Espiritismo, Hinduísmo, Islamismo, Judaísmo, entre outros).","et":"EF","anos":[6]},{"codigo":"EF06ER03","texto":"Reconhecer, em textos escritos, ensinamentos relacionados a modos de ser e viver.","et":"EF","anos":[6]},{"codigo":"EF06ER04","texto":"Reconhecer que os textos escritos são utilizados pelas tradições religiosas de maneiras diversas.","et":"EF","anos":[6]},{"codigo":"EF06ER05","texto":"Discutir como o estudo e a interpretação dos textos religiosos influenciam os adeptos a vivenciarem os ensinamentos das tradições religiosas.","et":"EF","anos":[6]},{"codigo":"EF06ER06","texto":"Reconhecer a importância dos mitos, ritos, símbolos e textos na estruturação das diferentes crenças, tradições e movimentos religiosos.","et":"EF","anos":[6]},{"codigo":"EF06ER07","texto":"Exemplificar a relação entre mito, rito e símbolo nas práticas celebrativas de diferentes tradições religiosas.","et":"EF","anos":[6]},{"codigo":"EF07ER01","texto":"Reconhecer e respeitar as práticas de comunicação com as divindades em distintas manifestações e tradições religiosas.","et":"EF","anos":[7]},{"codigo":"EF07ER02","texto":"Identificar práticas de espiritualidade utilizadas pelas pessoas em determinadas situações (acidentes, doenças, fenômenos climáticos).","et":"EF","anos":[7]},{"codigo":"EF07ER03","texto":"Reconhecer os papéis atribuídos às lideranças de diferentes tradições religiosas.","et":"EF","anos":[7]},{"codigo":"EF07ER04","texto":"Exemplificar líderes religiosos que se destacaram por suas contribuições à sociedade.","et":"EF","anos":[7]},{"codigo":"EF07ER05","texto":"Discutir estratégias que promovam a convivência ética e respeitosa entre as religiões.","et":"EF","anos":[7]},{"codigo":"EF07ER06","texto":"Identificar princípios éticos em diferentes tradições religiosas e filosofias de vida, discutindo como podem influenciar condutas pessoais e práticas sociais.","et":"EF","anos":[7]},{"codigo":"EF07ER07","texto":"Identificar e discutir o papel das lideranças religiosas e seculares na defesa e promoção dos direitos humanos.","et":"EF","anos":[7]},{"codigo":"EF07ER08","texto":"Reconhecer o direito à liberdade de consciência, crença ou convicção, questionando concepções e práticas sociais que a violam.","et":"EF","anos":[7]},{"codigo":"EF08ER01","texto":"Discutir como as crenças e convicções podem influenciar escolhas e atitudes pessoais e coletivas.","et":"EF","anos":[8]},{"codigo":"EF08ER02","texto":"Analisar filosofias de vida, manifestações e tradições religiosas destacando seus princípios éticos.","et":"EF","anos":[8]},{"codigo":"EF08ER03","texto":"Analisar doutrinas das diferentes tradições religiosas e suas concepções de mundo, vida e morte.","et":"EF","anos":[8]},{"codigo":"EF08ER04","texto":"Discutir como filosofias de vida, tradições e instituições religiosas podem influenciar diferentes campos da esfera pública (política, saúde, educação, economia).","et":"EF","anos":[8]},{"codigo":"EF08ER05","texto":"Debater sobre as possibilidades e os limites da interferência das tradições religiosas na esfera pública.","et":"EF","anos":[8]},{"codigo":"EF08ER06","texto":"Analisar práticas, projetos e políticas públicas que contribuem para a promoção da liberdade de pensamento, crenças e convicções.","et":"EF","anos":[8]},{"codigo":"EF08ER07","texto":"Analisar as formas de uso das mídias e tecnologias pelas diferentes denominações religiosas.","et":"EF","anos":[8]},{"codigo":"EF09ER01","texto":"Analisar princípios e orientações para o cuidado da vida e nas diversas tradições religiosas e filosofias de vida.","et":"EF","anos":[9]},{"codigo":"EF09ER02","texto":"Discutir as diferentes expressões de valorização e de desrespeito à vida, por meio da análise de matérias nas diferentes mídias.","et":"EF","anos":[9]},{"codigo":"EF09ER03","texto":"Identificar sentidos do viver e do morrer em diferentes tradições religiosas, através do estudo de mitos fundantes.","et":"EF","anos":[9]},{"codigo":"EF09ER04","texto":"Identificar concepções de vida e morte em diferentes tradições religiosas e filosofias de vida, por meio da análise de diferentes ritos fúnebres.","et":"EF","anos":[9]},{"codigo":"EF09ER05","texto":"Analisar as diferentes ideias de imortalidade elaboradas pelas tradições religiosas (ancestralidade, reencarnação, transmigração e ressurreição).","et":"EF","anos":[9]},{"codigo":"EF09ER06","texto":"Reconhecer a coexistência como uma atitude ética de respeito à vida e à dignidade humana.","et":"EF","anos":[9]},{"codigo":"EF09ER07","texto":"Identificar princípios éticos (familiares, religiosos e culturais) que possam alicerçar a construção de projetos de vida.","et":"EF","anos":[9]},{"codigo":"EF09ER08","texto":"Construir projetos de vida assentados em princípios e valores éticos.","et":"EF","anos":[9]}],"Ciências":[{"codigo":"EF01CI01","texto":"Comparar características de diferentes materiais presentes em objetos de uso cotidiano, discutindo sua origem, os modos como são descartados e como podem ser usados de forma mais consciente.","et":"EF","anos":[1]},{"codigo":"EF01CI02","texto":"Localizar, nomear e representar graficamente (por meio de desenhos) partes do corpo humano e explicar suas funções.","et":"EF","anos":[1]},{"codigo":"EF01CI03","texto":"Discutir as razões pelas quais os hábitos de higiene do corpo (lavar as mãos antes de comer, escovar os dentes, limpar os olhos, o nariz e as orelhas etc.) são necessários para a manutenção da saúde.","et":"EF","anos":[1]},{"codigo":"EF01CI04","texto":"Comparar características físicas entre os colegas, reconhecendo a diversidade e a importância da valorização, do acolhimento e do respeito às diferenças.","et":"EF","anos":[1]},{"codigo":"EF01CI05","texto":"Identificar e nomear diferentes escalas de tempo: os períodos diários (manhã, tarde, noite) e a sucessão de dias, semanas, meses e anos.","et":"EF","anos":[1]},{"codigo":"EF01CI06","texto":"Selecionar exemplos de como a sucessão de dias e noites orienta o ritmo de atividades diárias de seres humanos e de outros seres vivos.","et":"EF","anos":[1]},{"codigo":"EF02CI01","texto":"Identificar de que materiais (metais, madeira, vidro etc.) são feitos os objetos que fazem parte da vida cotidiana, como esses objetos são utilizados e com quais materiais eram produzidos no passado.","et":"EF","anos":[2]},{"codigo":"EF02CI02","texto":"Propor o uso de diferentes materiais para a construção de objetos de uso cotidiano, tendo em vista algumas propriedades desses materiais (flexibilidade, dureza, transparência etc.).","et":"EF","anos":[2]},{"codigo":"EF02CI03","texto":"Discutir os cuidados necessários à prevenção de acidentes domésticos (objetos cortantes e inflamáveis, eletricidade, produtos de limpeza, medicamentos etc.).","et":"EF","anos":[2]},{"codigo":"EF02CI04","texto":"Descrever características de plantas e animais (tamanho, forma, cor, fase da vida, local onde se desenvolvem etc.) que fazem parte de seu cotidiano e relacioná-las ao ambiente em que eles vivem.","et":"EF","anos":[2]},{"codigo":"EF02CI05","texto":"Investigar a importância da água e da luz para a manutenção da vida de plantas em geral.","et":"EF","anos":[2]},{"codigo":"EF02CI06","texto":"Identificar as principais partes de uma planta (raiz, caule, folhas, flores e frutos) e a função desempenhada por cada uma delas, e analisar as relações entre as plantas, o ambiente e os demais seres vivos.","et":"EF","anos":[2]},{"codigo":"EF02CI07","texto":"Descrever as posições do Sol em diversos horários do dia e associá-las ao tamanho da sombra projetada.","et":"EF","anos":[2]},{"codigo":"EF02CI08","texto":"Comparar o efeito da radiação solar (aquecimento e reflexão) em diferentes tipos de superfície (água, areia, solo, superfícies escura, clara e metálica etc.).","et":"EF","anos":[2]},{"codigo":"EF03CI01","texto":"Produzir diferentes sons a partir da vibração de variados objetos e identificar variáveis que influem nesse fenômeno.","et":"EF","anos":[3]},{"codigo":"EF03CI02","texto":"Experimentar e relatar o que ocorre com a passagem da luz através de objetos transparentes (copos, janelas de vidro, lentes, prismas, água etc.), no contato com superfícies polidas (espelhos) e na intersecção com objetos opacos (paredes, pratos, pessoas e outros objetos de uso cotidiano).","et":"EF","anos":[3]},{"codigo":"EF03CI03","texto":"Discutir hábitos necessários para a manutenção da saúde auditiva e visual considerando as condições do ambiente em termos de som e luz.","et":"EF","anos":[3]},{"codigo":"EF03CI04","texto":"Identificar características sobre o modo de vida (o que comem, como se reproduzem, como se deslocam etc.) dos animais mais comuns no ambiente próximo.","et":"EF","anos":[3]},{"codigo":"EF03CI05","texto":"Descrever e comunicar as alterações que ocorrem desde o nascimento em animais de diferentes meios terrestres ou aquáticos, inclusive o homem.","et":"EF","anos":[3]},{"codigo":"EF03CI06","texto":"Comparar alguns animais e organizar grupos com base em características externas comuns (presença de penas, pelos, escamas, bico, garras, antenas, patas etc.).","et":"EF","anos":[3]},{"codigo":"EF03CI07","texto":"Identificar características da Terra (como seu formato esférico, a presença de água, solo etc.), com base na observação, manipulação e comparação de diferentes formas de representação do planeta (mapas, globos, fotografias etc.).","et":"EF","anos":[3]},{"codigo":"EF03CI08","texto":"Observar, identificar e registrar os períodos diários (dia e/ou noite) em que o Sol, demais estrelas, Lua e planetas estão visíveis no céu.","et":"EF","anos":[3]},{"codigo":"EF03CI09","texto":"Comparar diferentes amostras de solo do entorno da escola com base em características como cor, textura, cheiro, tamanho das partículas, permeabilidade etc.","et":"EF","anos":[3]},{"codigo":"EF03CI10","texto":"Identificar os diferentes usos do solo (plantação e extração de materiais, dentre outras possibilidades), reconhecendo a importância do solo para a agricultura e para a vida.","et":"EF","anos":[3]},{"codigo":"EF04CI01","texto":"Identificar misturas na vida diária, com base em suas propriedades físicas observáveis, reconhecendo sua composição.","et":"EF","anos":[4]},{"codigo":"EF04CI02","texto":"Testar e relatar transformações nos materiais do dia a dia quando expostos a diferentes condições (aquecimento, resfriamento, luz e umidade).","et":"EF","anos":[4]},{"codigo":"EF04CI03","texto":"Concluir que algumas mudanças causadas por aquecimento ou resfriamento são reversíveis (como as mudanças de estado físico da água) e outras não (como o cozimento do ovo, a queima do papel etc.).","et":"EF","anos":[4]},{"codigo":"EF04CI04","texto":"Analisar e construir cadeias alimentares simples, reconhecendo a posição ocupada pelos seres vivos nessas cadeias e o papel do Sol como fonte primária de energia na produção de alimentos.","et":"EF","anos":[4]},{"codigo":"EF04CI05","texto":"Descrever e destacar semelhanças e diferenças entre o ciclo da matéria e o fluxo de energia entre os componentes vivos e não vivos de um ecossistema.","et":"EF","anos":[4]},{"codigo":"EF04CI06","texto":"Relacionar a participação de fungos e bactérias no processo de decomposição, reconhecendo a importância ambiental desse processo.","et":"EF","anos":[4]},{"codigo":"EF04CI07","texto":"Verificar a participação de microrganismos na produção de alimentos, combustíveis, medicamentos, entre outros.","et":"EF","anos":[4]},{"codigo":"EF04CI08","texto":"Propor, a partir do conhecimento das formas de transmissão de alguns microrganismos (vírus, bactérias e protozoários), atitudes e medidas adequadas para prevenção de doenças a eles associadas.","et":"EF","anos":[4]},{"codigo":"EF04CI09","texto":"Identificar os pontos cardeais, com base no registro de diferentes posições relativas do Sol e da sombra de uma vara (gnômon).","et":"EF","anos":[4]},{"codigo":"EF04CI10","texto":"Comparar as indicações dos pontos cardeais resultantes da observação das sombras de uma vara (gnômon) com aquelas obtidas por meio de uma bússola.","et":"EF","anos":[4]},{"codigo":"EF04CI11","texto":"Associar os movimentos cíclicos da Lua e da Terra a períodos de tempo regulares e ao uso desse conhecimento para a construção de calendários em diferentes culturas.","et":"EF","anos":[4]},{"codigo":"EF05CI01","texto":"Explorar fenômenos da vida cotidiana que evidenciem propriedades físicas dos materiais – como densidade, condutibilidade térmica e elétrica, respostas a forças magnéticas, solubilidade, respostas a forças mecânicas (dureza, elasticidade etc.), entre outras.","et":"EF","anos":[5]},{"codigo":"EF05CI02","texto":"Aplicar os conhecimentos sobre as mudanças de estado físico da água para explicar o ciclo hidrológico e analisar suas implicações na agricultura, no clima, na geração de energia elétrica, no provimento de água potável e no equilíbrio dos ecossistemas regionais (ou locais).","et":"EF","anos":[5]},{"codigo":"EF05CI03","texto":"Selecionar argumentos que justifiquem a importância da cobertura vegetal para a manutenção do ciclo da água, a conservação dos solos, dos cursos de água e da qualidade do ar atmosférico.","et":"EF","anos":[5]},{"codigo":"EF05CI04","texto":"Identificar os principais usos da água e de outros materiais nas atividades cotidianas para discutir e propor formas sustentáveis de utilização desses recursos.","et":"EF","anos":[5]},{"codigo":"EF05CI05","texto":"Construir propostas coletivas para um consumo mais consciente e criar soluções tecnológicas para o descarte adequado e a reutilização ou reciclagem de materiais consumidos na escola e/ou na vida cotidiana.","et":"EF","anos":[5]},{"codigo":"EF05CI06","texto":"Selecionar argumentos que justifiquem por que os sistemas digestório e respiratório são considerados corresponsáveis pelo processo de nutrição do organismo, com base na identificação das funções desses sistemas.","et":"EF","anos":[5]},{"codigo":"EF05CI07","texto":"Justificar a relação entre o funcionamento do sistema circulatório, a distribuição dos nutrientes pelo organismo e a eliminação dos resíduos produzidos.","et":"EF","anos":[5]},{"codigo":"EF05CI08","texto":"Organizar um cardápio equilibrado com base nas características dos grupos alimentares (nutrientes e calorias) e nas necessidades individuais (atividades realizadas, idade, sexo etc.) para a manutenção da saúde do organismo.","et":"EF","anos":[5]},{"codigo":"EF05CI09","texto":"Discutir a ocorrência de distúrbios nutricionais (como obesidade, subnutrição etc.) entre crianças e jovens a partir da análise de seus hábitos (tipos e quantidade de alimento ingerido, prática de atividade física etc.).","et":"EF","anos":[5]},{"codigo":"EF05CI10","texto":"Identificar algumas constelações no céu, com o apoio de recursos (como mapas celestes e aplicativos digitais, entre outros), e os períodos do ano em que elas são visíveis no início da noite.","et":"EF","anos":[5]},{"codigo":"EF05CI11","texto":"Associar o movimento diário do Sol e das demais estrelas no céu ao movimento de rotação da Terra.","et":"EF","anos":[5]},{"codigo":"EF05CI12","texto":"Concluir sobre a periodicidade das fases da Lua, com base na observação e no registro das formas aparentes da Lua no céu ao longo de, pelo menos, dois meses.","et":"EF","anos":[5]},{"codigo":"EF05CI13","texto":"Projetar e construir dispositivos para observação à distância (luneta, periscópio etc.), para observação ampliada de objetos (lupas, microscópios) ou para registro de imagens (máquinas fotográficas) e discutir usos sociais desses dispositivos.","et":"EF","anos":[5]},{"codigo":"EF06CI01","texto":"Classificar como homogênea ou heterogênea a mistura de dois ou mais materiais (água e sal, água e óleo, água e areia etc.).","et":"EF","anos":[6]},{"codigo":"EF06CI02","texto":"Identificar evidências de transformações químicas a partir do resultado de misturas de materiais que originam produtos diferentes dos que foram misturados (mistura de ingredientes para fazer um bolo, mistura de vinagre com bicarbonato de sódio etc.).","et":"EF","anos":[6]},{"codigo":"EF06CI03","texto":"Selecionar métodos mais adequados para a separação de diferentes sistemas heterogêneos a partir da identificação de processos de separação de materiais (como a produção de sal de cozinha, a destilação de petróleo, entre outros).","et":"EF","anos":[6]},{"codigo":"EF06CI04","texto":"Associar a produção de medicamentos e outros materiais sintéticos ao desenvolvimento científico e tecnológico, reconhecendo benefícios e avaliando impactos socioambientais.","et":"EF","anos":[6]},{"codigo":"EF06CI05","texto":"Explicar a organização básica das células e seu papel como unidade estrutural e funcional dos seres vivos.","et":"EF","anos":[6]},{"codigo":"EF06CI06","texto":"Concluir, com base na análise de ilustrações e/ou modelos (físicos ou digitais), que os organismos são um complexo arranjo de sistemas com diferentes níveis de organização.","et":"EF","anos":[6]},{"codigo":"EF06CI07","texto":"Justificar o papel do sistema nervoso na coordenação das ações motoras e sensoriais do corpo, com base na análise de suas estruturas básicas e respectivas funções.","et":"EF","anos":[6]},{"codigo":"EF06CI08","texto":"Explicar a importância da visão (captação e interpretação das imagens) na interação do organismo com o meio e, com base no funcionamento do olho humano, selecionar lentes adequadas para a correção de diferentes defeitos da visão.","et":"EF","anos":[6]},{"codigo":"EF06CI09","texto":"Deduzir que a estrutura, a sustentação e a movimentação dos animais resultam da interação entre os sistemas muscular, ósseo e nervoso.","et":"EF","anos":[6]},{"codigo":"EF06CI10","texto":"Explicar como o funcionamento do sistema nervoso pode ser afetado por substâncias psicoativas.","et":"EF","anos":[6]},{"codigo":"EF06CI11","texto":"Identificar as diferentes camadas que estruturam o planeta Terra (da estrutura interna à atmosfera) e suas principais características.","et":"EF","anos":[6]},{"codigo":"EF06CI12","texto":"Identificar diferentes tipos de rocha, relacionando a formação de fósseis a rochas sedimentares em diferentes períodos geológicos.","et":"EF","anos":[6]},{"codigo":"EF06CI13","texto":"Selecionar argumentos e evidências que demonstrem a esfericidade da Terra.","et":"EF","anos":[6]},{"codigo":"EF06CI14","texto":"Inferir que as mudanças na sombra de uma vara (gnômon) ao longo do dia em diferentes períodos do ano são uma evidência dos movimentos relativos entre a Terra e o Sol, que podem ser explicados por meio dos movimentos de rotação e translação da Terra e da inclinação de seu eixo de rotação em relação ao plano de sua órbita em torno do Sol.","et":"EF","anos":[6]},{"codigo":"EF07CI01","texto":"Discutir a aplicação, ao longo da história, das máquinas simples e propor soluções e invenções para a realização de tarefas mecânicas cotidianas.","et":"EF","anos":[7]},{"codigo":"EF07CI02","texto":"Diferenciar temperatura, calor e sensação térmica nas diferentes situações de equilíbrio termodinâmico cotidianas.","et":"EF","anos":[7]},{"codigo":"EF07CI03","texto":"Utilizar o conhecimento das formas de propagação do calor para justificar a utilização de determinados materiais (condutores e isolantes) na vida cotidiana, explicar o princípio de funcionamento de alguns equipamentos (garrafa térmica, coletor solar etc.) e/ou construir soluções tecnológicas a partir desse conhecimento.","et":"EF","anos":[7]},{"codigo":"EF07CI04","texto":"Avaliar o papel do equilíbrio termodinâmico para a manutenção da vida na Terra, para o funcionamento de máquinas térmicas e em outras situações cotidianas.","et":"EF","anos":[7]},{"codigo":"EF07CI05","texto":"Discutir o uso de diferentes tipos de combustível e máquinas térmicas ao longo do tempo, para avaliar avanços, questões econômicas e problemas socioambientais causados pela produção e uso desses materiais e máquinas.","et":"EF","anos":[7]},{"codigo":"EF07CI06","texto":"Discutir e avaliar mudanças econômicas, culturais e sociais, tanto na vida cotidiana quanto no mundo do trabalho, decorrentes do desenvolvimento de novos materiais e tecnologias (como automação e informatização).","et":"EF","anos":[7]},{"codigo":"EF07CI07","texto":"Caracterizar os principais ecossistemas brasileiros quanto à paisagem, à quantidade de água, ao tipo de solo, à disponibilidade de luz solar, à temperatura etc., correlacionando essas características à flora e fauna específicas.","et":"EF","anos":[7]},{"codigo":"EF07CI08","texto":"Avaliar como os impactos provocados por catástrofes naturais ou mudanças nos componentes físicos, biológicos ou sociais de um ecossistema afetam suas populações, podendo ameaçar ou provocar a extinção de espécies, alteração de hábitos, migração etc.","et":"EF","anos":[7]},{"codigo":"EF07CI09","texto":"Interpretar as condições de saúde da comunidade, cidade ou estado, com base na análise e comparação de indicadores de saúde (como taxa de mortalidade infantil, cobertura de saneamento básico e incidência de doenças de veiculação hídrica, atmosférica entre outras) e dos resultados de políticas públicas destinadas à saúde.","et":"EF","anos":[7]},{"codigo":"EF07CI10","texto":"Argumentar sobre a importância da vacinação para a saúde pública, com base em informações sobre a maneira como a vacina atua no organismo e o papel histórico da vacinação para a manutenção da saúde individual e coletiva e para a erradicação de doenças.","et":"EF","anos":[7]},{"codigo":"EF07CI11","texto":"Analisar historicamente o uso da tecnologia, incluindo a digital, nas diferentes dimensões da vida humana, considerando indicadores ambientais e de qualidade de vida.","et":"EF","anos":[7]},{"codigo":"EF07CI12","texto":"Demonstrar que o ar é uma mistura de gases, identificando sua composição, e discutir fenômenos naturais ou antrópicos que podem alterar essa composição.","et":"EF","anos":[7]},{"codigo":"EF07CI13","texto":"Descrever o mecanismo natural do efeito estufa, seu papel fundamental para o desenvolvimento da vida na Terra, discutir as ações humanas responsáveis pelo seu aumento artificial (queima dos combustíveis fósseis, desmatamento, queimadas etc.) e selecionar e implementar propostas para a reversão ou controle desse quadro.","et":"EF","anos":[7]},{"codigo":"EF07CI14","texto":"Justificar a importância da camada de ozônio para a vida na Terra, identificando os fatores que aumentam ou diminuem sua presença na atmosfera, e discutir propostas individuais e coletivas para sua preservação.","et":"EF","anos":[7]},{"codigo":"EF07CI15","texto":"Interpretar fenômenos naturais (como vulcões, terremotos e tsunamis) e justificar a rara ocorrência desses fenômenos no Brasil, com base no modelo das placas tectônicas.","et":"EF","anos":[7]},{"codigo":"EF07CI16","texto":"Justificar o formato das costas brasileira e africana com base na teoria da deriva dos continentes.","et":"EF","anos":[7]},{"codigo":"EF08CI01","texto":"Identificar e classificar diferentes fontes (renováveis e não renováveis) e tipos de energia utilizados em residências, comunidades ou cidades.","et":"EF","anos":[8]},{"codigo":"EF08CI02","texto":"Construir circuitos elétricos com pilha/bateria, fios e lâmpada ou outros dispositivos e compará-los a circuitos elétricos residenciais.","et":"EF","anos":[8]},{"codigo":"EF08CI03","texto":"Classificar equipamentos elétricos residenciais (chuveiro, ferro, lâmpadas, TV, rádio, geladeira etc.) de acordo com o tipo de transformação de energia (da energia elétrica para a térmica, luminosa, sonora e mecânica, por exemplo).","et":"EF","anos":[8]},{"codigo":"EF08CI04","texto":"Calcular o consumo de eletrodomésticos a partir dos dados de potência (descritos no próprio equipamento) e tempo médio de uso para avaliar o impacto de cada equipamento no consumo doméstico mensal.","et":"EF","anos":[8]},{"codigo":"EF08CI05","texto":"Propor ações coletivas para otimizar o uso de energia elétrica em sua escola e/ou comunidade, com base na seleção de equipamentos segundo critérios de sustentabilidade (consumo de energia e eficiência energética) e hábitos de consumo responsável.","et":"EF","anos":[8]},{"codigo":"EF08CI06","texto":"Discutir e avaliar usinas de geração de energia elétrica (termelétricas, hidrelétricas, eólicas etc.), suas semelhanças e diferenças, seus impactos socioambientais, e como essa energia chega e é usada em sua cidade, comunidade, casa ou escola.","et":"EF","anos":[8]},{"codigo":"EF08CI07","texto":"Comparar diferentes processos reprodutivos em plantas e animais em relação aos mecanismos adaptativos e evolutivos.","et":"EF","anos":[8]},{"codigo":"EF08CI08","texto":"Analisar e explicar as transformações que ocorrem na puberdade considerando a atuação dos hormônios sexuais e do sistema nervoso.","et":"EF","anos":[8]},{"codigo":"EF08CI09","texto":"Comparar o modo de ação e a eficácia dos diversos métodos contraceptivos e justificar a necessidade de compartilhar a responsabilidade na escolha e na utilização do método mais adequado à prevenção da gravidez precoce e indesejada e de Doenças Sexualmente Transmissíveis (DST).","et":"EF","anos":[8]},{"codigo":"EF08CI10","texto":"Identificar os principais sintomas, modos de transmissão e tratamento de algumas DST (com ênfase na AIDS), e discutir estratégias e métodos de prevenção.","et":"EF","anos":[8]},{"codigo":"EF08CI11","texto":"Selecionar argumentos que evidenciem as múltiplas dimensões da sexualidade humana (biológica, sociocultural, afetiva e ética).","et":"EF","anos":[8]},{"codigo":"EF08CI12","texto":"Justificar, por meio da construção de modelos e da observação da Lua no céu, a ocorrência das fases da Lua e dos eclipses, com base nas posições relativas entre Sol, Terra e Lua.","et":"EF","anos":[8]},{"codigo":"EF08CI13","texto":"Representar os movimentos de rotação e translação da Terra e analisar o papel da inclinação do eixo de rotação da Terra em relação à sua órbita na ocorrência das estações do ano, com a utilização de modelos tridimensionais.","et":"EF","anos":[8]},{"codigo":"EF08CI14","texto":"Relacionar climas regionais aos padrões de circulação atmosférica e oceânica e ao aquecimento desigual causado pela forma e pelos movimentos da Terra.","et":"EF","anos":[8]},{"codigo":"EF08CI15","texto":"Identificar as principais variáveis envolvidas na previsão do tempo e simular situações nas quais elas possam ser medidas.","et":"EF","anos":[8]},{"codigo":"EF08CI16","texto":"Discutir iniciativas que contribuam para restabelecer o equilíbrio ambiental a partir da identificação de alterações climáticas regionais e globais provocadas pela intervenção humana.","et":"EF","anos":[8]},{"codigo":"EF09CI01","texto":"Investigar as mudanças de estado físico da matéria e explicar essas transformações com base no modelo de constituição submicroscópica.","et":"EF","anos":[9]},{"codigo":"EF09CI02","texto":"Comparar quantidades de reagentes e produtos envolvidos em transformações químicas, estabelecendo a proporção entre as suas massas.","et":"EF","anos":[9]},{"codigo":"EF09CI03","texto":"Identificar modelos que descrevem a estrutura da matéria (constituição do átomo e composição de moléculas simples) e reconhecer sua evolução histórica.","et":"EF","anos":[9]},{"codigo":"EF09CI04","texto":"Planejar e executar experimentos que evidenciem que todas as cores de luz podem ser formadas pela composição das três cores primárias da luz e que a cor de um objeto está relacionada também à cor da luz que o ilumina.","et":"EF","anos":[9]},{"codigo":"EF09CI05","texto":"Investigar os principais mecanismos envolvidos na transmissão e recepção de imagem e som que revolucionaram os sistemas de comunicação humana.","et":"EF","anos":[9]},{"codigo":"EF09CI06","texto":"Classificar as radiações eletromagnéticas por suas frequências, fontes e aplicações, discutindo e avaliando as implicações de seu uso em controle remoto, telefone celular, raio X, forno de micro-ondas, fotocélulas etc.","et":"EF","anos":[9]},{"codigo":"EF09CI07","texto":"Discutir o papel do avanço tecnológico na aplicação das radiações na medicina diagnóstica (raio X, ultrassom, ressonância nuclear magnética) e no tratamento de doenças (radioterapia, cirurgia ótica a laser, infravermelho, ultravioleta etc.).","et":"EF","anos":[9]},{"codigo":"EF09CI08","texto":"Associar os gametas à transmissão das características hereditárias, estabelecendo relações entre ancestrais e descendentes.","et":"EF","anos":[9]},{"codigo":"EF09CI09","texto":"Discutir as ideias de Mendel sobre hereditariedade (fatores hereditários, segregação, gametas, fecundação), considerando-as para resolver problemas envolvendo a transmissão de características hereditárias em diferentes organismos.","et":"EF","anos":[9]},{"codigo":"EF09CI10","texto":"Comparar as ideias evolucionistas de Lamarck e Darwin apresentadas em textos científicos e históricos, identificando semelhanças e diferenças entre essas ideias e sua importância para explicar a diversidade biológica.","et":"EF","anos":[9]},{"codigo":"EF09CI11","texto":"Discutir a evolução e a diversidade das espécies com base na atuação da seleção natural sobre as variantes de uma mesma espécie, resultantes de processo reprodutivo.","et":"EF","anos":[9]},{"codigo":"EF09CI12","texto":"Justificar a importância das unidades de conservação para a preservação da biodiversidade e do patrimônio nacional, considerando os diferentes tipos de unidades (parques, reservas e florestas nacionais), as populações humanas e as atividades a eles relacionados.","et":"EF","anos":[9]},{"codigo":"EF09CI13","texto":"Propor iniciativas individuais e coletivas para a solução de problemas ambientais da cidade ou da comunidade, com base na análise de ações de consumo consciente e de sustentabilidade bem-sucedidas.","et":"EF","anos":[9]},{"codigo":"EF09CI14","texto":"Descrever a composição e a estrutura do Sistema Solar (Sol, planetas rochosos, planetas gigantes gasosos e corpos menores), assim como a localização do Sistema Solar na nossa Galáxia (a Via Láctea) e dela no Universo (apenas uma galáxia dentre bilhões).","et":"EF","anos":[9]},{"codigo":"EF09CI15","texto":"Relacionar diferentes leituras do céu e explicações sobre a origem da Terra, do Sol ou do Sistema Solar às necessidades de distintas culturas (agricultura, caça, mito, orientação espacial e temporal etc.).","et":"EF","anos":[9]},{"codigo":"EF09CI16","texto":"Selecionar argumentos sobre a viabilidade da sobrevivência humana fora da Terra, com base nas condições necessárias à vida, nas características dos planetas e nas distâncias e nos tempos envolvidos em viagens interplanetárias e interestelares.","et":"EF","anos":[9]},{"codigo":"EF09CI17","texto":"Analisar o ciclo evolutivo do Sol (nascimento, vida e morte) baseado no conhecimento das etapas de evolução de estrelas de diferentes dimensões e os efeitos desse processo no nosso planeta.","et":"EF","anos":[9]}],"Biologia":[{"codigo":"EM13CNT101","texto":"Analisar e representar, com ou sem o uso de dispositivos e de aplicativos digitais específicos, as transformações e conservações em sistemas que envolvam quantidade de matéria, de energia e de movimento para realizar previsões sobre seus comportamentos em situações cotidianas e em processos produtivos que priorizem o desenvolvimento sustentável, o uso consciente dos recursos naturais e a preservação da vida em todas as suas formas.","et":"EM"},{"codigo":"EM13CNT102","texto":"Realizar previsões, avaliar intervenções e/ou construir protótipos de sistemas térmicos que visem à sustentabilidade, considerando sua composição e os efeitos das variáveis termodinâmicas sobre seu funcionamento, considerando também o uso de tecnologias digitais que auxiliem no cálculo de estimativas e no apoio à construção dos protótipos.","et":"EM"},{"codigo":"EM13CNT103","texto":"Utilizar o conhecimento sobre as radiações e suas origens para avaliar as potencialidades e os riscos de sua aplicação em equipamentos de uso cotidiano, na saúde, no ambiente, na indústria, na agricultura e na geração de energia elétrica.","et":"EM"},{"codigo":"EM13CNT104","texto":"Avaliar os benefícios e os riscos à saúde e ao ambiente, considerando a composição, a toxicidade e a reatividade de diferentes materiais e produtos, como também o nível de exposição a eles, posicionando-se criticamente e propondo soluções individuais e/ou coletivas para seus usos e descartes responsáveis.","et":"EM"},{"codigo":"EM13CNT105","texto":"Analisar os ciclos biogeoquímicos e interpretar os efeitos de fenômenos naturais e da interferência humana sobre esses ciclos, para promover ações individuais e/ ou coletivas que minimizem consequências nocivas à vida.","et":"EM"},{"codigo":"EM13CNT106","texto":"Avaliar, com ou sem o uso de dispositivos e aplicativos digitais, tecnologias e possíveis soluções para as demandas que envolvem a geração, o transporte, a distribuição e o consumo de energia elétrica, considerando a disponibilidade de recursos, a eficiência energética, a relação custo/benefício, as características geográficas e ambientais, a produção de resíduos e os impactos socioambientais e culturais.","et":"EM"},{"codigo":"EM13CNT107","texto":"Realizar previsões qualitativas e quantitativas sobre o funcionamento de geradores, motores elétricos e seus componentes, bobinas, transformadores, pilhas, baterias e dispositivos eletrônicos, com base na análise dos processos de transformação e condução de energia envolvidos - com ou sem o uso de dispositivos e aplicativos digitais -, para propor ações que visem a sustentabilidade.","et":"EM"},{"codigo":"EM13CNT201","texto":"Analisar e discutir modelos, teorias e leis propostos em diferentes épocas e culturas para comparar distintas explicações sobre o surgimento e a evolução da Vida, da Terra e do Universo com as teorias científicas aceitas atualmente.","et":"EM"},{"codigo":"EM13CNT202","texto":"Analisar as diversas formas de manifestação da vida em seus diferentes níveis de organização, bem como as condições ambientais favoráveis e os fatores limitantes a elas, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT203","texto":"Avaliar e prever efeitos de intervenções nos ecossistemas, e seus impactos nos seres vivos e no corpo humano, com base nos mecanismos de manutenção da vida, nos ciclos da matéria e nas transformações e transferências de energia, utilizando representações e simulações sobre tais fatores, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT204","texto":"Elaborar explicações, previsões e cálculos a respeito dos movimentos de objetos na Terra, no Sistema Solar e no Universo com base na análise das interações gravitacionais, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT205","texto":"Interpretar resultados e realizar previsões sobre atividades experimentais, fenômenos naturais e processos tecnológicos, com base nas noções de probabilidade e incerteza, reconhecendo os limites explicativos das ciências.","et":"EM"},{"codigo":"EM13CNT206","texto":"Discutir a importância da preservação e conservação da biodiversidade, considerando parâmetros qualitativos e quantitativos, e avaliar os efeitos da ação humana e das políticas ambientais para a garantia da sustentabilidade do planeta.","et":"EM"},{"codigo":"EM13CNT207","texto":"Identificar, analisar e discutir vulnerabilidades vinculadas às vivências e aos desafios contemporâneos aos quais as juventudes estão expostas, considerando os aspectos físico, psicoemocional e social, a fim de desenvolver e divulgar ações de prevenção e de promoção da saúde e do bem-estar.","et":"EM"},{"codigo":"EM13CNT208","texto":"Aplicar os princípios da evolução biológica para analisar a história humana, considerando sua origem, diversificação, dispersão pelo planeta e diferentes formas de interação com a natureza, valorizando e respeitando a diversidade étnica e cultural humana.","et":"EM"},{"codigo":"EM13CNT209","texto":"Analisar a evolução estelar associando-a aos modelos de origem e distribuição dos elementos químicos no Universo, compreendendo suas relações com as condições necessárias ao surgimento de sistemas solares e planetários, suas estruturas e composições e as possibilidades de existência de vida, utilizando representações e simulações, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT301","texto":"Construir questões, elaborar hipóteses, previsões e estimativas, empregar instrumentos de medição e representar e interpretar modelos explicativos, dados e/ou resultados experimentais para construir, avaliar e justificar conclusões no enfrentamento de situações-problema sob uma perspectiva científica.","et":"EM"},{"codigo":"EM13CNT302","texto":"Comunicar, para públicos variados, em diversos contextos, resultados de análises, pesquisas e/ou experimentos, elaborando e/ou interpretando textos, gráficos, tabelas, símbolos, códigos, sistemas de classificação e equações, por meio de diferentes linguagens, mídias, tecnologias digitais de informação e comunicação (TDIC), de modo a participar e/ou promover debates em torno de temas científicos e/ou tecnológicos de relevância sociocultural e ambiental.","et":"EM"},{"codigo":"EM13CNT303","texto":"Interpretar textos de divulgação científica que tratem de temáticas das Ciências da Natureza, disponíveis em diferentes mídias, considerando a apresentação dos dados, tanto na forma de textos como em equações, gráficos e/ou tabelas, a consistência dos argumentos e a coerência das conclusões, visando construir estratégias de seleção de fontes confiáveis de informações.","et":"EM"},{"codigo":"EM13CNT304","texto":"Analisar e debater situações controversas sobre a aplicação de conhecimentos da área de Ciências da Natureza (tais como tecnologias do DNA, tratamentos com células-tronco, neurotecnologias, produção de tecnologias de defesa, estratégias de controle de pragas, entre outros), com base em argumentos consistentes, legais, éticos e responsáveis, distinguindo diferentes pontos de vista.","et":"EM"},{"codigo":"EM13CNT305","texto":"Investigar e discutir o uso indevido de conhecimentos das Ciências da Natureza na justificativa de processos de discriminação, segregação e privação de direitos individuais e coletivos, em diferentes contextos sociais e históricos, para promover a equidade e o respeito à diversidade.","et":"EM"},{"codigo":"EM13CNT306","texto":"Avaliar os riscos envolvidos em atividades cotidianas, aplicando conhecimentos das Ciências da Natureza, para justificar o uso de equipamentos e recursos, bem como comportamentos de segurança, visando à integridade física, individual e coletiva, e socioambiental, podendo fazer uso de dispositivos e aplicativos digitais que viabilizem a estruturação de simulações de tais riscos.","et":"EM"},{"codigo":"EM13CNT307","texto":"Analisar as propriedades dos materiais para avaliar a adequação de seu uso em diferentes aplicações (industriais, cotidianas, arquitetônicas ou tecnológicas) e/ ou propor soluções seguras e sustentáveis considerando seu contexto local e cotidiano.","et":"EM"},{"codigo":"EM13CNT308","texto":"Investigar e analisar o funcionamento de equipamentos elétricos e/ou eletrônicos e sistemas de automação para compreender as tecnologias contemporâneas e avaliar seus impactos sociais, culturais e ambientais.","et":"EM"},{"codigo":"EM13CNT309","texto":"Analisar questões socioambientais, políticas e econômicas relativas à dependência do mundo atual em relação aos recursos não renováveis e discutir a necessidade de introdução de alternativas e novas tecnologias energéticas e de materiais, comparando diferentes tipos de motores e processos de produção de novos materiais.","et":"EM"},{"codigo":"EM13CNT310","texto":"Investigar e analisar os efeitos de programas de infraestrutura e demais serviços básicos (saneamento, energia elétrica, transporte, telecomunicações, cobertura vacinal, atendimento primário à saúde e produção de alimentos, entre outros) e identificar necessidades locais e/ou regionais em relação a esses serviços, a fim de avaliar e/ou promover ações que contribuam para a melhoria na qualidade de vida e nas condições de saúde da população.","et":"EM"}],"Física":[{"codigo":"EM13CNT101","texto":"Analisar e representar, com ou sem o uso de dispositivos e de aplicativos digitais específicos, as transformações e conservações em sistemas que envolvam quantidade de matéria, de energia e de movimento para realizar previsões sobre seus comportamentos em situações cotidianas e em processos produtivos que priorizem o desenvolvimento sustentável, o uso consciente dos recursos naturais e a preservação da vida em todas as suas formas.","et":"EM"},{"codigo":"EM13CNT102","texto":"Realizar previsões, avaliar intervenções e/ou construir protótipos de sistemas térmicos que visem à sustentabilidade, considerando sua composição e os efeitos das variáveis termodinâmicas sobre seu funcionamento, considerando também o uso de tecnologias digitais que auxiliem no cálculo de estimativas e no apoio à construção dos protótipos.","et":"EM"},{"codigo":"EM13CNT103","texto":"Utilizar o conhecimento sobre as radiações e suas origens para avaliar as potencialidades e os riscos de sua aplicação em equipamentos de uso cotidiano, na saúde, no ambiente, na indústria, na agricultura e na geração de energia elétrica.","et":"EM"},{"codigo":"EM13CNT104","texto":"Avaliar os benefícios e os riscos à saúde e ao ambiente, considerando a composição, a toxicidade e a reatividade de diferentes materiais e produtos, como também o nível de exposição a eles, posicionando-se criticamente e propondo soluções individuais e/ou coletivas para seus usos e descartes responsáveis.","et":"EM"},{"codigo":"EM13CNT105","texto":"Analisar os ciclos biogeoquímicos e interpretar os efeitos de fenômenos naturais e da interferência humana sobre esses ciclos, para promover ações individuais e/ ou coletivas que minimizem consequências nocivas à vida.","et":"EM"},{"codigo":"EM13CNT106","texto":"Avaliar, com ou sem o uso de dispositivos e aplicativos digitais, tecnologias e possíveis soluções para as demandas que envolvem a geração, o transporte, a distribuição e o consumo de energia elétrica, considerando a disponibilidade de recursos, a eficiência energética, a relação custo/benefício, as características geográficas e ambientais, a produção de resíduos e os impactos socioambientais e culturais.","et":"EM"},{"codigo":"EM13CNT107","texto":"Realizar previsões qualitativas e quantitativas sobre o funcionamento de geradores, motores elétricos e seus componentes, bobinas, transformadores, pilhas, baterias e dispositivos eletrônicos, com base na análise dos processos de transformação e condução de energia envolvidos - com ou sem o uso de dispositivos e aplicativos digitais -, para propor ações que visem a sustentabilidade.","et":"EM"},{"codigo":"EM13CNT201","texto":"Analisar e discutir modelos, teorias e leis propostos em diferentes épocas e culturas para comparar distintas explicações sobre o surgimento e a evolução da Vida, da Terra e do Universo com as teorias científicas aceitas atualmente.","et":"EM"},{"codigo":"EM13CNT202","texto":"Analisar as diversas formas de manifestação da vida em seus diferentes níveis de organização, bem como as condições ambientais favoráveis e os fatores limitantes a elas, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT203","texto":"Avaliar e prever efeitos de intervenções nos ecossistemas, e seus impactos nos seres vivos e no corpo humano, com base nos mecanismos de manutenção da vida, nos ciclos da matéria e nas transformações e transferências de energia, utilizando representações e simulações sobre tais fatores, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT204","texto":"Elaborar explicações, previsões e cálculos a respeito dos movimentos de objetos na Terra, no Sistema Solar e no Universo com base na análise das interações gravitacionais, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT205","texto":"Interpretar resultados e realizar previsões sobre atividades experimentais, fenômenos naturais e processos tecnológicos, com base nas noções de probabilidade e incerteza, reconhecendo os limites explicativos das ciências.","et":"EM"},{"codigo":"EM13CNT206","texto":"Discutir a importância da preservação e conservação da biodiversidade, considerando parâmetros qualitativos e quantitativos, e avaliar os efeitos da ação humana e das políticas ambientais para a garantia da sustentabilidade do planeta.","et":"EM"},{"codigo":"EM13CNT207","texto":"Identificar, analisar e discutir vulnerabilidades vinculadas às vivências e aos desafios contemporâneos aos quais as juventudes estão expostas, considerando os aspectos físico, psicoemocional e social, a fim de desenvolver e divulgar ações de prevenção e de promoção da saúde e do bem-estar.","et":"EM"},{"codigo":"EM13CNT208","texto":"Aplicar os princípios da evolução biológica para analisar a história humana, considerando sua origem, diversificação, dispersão pelo planeta e diferentes formas de interação com a natureza, valorizando e respeitando a diversidade étnica e cultural humana.","et":"EM"},{"codigo":"EM13CNT209","texto":"Analisar a evolução estelar associando-a aos modelos de origem e distribuição dos elementos químicos no Universo, compreendendo suas relações com as condições necessárias ao surgimento de sistemas solares e planetários, suas estruturas e composições e as possibilidades de existência de vida, utilizando representações e simulações, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT301","texto":"Construir questões, elaborar hipóteses, previsões e estimativas, empregar instrumentos de medição e representar e interpretar modelos explicativos, dados e/ou resultados experimentais para construir, avaliar e justificar conclusões no enfrentamento de situações-problema sob uma perspectiva científica.","et":"EM"},{"codigo":"EM13CNT302","texto":"Comunicar, para públicos variados, em diversos contextos, resultados de análises, pesquisas e/ou experimentos, elaborando e/ou interpretando textos, gráficos, tabelas, símbolos, códigos, sistemas de classificação e equações, por meio de diferentes linguagens, mídias, tecnologias digitais de informação e comunicação (TDIC), de modo a participar e/ou promover debates em torno de temas científicos e/ou tecnológicos de relevância sociocultural e ambiental.","et":"EM"},{"codigo":"EM13CNT303","texto":"Interpretar textos de divulgação científica que tratem de temáticas das Ciências da Natureza, disponíveis em diferentes mídias, considerando a apresentação dos dados, tanto na forma de textos como em equações, gráficos e/ou tabelas, a consistência dos argumentos e a coerência das conclusões, visando construir estratégias de seleção de fontes confiáveis de informações.","et":"EM"},{"codigo":"EM13CNT304","texto":"Analisar e debater situações controversas sobre a aplicação de conhecimentos da área de Ciências da Natureza (tais como tecnologias do DNA, tratamentos com células-tronco, neurotecnologias, produção de tecnologias de defesa, estratégias de controle de pragas, entre outros), com base em argumentos consistentes, legais, éticos e responsáveis, distinguindo diferentes pontos de vista.","et":"EM"},{"codigo":"EM13CNT305","texto":"Investigar e discutir o uso indevido de conhecimentos das Ciências da Natureza na justificativa de processos de discriminação, segregação e privação de direitos individuais e coletivos, em diferentes contextos sociais e históricos, para promover a equidade e o respeito à diversidade.","et":"EM"},{"codigo":"EM13CNT306","texto":"Avaliar os riscos envolvidos em atividades cotidianas, aplicando conhecimentos das Ciências da Natureza, para justificar o uso de equipamentos e recursos, bem como comportamentos de segurança, visando à integridade física, individual e coletiva, e socioambiental, podendo fazer uso de dispositivos e aplicativos digitais que viabilizem a estruturação de simulações de tais riscos.","et":"EM"},{"codigo":"EM13CNT307","texto":"Analisar as propriedades dos materiais para avaliar a adequação de seu uso em diferentes aplicações (industriais, cotidianas, arquitetônicas ou tecnológicas) e/ ou propor soluções seguras e sustentáveis considerando seu contexto local e cotidiano.","et":"EM"},{"codigo":"EM13CNT308","texto":"Investigar e analisar o funcionamento de equipamentos elétricos e/ou eletrônicos e sistemas de automação para compreender as tecnologias contemporâneas e avaliar seus impactos sociais, culturais e ambientais.","et":"EM"},{"codigo":"EM13CNT309","texto":"Analisar questões socioambientais, políticas e econômicas relativas à dependência do mundo atual em relação aos recursos não renováveis e discutir a necessidade de introdução de alternativas e novas tecnologias energéticas e de materiais, comparando diferentes tipos de motores e processos de produção de novos materiais.","et":"EM"},{"codigo":"EM13CNT310","texto":"Investigar e analisar os efeitos de programas de infraestrutura e demais serviços básicos (saneamento, energia elétrica, transporte, telecomunicações, cobertura vacinal, atendimento primário à saúde e produção de alimentos, entre outros) e identificar necessidades locais e/ou regionais em relação a esses serviços, a fim de avaliar e/ou promover ações que contribuam para a melhoria na qualidade de vida e nas condições de saúde da população.","et":"EM"}],"Química":[{"codigo":"EM13CNT101","texto":"Analisar e representar, com ou sem o uso de dispositivos e de aplicativos digitais específicos, as transformações e conservações em sistemas que envolvam quantidade de matéria, de energia e de movimento para realizar previsões sobre seus comportamentos em situações cotidianas e em processos produtivos que priorizem o desenvolvimento sustentável, o uso consciente dos recursos naturais e a preservação da vida em todas as suas formas.","et":"EM"},{"codigo":"EM13CNT102","texto":"Realizar previsões, avaliar intervenções e/ou construir protótipos de sistemas térmicos que visem à sustentabilidade, considerando sua composição e os efeitos das variáveis termodinâmicas sobre seu funcionamento, considerando também o uso de tecnologias digitais que auxiliem no cálculo de estimativas e no apoio à construção dos protótipos.","et":"EM"},{"codigo":"EM13CNT103","texto":"Utilizar o conhecimento sobre as radiações e suas origens para avaliar as potencialidades e os riscos de sua aplicação em equipamentos de uso cotidiano, na saúde, no ambiente, na indústria, na agricultura e na geração de energia elétrica.","et":"EM"},{"codigo":"EM13CNT104","texto":"Avaliar os benefícios e os riscos à saúde e ao ambiente, considerando a composição, a toxicidade e a reatividade de diferentes materiais e produtos, como também o nível de exposição a eles, posicionando-se criticamente e propondo soluções individuais e/ou coletivas para seus usos e descartes responsáveis.","et":"EM"},{"codigo":"EM13CNT105","texto":"Analisar os ciclos biogeoquímicos e interpretar os efeitos de fenômenos naturais e da interferência humana sobre esses ciclos, para promover ações individuais e/ ou coletivas que minimizem consequências nocivas à vida.","et":"EM"},{"codigo":"EM13CNT106","texto":"Avaliar, com ou sem o uso de dispositivos e aplicativos digitais, tecnologias e possíveis soluções para as demandas que envolvem a geração, o transporte, a distribuição e o consumo de energia elétrica, considerando a disponibilidade de recursos, a eficiência energética, a relação custo/benefício, as características geográficas e ambientais, a produção de resíduos e os impactos socioambientais e culturais.","et":"EM"},{"codigo":"EM13CNT107","texto":"Realizar previsões qualitativas e quantitativas sobre o funcionamento de geradores, motores elétricos e seus componentes, bobinas, transformadores, pilhas, baterias e dispositivos eletrônicos, com base na análise dos processos de transformação e condução de energia envolvidos - com ou sem o uso de dispositivos e aplicativos digitais -, para propor ações que visem a sustentabilidade.","et":"EM"},{"codigo":"EM13CNT201","texto":"Analisar e discutir modelos, teorias e leis propostos em diferentes épocas e culturas para comparar distintas explicações sobre o surgimento e a evolução da Vida, da Terra e do Universo com as teorias científicas aceitas atualmente.","et":"EM"},{"codigo":"EM13CNT202","texto":"Analisar as diversas formas de manifestação da vida em seus diferentes níveis de organização, bem como as condições ambientais favoráveis e os fatores limitantes a elas, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT203","texto":"Avaliar e prever efeitos de intervenções nos ecossistemas, e seus impactos nos seres vivos e no corpo humano, com base nos mecanismos de manutenção da vida, nos ciclos da matéria e nas transformações e transferências de energia, utilizando representações e simulações sobre tais fatores, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT204","texto":"Elaborar explicações, previsões e cálculos a respeito dos movimentos de objetos na Terra, no Sistema Solar e no Universo com base na análise das interações gravitacionais, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT205","texto":"Interpretar resultados e realizar previsões sobre atividades experimentais, fenômenos naturais e processos tecnológicos, com base nas noções de probabilidade e incerteza, reconhecendo os limites explicativos das ciências.","et":"EM"},{"codigo":"EM13CNT206","texto":"Discutir a importância da preservação e conservação da biodiversidade, considerando parâmetros qualitativos e quantitativos, e avaliar os efeitos da ação humana e das políticas ambientais para a garantia da sustentabilidade do planeta.","et":"EM"},{"codigo":"EM13CNT207","texto":"Identificar, analisar e discutir vulnerabilidades vinculadas às vivências e aos desafios contemporâneos aos quais as juventudes estão expostas, considerando os aspectos físico, psicoemocional e social, a fim de desenvolver e divulgar ações de prevenção e de promoção da saúde e do bem-estar.","et":"EM"},{"codigo":"EM13CNT208","texto":"Aplicar os princípios da evolução biológica para analisar a história humana, considerando sua origem, diversificação, dispersão pelo planeta e diferentes formas de interação com a natureza, valorizando e respeitando a diversidade étnica e cultural humana.","et":"EM"},{"codigo":"EM13CNT209","texto":"Analisar a evolução estelar associando-a aos modelos de origem e distribuição dos elementos químicos no Universo, compreendendo suas relações com as condições necessárias ao surgimento de sistemas solares e planetários, suas estruturas e composições e as possibilidades de existência de vida, utilizando representações e simulações, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).","et":"EM"},{"codigo":"EM13CNT301","texto":"Construir questões, elaborar hipóteses, previsões e estimativas, empregar instrumentos de medição e representar e interpretar modelos explicativos, dados e/ou resultados experimentais para construir, avaliar e justificar conclusões no enfrentamento de situações-problema sob uma perspectiva científica.","et":"EM"},{"codigo":"EM13CNT302","texto":"Comunicar, para públicos variados, em diversos contextos, resultados de análises, pesquisas e/ou experimentos, elaborando e/ou interpretando textos, gráficos, tabelas, símbolos, códigos, sistemas de classificação e equações, por meio de diferentes linguagens, mídias, tecnologias digitais de informação e comunicação (TDIC), de modo a participar e/ou promover debates em torno de temas científicos e/ou tecnológicos de relevância sociocultural e ambiental.","et":"EM"},{"codigo":"EM13CNT303","texto":"Interpretar textos de divulgação científica que tratem de temáticas das Ciências da Natureza, disponíveis em diferentes mídias, considerando a apresentação dos dados, tanto na forma de textos como em equações, gráficos e/ou tabelas, a consistência dos argumentos e a coerência das conclusões, visando construir estratégias de seleção de fontes confiáveis de informações.","et":"EM"},{"codigo":"EM13CNT304","texto":"Analisar e debater situações controversas sobre a aplicação de conhecimentos da área de Ciências da Natureza (tais como tecnologias do DNA, tratamentos com células-tronco, neurotecnologias, produção de tecnologias de defesa, estratégias de controle de pragas, entre outros), com base em argumentos consistentes, legais, éticos e responsáveis, distinguindo diferentes pontos de vista.","et":"EM"},{"codigo":"EM13CNT305","texto":"Investigar e discutir o uso indevido de conhecimentos das Ciências da Natureza na justificativa de processos de discriminação, segregação e privação de direitos individuais e coletivos, em diferentes contextos sociais e históricos, para promover a equidade e o respeito à diversidade.","et":"EM"},{"codigo":"EM13CNT306","texto":"Avaliar os riscos envolvidos em atividades cotidianas, aplicando conhecimentos das Ciências da Natureza, para justificar o uso de equipamentos e recursos, bem como comportamentos de segurança, visando à integridade física, individual e coletiva, e socioambiental, podendo fazer uso de dispositivos e aplicativos digitais que viabilizem a estruturação de simulações de tais riscos.","et":"EM"},{"codigo":"EM13CNT307","texto":"Analisar as propriedades dos materiais para avaliar a adequação de seu uso em diferentes aplicações (industriais, cotidianas, arquitetônicas ou tecnológicas) e/ ou propor soluções seguras e sustentáveis considerando seu contexto local e cotidiano.","et":"EM"},{"codigo":"EM13CNT308","texto":"Investigar e analisar o funcionamento de equipamentos elétricos e/ou eletrônicos e sistemas de automação para compreender as tecnologias contemporâneas e avaliar seus impactos sociais, culturais e ambientais.","et":"EM"},{"codigo":"EM13CNT309","texto":"Analisar questões socioambientais, políticas e econômicas relativas à dependência do mundo atual em relação aos recursos não renováveis e discutir a necessidade de introdução de alternativas e novas tecnologias energéticas e de materiais, comparando diferentes tipos de motores e processos de produção de novos materiais.","et":"EM"},{"codigo":"EM13CNT310","texto":"Investigar e analisar os efeitos de programas de infraestrutura e demais serviços básicos (saneamento, energia elétrica, transporte, telecomunicações, cobertura vacinal, atendimento primário à saúde e produção de alimentos, entre outros) e identificar necessidades locais e/ou regionais em relação a esses serviços, a fim de avaliar e/ou promover ações que contribuam para a melhoria na qualidade de vida e nas condições de saúde da população.","et":"EM"}]};

BNCC_SKILLS['__todas__'] = Object.values(BNCC_SKILLS).flat();


const CID_LIST = [
  // F70-F79 — Deficiência Intelectual
  {codigo:'F70', legenda:'Deficiência Intelectual Leve'},
  {codigo:'F71', legenda:'Deficiência Intelectual Moderada'},
  {codigo:'F72', legenda:'Deficiência Intelectual Grave'},
  {codigo:'F73', legenda:'Deficiência Intelectual Profunda'},
  {codigo:'F78', legenda:'Outras Deficiências Intelectuais'},
  {codigo:'F79', legenda:'Deficiência Intelectual Não Especificada'},
  // F80 — Transtornos da fala e linguagem
  {codigo:'F80.0', legenda:'Transtorno Específico da Articulação da Fala'},
  {codigo:'F80.1', legenda:'Transtorno Expressivo da Linguagem'},
  {codigo:'F80.2', legenda:'Transtorno Receptivo da Linguagem'},
  {codigo:'F80.3', legenda:'Afasia Adquirida com Epilepsia (Síndrome de Landau-Kleffner)'},
  {codigo:'F80.8', legenda:'Outros Transtornos do Desenvolvimento da Fala e da Linguagem'},
  {codigo:'F80.9', legenda:'Transtorno do Desenvolvimento da Fala ou da Linguagem Não Especificado'},
  // F81 — Transtornos das habilidades escolares
  {codigo:'F81.0', legenda:'Transtorno Específico de Leitura (Dislexia)'},
  {codigo:'F81.1', legenda:'Transtorno Específico da Soletração (Disortografia)'},
  {codigo:'F81.2', legenda:'Transtorno Específico da Habilidade em Aritmética (Discalculia)'},
  {codigo:'F81.3', legenda:'Transtorno Misto das Habilidades Escolares'},
  {codigo:'F81.8', legenda:'Outros Transtornos do Desenvolvimento das Habilidades Escolares (inclui Disgrafia)'},
  {codigo:'F81.9', legenda:'Transtorno do Desenvolvimento das Habilidades Escolares Não Especificado'},
  // F82-F83 — Motor e misto
  {codigo:'F82', legenda:'Transtorno Específico do Desenvolvimento Motor (Dispraxia)'},
  {codigo:'F83', legenda:'Transtornos Específicos do Desenvolvimento Misto'},
  // F84 — Transtornos Globais do Desenvolvimento / TEA
  {codigo:'F84.0', legenda:'Autismo Infantil (Transtorno do Espectro Autista)'},
  {codigo:'F84.1', legenda:'Autismo Atípico'},
  {codigo:'F84.2', legenda:'Síndrome de Rett'},
  {codigo:'F84.3', legenda:'Outro Transtorno Desintegrativo da Infância'},
  {codigo:'F84.4', legenda:'Transtorno Hipercinético com Retardo Mental e Movimentos Estereotipados'},
  {codigo:'F84.5', legenda:'Síndrome de Asperger'},
  {codigo:'F84.8', legenda:'Outros Transtornos Globais do Desenvolvimento'},
  {codigo:'F84.9', legenda:'Transtorno Global do Desenvolvimento Não Especificado'},
  // F90-F98 — Transtornos emocionais e comportamentais
  {codigo:'F90.0', legenda:'Distúrbio da Atividade e da Atenção (TDAH)'},
  {codigo:'F90.1', legenda:'Transtorno Hipercinético de Conduta'},
  {codigo:'F90.8', legenda:'Outros Transtornos Hipercinéticos'},
  {codigo:'F90.9', legenda:'Transtorno Hipercinético Não Especificado'},
  {codigo:'F91', legenda:'Transtornos de Conduta'},
  {codigo:'F91.0', legenda:'Transtorno de Conduta Restrito ao Contexto Familiar'},
  {codigo:'F91.1', legenda:'Transtorno de Conduta não Socializado'},
  {codigo:'F91.2', legenda:'Transtorno de Conduta Socializado'},
  {codigo:'F91.3', legenda:'Transtorno Desafiador e de Oposição'},
  {codigo:'F92', legenda:'Transtornos Mistos de Conduta e das Emoções'},
  {codigo:'F93', legenda:'Transtornos Emocionais com Início Específico na Infância'},
  {codigo:'F93.0', legenda:'Transtorno de Ansiedade de Separação na Infância'},
  {codigo:'F93.1', legenda:'Transtorno Fóbico-Ansioso da Infância'},
  {codigo:'F93.2', legenda:'Transtorno de Ansiedade Social na Infância'},
  {codigo:'F93.3', legenda:'Transtorno de Rivalidade entre Irmãos'},
  {codigo:'F94', legenda:'Transtornos do Funcionamento Social com Início na Infância'},
  {codigo:'F94.0', legenda:'Mutismo Seletivo'},
  {codigo:'F94.1', legenda:'Transtorno de Vinculação da Infância (Tipo Reativo)'},
  {codigo:'F94.2', legenda:'Transtorno de Vinculação da Infância (Tipo Desinibido)'},
  {codigo:'F95', legenda:'Transtornos de Tique'},
  {codigo:'F95.0', legenda:'Transtorno de Tique Transitório'},
  {codigo:'F95.1', legenda:'Transtorno de Tique Motor ou Vocal Crônico'},
  {codigo:'F95.2', legenda:'Síndrome de Gilles de la Tourette'},
  {codigo:'F98.0', legenda:'Enurese de Origem Não Orgânica'},
  {codigo:'F98.1', legenda:'Encoprese de Origem Não Orgânica'},
  {codigo:'F98.5', legenda:'Gagueira (Tartamudez)'},
  {codigo:'F98.6', legenda:'Linguagem Precipitada (Taquilalia)'},
  // Transtornos de aprendizagem/comportamento adicionais frequentes
  {codigo:'F98.8', legenda:'Outros Transtornos Comportamentais e Emocionais Especificados'},
  // G — Doenças do Sistema Nervoso
  {codigo:'G40', legenda:'Epilepsia'},
  {codigo:'G40.0', legenda:'Epilepsia e Síndromes Epilépticas Focais'},
  {codigo:'G40.3', legenda:'Epilepsia e Síndromes Epilépticas Generalizadas Idiopáticas'},
  {codigo:'G41', legenda:'Estado de Mal Epiléptico'},
  {codigo:'G43', legenda:'Enxaqueca'},
  {codigo:'G80', legenda:'Paralisia Cerebral'},
  {codigo:'G80.0', legenda:'Paralisia Cerebral Quadriplégica Espástica'},
  {codigo:'G80.1', legenda:'Paralisia Cerebral Diplégica Espástica'},
  {codigo:'G80.2', legenda:'Paralisia Cerebral Hemiplégica Espástica'},
  {codigo:'G80.3', legenda:'Paralisia Cerebral Discinética'},
  {codigo:'G80.4', legenda:'Paralisia Cerebral Atáxica'},
  {codigo:'G81', legenda:'Hemiplegia'},
  {codigo:'G82', legenda:'Paraplegia e Tetraplegia'},
  {codigo:'G82.0', legenda:'Paraplegia Flácida'},
  {codigo:'G82.4', legenda:'Tetraplegia Espástica'},
  {codigo:'G91', legenda:'Hidrocefalia'},
  {codigo:'G93', legenda:'Outros Transtornos Encefálicos'},
  {codigo:'G93.1', legenda:'Lesão Encefálica Anóxica não Classificada em Outra Parte'},
  {codigo:'G93.4', legenda:'Encefalopatia Não Especificada'},
  // H — Audição e Visão
  {codigo:'H90', legenda:'Perda de Audição Condutiva e Neurossensorial'},
  {codigo:'H90.3', legenda:'Perda de Audição Neurossensorial Bilateral (Surdez)'},
  {codigo:'H90.6', legenda:'Perda de Audição Mista, Não Especificada'},
  {codigo:'H91', legenda:'Outras Perdas de Audição'},
  {codigo:'H91.9', legenda:'Perda Não Especificada de Audição'},
  {codigo:'H54', legenda:'Cegueira e Baixa Visão'},
  {codigo:'H54.0', legenda:'Cegueira Bilateral'},
  {codigo:'H54.1', legenda:'Cegueira em um Olho e Baixa Visão no Outro'},
  {codigo:'H54.2', legenda:'Baixa Visão Bilateral'},
  {codigo:'H54.4', legenda:'Cegueira Monocular'},
  {codigo:'H53', legenda:'Distúrbios Visuais Subjetivos'},
  // Q — Malformações e Anomalias Cromossômicas
  {codigo:'Q90', legenda:'Síndrome de Down'},
  {codigo:'Q90.0', legenda:'Trissomia do 21, Não Disjunção Meiótica'},
  {codigo:'Q05', legenda:'Espinha Bífida'},
  {codigo:'Q05.9', legenda:'Espinha Bífida Não Especificada'},
  {codigo:'Q87', legenda:'Outras Síndromes com Malformações Congênitas (ex: Williams, Angelman, Prader-Willi)'},
  {codigo:'Q99', legenda:'Outras Anomalias dos Cromossomos, Não Classificadas em Outra Parte'},
  {codigo:'Q96', legenda:'Síndrome de Turner'},
  {codigo:'Q98', legenda:'Síndrome de Klinefelter'},
  {codigo:'Q77', legenda:'Osteocondrodisplasia com Anomalias do Crescimento (ex: Acondroplasia)'},
  {codigo:'Q00', legenda:'Anencefalia e Malformações Similares'},
  {codigo:'Q01', legenda:'Encefalocele'},
  {codigo:'Q02', legenda:'Microcefalia'},
  {codigo:'Q03', legenda:'Hidrocefalia Congênita'},
  {codigo:'Q35', legenda:'Fenda Palatina'},
  {codigo:'Q36', legenda:'Fenda Labial (Lábio Leporino)'},
  {codigo:'Q37', legenda:'Fenda Palatina com Fenda Labial'},
  {codigo:'Q65', legenda:'Deformidades Congênitas do Quadril'},
  {codigo:'Q66', legenda:'Deformidades Congênitas dos Pés'},
  {codigo:'Q71', legenda:'Defeitos, por Redução, do Membro Superior'},
  {codigo:'Q72', legenda:'Defeitos, por Redução, do Membro Inferior'},
  {codigo:'Q79.6', legenda:'Síndrome de Ehlers-Danlos'},
  // E — Doenças Metabólicas e Endócrinas
  {codigo:'E70', legenda:'Distúrbios do Metabolismo dos Aminoácidos Aromáticos (Fenilcetonúria)'},
  {codigo:'E75', legenda:'Distúrbios do Metabolismo dos Esfingolipídios'},
  {codigo:'E84', legenda:'Fibrose Cística'},
  {codigo:'E84.9', legenda:'Fibrose Cística Não Especificada'},
  {codigo:'E10', legenda:'Diabetes Mellitus Tipo 1 (Insulinodependente)'},
  {codigo:'E03', legenda:'Hipotireoidismo'},
  {codigo:'E34.3', legenda:'Baixa Estatura, Não Classificada em Outra Parte'},
  {codigo:'E66', legenda:'Obesidade'},
  // R — Sintomas e sinais / atrasos gerais
  {codigo:'R62', legenda:'Atraso do Desenvolvimento Neuropsicomotor'},
  {codigo:'R62.0', legenda:'Atraso dos Marcos do Desenvolvimento'},
  {codigo:'R41.8', legenda:'Outros Sintomas e Sinais Relativos às Funções Cognitivas e à Consciência'},
  {codigo:'R47', legenda:'Distúrbios da Fala Não Classificados em Outra Parte'},
  {codigo:'R47.0', legenda:'Disfasia e Afasia'},
  {codigo:'R48', legenda:'Dislexia e Outras Disfunções Simbólicas Não Classificadas em Outra Parte'},
  // M — Sistema Osteomuscular
  {codigo:'M40', legenda:'Cifose e Lordose (Desvios de Postura da Coluna)'},
  {codigo:'M41', legenda:'Escoliose'},
  {codigo:'M41.9', legenda:'Escoliose Não Especificada'},
  // Doenças neuromusculares e outras condições físicas comuns
  {codigo:'G12.0', legenda:'Amiotrofia Espinhal Infantil Tipo I (Síndrome de Werdnig-Hoffmann)'},
  {codigo:'G12.1', legenda:'Outras Atrofias Musculares Espinhais Hereditárias'},
  {codigo:'G71.0', legenda:'Distrofia Muscular (ex: Duchenne)'},
  {codigo:'G35', legenda:'Esclerose Múltipla'},
  {codigo:'Q79.0', legenda:'Hérnia Diafragmática Congênita'},
  // Outras condições de saúde e distúrbios do neurodesenvolvimento frequentes em laudos
  {codigo:'P07', legenda:'Transtornos Relacionados com Curta Duração da Gestação e Baixo Peso ao Nascer (Prematuridade)'},
  {codigo:'P91.6', legenda:'Encefalopatia Hipóxico-Isquêmica'},
  {codigo:'D82.3', legenda:'Síndrome de Ataxia-Telangiectasia'},
  {codigo:'K90', legenda:'Doença Celíaca e Outras Má-absorções Intestinais'},
  {codigo:'T78.4', legenda:'Alergia Não Especificada (Alimentar ou Outra)'},
  {codigo:'N39.4', legenda:'Outras Incontinências Urinárias Especificadas'},
  {codigo:'Z55', legenda:'Problemas Relacionados com a Educação e com a Alfabetização'},
];

const UNIDADES_TEMATICAS = {
  'Língua Portuguesa': 'Leitura e escuta, produção de textos, oralidade, análise linguística e semiótica',
  'Matemática': 'Números, álgebra, geometria, grandezas e medidas, probabilidade e estatística',
  'Ciências': 'Matéria e energia, vida e evolução, Terra e Universo',
  'Geografia': 'O sujeito e seu lugar no mundo, conexões e escalas, natureza, ambientes e qualidade de vida, formas de representação e pensamento espacial',
  'História': 'Tempo e temporalidades, sujeitos e culturas, registros da história e produção do conhecimento histórico',
  'Arte': 'Artes visuais, dança, música, teatro e artes integradas',
  'Educação Física': 'Brincadeiras e jogos, esportes, ginásticas, danças, lutas e práticas corporais de aventura',
  'Língua Inglesa': 'Oralidade, leitura, escrita, conhecimentos linguísticos e dimensão intercultural',
  'Ensino Religioso': 'Identidades e alteridades, manifestações religiosas',
  'Filosofia': 'Ética, cidadania, identidade e pensamento crítico',
  'Sociologia': 'Cidadania, cultura e relações sociais',
  'Biologia': 'Vida, meio ambiente e qualidade de vida',
  'Física': 'Fenômenos naturais, energia e tecnologia',
  'Química': 'Matéria, transformações e fenômenos do cotidiano',
  'O eu, o outro e o nós': 'Convivência, identidade, autonomia e interação social',
  'Corpo, gestos e movimentos': 'Consciência corporal, coordenação motora ampla e fina, expressão corporal',
  'Traços, sons, cores e formas': 'Expressão artística, sensorial e criativa',
  'Escuta, fala, pensamento e imaginação': 'Comunicação, linguagem oral, imaginação e narrativa',
  'Espaços, tempos, quantidades, relações e transformações': 'Exploração do espaço, noções matemáticas iniciais e relações com o mundo físico e social',
};

const SEGMENT_AREAS = {
  infantil: { label:'Educação Infantil', areas:[
    { nome:'Campos de Experiência', componentes:['O eu, o outro e o nós','Corpo, gestos e movimentos','Traços, sons, cores e formas','Escuta, fala, pensamento e imaginação','Espaços, tempos, quantidades, relações e transformações'] },
  ]},
  fund1: { label:'Ensino Fundamental – Anos Iniciais', areas:[
    { nome:'I – Área da Linguagem', componentes:['Língua Portuguesa','Arte','Educação Física'] },
    { nome:'II – Área da Matemática', componentes:['Matemática'] },
    { nome:'III – Área das Ciências Humanas', componentes:['Geografia','História','Ensino Religioso'] },
    { nome:'IV – Área das Ciências da Natureza', componentes:['Ciências'] },
  ]},
  fund2: { label:'Ensino Fundamental – Anos Finais', areas:[
    { nome:'I – Linguagens', componentes:['Língua Portuguesa','Arte','Educação Física','Língua Inglesa'] },
    { nome:'II – Matemática', componentes:['Matemática'] },
    { nome:'III – Ciências Humanas', componentes:['Geografia','História','Ensino Religioso'] },
    { nome:'IV – Ciências da Natureza', componentes:['Ciências'] },
  ]},
  medio: { label:'Ensino Médio', areas:[
    { nome:'I – Linguagens e suas Tecnologias', componentes:['Língua Portuguesa','Arte','Educação Física','Língua Inglesa'] },
    { nome:'II – Matemática e suas Tecnologias', componentes:['Matemática'] },
    { nome:'III – Ciências Humanas e Sociais Aplicadas', componentes:['História','Geografia','Filosofia','Sociologia'] },
    { nome:'IV – Ciências da Natureza e suas Tecnologias', componentes:['Biologia','Física','Química'] },
  ]},
};

function peiPeriodo(periodicidade, ano, bim, dataInicio){
  if(periodicidade==='bimestral'){
    const [start,end] = bimestreRange(ano, bim);
    const s = new Date(start+'T12:00:00'), e = new Date(end+'T12:00:00');
    const totalMs = e - s;
    const rev1 = new Date(s.getTime() + totalMs*0.33);
    const rev2 = new Date(s.getTime() + totalMs*0.66);
    return { start, end, revisoes:[rev1.toISOString().slice(0,10), rev2.toISOString().slice(0,10)], label:`${bim}º Bimestre de ${ano}` };
  }
  const s = dataInicio || todayISO();
  const sd = new Date(s+'T12:00:00');
  let ed;
  if(periodicidade==='quinzenal'){ ed = new Date(sd); ed.setDate(ed.getDate()+14); }
  else { ed = new Date(sd.getFullYear(), sd.getMonth()+1, 0); }
  return { start:s, end: ed.toISOString().slice(0,10), revisoes:[], label: periodicidade==='quinzenal' ? 'Quinzenal' : 'Mensal' };
}

function gerarBlocoComponente(componente, cidCodigos){
  const unidade = UNIDADES_TEMATICAS[componente] || 'Conteúdos e habilidades da área, adaptados conforme a necessidade do(a) estudante';
  const estrategiasUnicas = [...new Set(cidCodigos.map(estrategiasAdaptacao))];
  const estrategiasTxt = estrategiasUnicas.join('; ');
  const objetivos = `Desenvolver habilidades relacionadas a ${unidade.toLowerCase()}, de forma adaptada ao ritmo, ao potencial e às especificidades do(a) estudante.`;
  const metodologia = `Serão desenvolvidas atividades adaptadas conforme as necessidades do(a) estudante, utilizando ${estrategiasTxt}. As propostas serão revisadas e ajustadas conforme a resposta do(a) estudante ao longo do período.`;
  const avaliacao = `A avaliação será contínua, processual e formativa, considerando a participação, o envolvimento nas atividades, as respostas aos estímulos e o progresso individual do(a) estudante diante das habilidades adaptadas trabalhadas no período.`;
  return { unidade, objetivos, metodologia, avaliacao };
}

const GENERIC_POTENCIALIDADE = 'Demonstra interesse por atividades práticas e lúdicas, engajando-se com mais facilidade quando os conteúdos são apresentados de forma concreta e conectada ao seu cotidiano, e responde bem a momentos de interação mediados pelo(a) professor(a), especialmente em contextos de rotina já conhecidos.';

const ESTRATEGIAS_FUNCIONAIS_OPTIONS = [
  'Rotina estruturada e previsível','Apoio visual (agenda visual, pictogramas)','Mediação individualizada constante',
  'Reforço positivo contínuo','Materiais concretos e manipuláveis','Comunicação alternativa e/ou aumentativa',
  'Tempo ampliado para realização das atividades','Apoio físico quando necessário','Fragmentação das tarefas em etapas curtas',
  'Uso de recursos tecnológicos assistivos','Redução de estímulos sensoriais excessivos','Linguagem simples e objetiva',
  'Atividades em pequenos grupos','Pausas programadas durante as atividades',
];
const AVALIACAO_FUNCIONAL_OPTIONS = [
  'Observação contínua da participação','Registro fotográfico das atividades','Portfólio de produções do(a) estudante',
  'Registro de frequência e engajamento','Avaliação processual e formativa','Relatório descritivo periódico',
  'Verificação da autonomia em atividades de vida diária','Acompanhamento do desenvolvimento motor e sensorial',
];

function gerarParecerPEI(student, potenc, dific, periodoLabel){
  const primeiroNome = (student.nome||'').trim().split(' ')[0] || 'O(A) estudante';
  let texto = `Ao longo do(a) ${periodoLabel.toLowerCase()}, ${primeiroNome} foi acompanhado(a) conforme as estratégias e adaptações previstas neste plano. ${potenc} `;
  if(dific && dific.trim()){
    texto += `Persistem, como pontos de atenção, aspectos relacionados a: ${dific.trim().toLowerCase()}. `;
  }
  texto += `Recomenda-se a continuidade do acompanhamento individualizado, com revisão periódica dos objetivos e das estratégias propostas, em articulação entre a equipe pedagógica, a família e os demais profissionais envolvidos no processo de desenvolvimento do(a) estudante.`;
  return texto;
}

/* ============ IA (Claude API — chave própria do usuário, direto do navegador) ============ */
function getAnthropicKey(){ return (appData && appData.iaConfig && appData.iaConfig.anthropicKey) || ''; }
function setAnthropicKey(k){ if(!appData.iaConfig) appData.iaConfig={provider:'gemini',geminiKey:'',groqKey:'',anthropicKey:''}; appData.iaConfig.anthropicKey = k||''; }

async function chamarClaudeIA(promptTexto){
  const key = getAnthropicKey();
  if(!key) throw new Error('NO_KEY');
  const controller = new AbortController();
  const timeoutId = setTimeout(()=> controller.abort(), 30000);
  let res;
  try{
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1600,
        messages: [{ role: 'user', content: promptTexto }],
      }),
    });
  }catch(e){
    if(e.name==='AbortError') throw new Error('API_ERROR:503:timeout');
    throw e;
  }finally{
    clearTimeout(timeoutId);
  }
  if(!res.ok){
    const errText = await res.text().catch(()=> '');
    throw new Error('API_ERROR:' + res.status + ':' + errText.slice(0,300));
  }
  const data = await res.json();
  return (data.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n').trim();
}

function getGeminiKey(){ return (appData && appData.iaConfig && appData.iaConfig.geminiKey) || ''; }
function setGeminiKey(k){ if(!appData.iaConfig) appData.iaConfig={provider:'gemini',geminiKey:'',groqKey:'',anthropicKey:''}; appData.iaConfig.geminiKey = k||''; }

async function chamarGeminiIA(promptTexto){
  const key = getGeminiKey();
  if(!key) throw new Error('NO_KEY');
  const model = 'gemini-flash-latest';
  const controller = new AbortController();
  const timeoutId = setTimeout(()=> controller.abort(), 30000);
  let res;
  try{
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'X-goog-api-key': key,
      },
      body: JSON.stringify({ contents: [{ parts: [{ text: promptTexto }] }] }),
    });
  }catch(e){
    if(e.name==='AbortError') throw new Error('API_ERROR:503:timeout');
    throw e;
  }finally{
    clearTimeout(timeoutId);
  }
  if(!res.ok){
    const errText = await res.text().catch(()=> '');
    throw new Error('API_ERROR:' + res.status + ':' + errText.slice(0,300));
  }
  const data = await res.json();
  const text = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts || []).map(p=>p.text).join('\n');
  return text.trim();
}

function getIAProvider(){ return (appData && appData.iaConfig && appData.iaConfig.provider) || 'claude'; }
function setIAProvider(p){ if(!appData.iaConfig) appData.iaConfig={provider:'gemini',geminiKey:'',groqKey:'',anthropicKey:''}; appData.iaConfig.provider = p; }

function getGroqKey(){ return (appData && appData.iaConfig && appData.iaConfig.groqKey) || ''; }
function setGroqKey(k){ if(!appData.iaConfig) appData.iaConfig={provider:'gemini',geminiKey:'',groqKey:'',anthropicKey:''}; appData.iaConfig.groqKey = k||''; }

async function chamarGroqIA(promptTexto, model){
  const key = getGroqKey();
  if(!key) throw new Error('NO_KEY');
  const controller = new AbortController();
  const timeoutId = setTimeout(()=> controller.abort(), 30000);
  let res;
  try{
    res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + key,
      },
      body: JSON.stringify({
        model: model || 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: promptTexto }],
      }),
    });
  }catch(e){
    if(e.name==='AbortError') throw new Error('API_ERROR:503:timeout');
    throw e;
  }finally{
    clearTimeout(timeoutId);
  }
  if(!res.ok){
    const errText = await res.text().catch(()=> '');
    throw new Error('API_ERROR:' + res.status + ':' + errText.slice(0,300));
  }
  const data = await res.json();
  return ((data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '').trim();
}

const PROVIDER_ORDER = ['claude', 'gemini', 'groq-llama', 'groq-kimi'];
const PROVIDER_LABEL = { claude:'Claude (Anthropic)', gemini:'Gemini', 'groq-llama':'Groq (GPT-OSS 120B)', 'groq-kimi':'Groq (GPT-OSS 20B)' };
const GROQ_MODELS = { 'groq-llama':'openai/gpt-oss-120b', 'groq-kimi':'openai/gpt-oss-20b' };

function temChaveProvider(provider){
  if(provider==='claude') return !!getAnthropicKey();
  if(provider==='gemini') return !!getGeminiKey();
  return !!getGroqKey();
}
async function tentarProvider(provider, promptTexto){
  if(provider==='claude') return chamarClaudeIA(promptTexto);
  if(provider==='gemini') return chamarGeminiIA(promptTexto);
  return chamarGroqIA(promptTexto, GROQ_MODELS[provider]);
}
async function chamarComRetry(provider, promptTexto, tentativas, onTentativa){
  for(let i=1; i<=tentativas; i++){
    if(onTentativa) onTentativa(provider, i);
    try{
      return await tentarProvider(provider, promptTexto);
    }catch(e){
      const msg = e.message || '';
      const transitorio = msg.includes('API_ERROR:503') || msg.includes('API_ERROR:429');
      if(transitorio && i<tentativas){
        await new Promise(r=>setTimeout(r, 600*i));
        continue;
      }
      throw e;
    }
  }
}
async function chamarIA(promptTexto, onTentativa){
  const preferido = getIAProvider();
  const ordem = [preferido, ...PROVIDER_ORDER.filter(p=>p!==preferido)];
  const disponiveis = ordem.filter(temChaveProvider);
  if(disponiveis.length===0) throw new Error('NO_KEY');
  const erros = [];
  for(const provider of disponiveis){
    try{
      return await chamarComRetry(provider, promptTexto, 2, onTentativa);
    }catch(e){
      erros.push(`${PROVIDER_LABEL[provider]||provider}: ${e.message||'erro desconhecido'}`);
    }
  }
  const err = new Error('TODOS_FALHARAM');
  err.detalhes = erros.join('\n');
  throw err;
}

function montarPromptRelatorioPedagogico(student, entries, bim, ano, periodoStart, periodoEnd, relatoriosAnteriores){
  const sorted = entries.slice().sort((a,b)=> a.data<b.data?-1:1);
  const registros = sorted.map(e=>{
    let linha = `${fmtDateBR(e.data)} (${weekdayBR(e.data)}): `;
    if(!e.presente){
      const rotuloFalta = labelTipoFalta(e.tipoFalta);
      return linha + rotuloFalta + (e.motivoFalta ? ` (${e.motivoFalta})` : '') + '.';
    }
    linha += `Presente, chegada ${e.chegada||'-'}, saída ${e.saida||'-'}.`;
    if(e.alimentacao||e.higienizacao||e.locomocao){
      const cuidados = [];
      if(e.alimentacao) cuidados.push('Alimentação: ' + labelCuidado('alimentacao', e.alimentacao));
      if(e.higienizacao) cuidados.push('Higienização: ' + labelCuidado('higienizacao', e.higienizacao));
      if(e.locomocao) cuidados.push('Locomoção: ' + labelCuidado('locomocao', e.locomocao));
      linha += ' ' + cuidados.join('. ') + '.';
    }
    if(e.recreioParticipacao||e.recreioInteracao||e.recreioInicio){
      const rec = [];
      if(e.recreioInicio||e.recreioFim) rec.push(`horário ${e.recreioInicio||'-'} às ${e.recreioFim||'-'}`);
      if(e.recreioParticipacao) rec.push(labelRecreio('participacao', e.recreioParticipacao));
      if(e.recreioInteracao) rec.push(labelRecreio('interacao', e.recreioInteracao));
      linha += ' Recreio: ' + rec.join('; ') + '.';
    }
    if(e.atividades && e.atividades.length){
      linha += ' Atividades: ' + e.atividades.map(a=>`${a.descricao||'atividade'} (${STATUS[a.status]?.label})`).join('; ') + '.';
    }
    if(e.desenvolvimento && e.desenvolvimento.trim()) linha += ' Observações: ' + e.desenvolvimento.trim();
    return linha;
  }).join('\n');

  const temAnteriores = relatoriosAnteriores && relatoriosAnteriores.length>0;
  const blocoAnteriores = temAnteriores ? `
RELATÓRIOS ANTERIORES DESTE ALUNO (use-os como base de comparação — não repita o texto deles, apenas use-os para identificar e narrar a evolução):
${relatoriosAnteriores.slice().sort((a,b)=> a.data<b.data?-1:1).map(r=>`--- ${r.titulo} (${fmtDateBR(r.data)}) ---\n${r.texto}`).join('\n\n')}
` : '';

  return `Você é um profissional de educação especial brasileiro escrevendo um relatório pedagógico bimestral oficial, no mesmo estilo de relatórios reais de acompanhamento especializado: narrativo, específico, baseado nos registros reais, evitando frases genéricas ou clichês.

DADOS DO ALUNO:
Nome: ${student.nome}
Série/turma: ${student.serie||'-'}
Escola: ${student.escola||'-'}
CID: ${(student.cids&&student.cids.length)?student.cids.join(', '):'não informado'}
Período: ${bim}º Bimestre de ${ano} (${fmtDateBR(periodoStart)} a ${fmtDateBR(periodoEnd)})

REGISTROS DO CADERNO DE CAMPO NO PERÍODO (use estes registros reais como base — não invente informações que não estejam aqui):
${registros || '(nenhum registro encontrado neste período)'}
${blocoAnteriores}
INSTRUÇÕES:
- Escreva um relatório corrido (não uma lista de tópicos), com parágrafos que contam a evolução do período.
- NUNCA escreva frases como "trata-se de aluno com deficiência X" — o diagnóstico já está identificado em outro lugar do documento.
- Ao falar de frequência, use termos qualitativos (ex: "frequência regular", "frequência irregular") em vez de listar datas específicas de falta. Faltas com atestado médico ou justificadas (ex: tratamento em CAPS) não devem ser tratadas como um problema de assiduidade — mencione-as apenas se relevante ao contexto do aluno, sem tom negativo. Dias marcados como feriado, ponto facultativo ou conselho de classe NÃO são faltas do aluno — são dias sem aula para toda a escola — e não devem entrar na análise de frequência do(a) estudante de forma alguma.
- Traga observações específicas e concretas dos registros reais (comportamentos, situações, reações do aluno) — nunca generalidades vagas tipo "o aluno apresentou bom desenvolvimento". Seja concreto sobre O QUE aconteceu, sem precisar dizer QUANDO.
- NUNCA cite datas específicas de eventos pontuais no texto corrido (nunca escreva frases como "no dia 25 de julho o aluno teve uma crise" ou "em 12/08 apresentou agitação"). Em vez disso, sintetize os eventos do período em termos de frequência/padrão: "em algumas ocasiões", "por vezes", "em momentos de maior agitação no intervalo", "ao longo do bimestre", "principalmente nas atividades em grupo". A única exceção é a data de início/fim do próprio período, que já aparece no cabeçalho do relatório.
- Se houver evolução perceptível ao longo do período (comportamento, engajamento, autonomia, vínculo), narre essa evolução sem recorrer a datas pontuais.
${temAnteriores ? '- Como há relatórios de períodos anteriores fornecidos acima, escreva o relatório com foco em EVOLUÇÃO: compare explicitamente o que mudou desde o(s) período(s) anterior(es) até agora, destacando avanços, retrocessos ou estabilidade em pontos específicos (comportamento, aprendizagem, autonomia, socialização).' : ''}
- Termine com considerações finais e recomendações objetivas para o próximo período.
- Português do Brasil, tom profissional pedagógico, texto corrido em parágrafos, sem markdown, sem títulos numerados.
- Não invente fatos que não estejam nos registros fornecidos.`;
}

function montarPromptParecerPEI(student, potenc, dific, periodoLabel, cidLegendas){
  return `Você é um profissional de educação especial brasileiro escrevendo o "Parecer (Relatório Semestral)" de um Plano Educacional Individualizado (PEI) oficial.

DADOS DO ALUNO:
Nome: ${student.nome}
CID/condição: ${cidLegendas.join('; ')||'não informado'}
Período de referência: ${periodoLabel}
Potencialidades observadas: ${potenc}
Dificuldades/necessidades: ${dific||'não informadas'}

INSTRUÇÕES:
- Escreva um parecer narrativo e específico, no estilo de relatórios reais de acompanhamento especializado — não um texto genérico.
- NUNCA repita o diagnóstico como "trata-se de aluno com deficiência X".
- Baseie-se apenas nas informações fornecidas, sem inventar fatos.
- Termine com recomendações objetivas para a continuidade do plano.
- Português do Brasil, tom profissional pedagógico, texto corrido em parágrafos, sem markdown.`;
}

function montarPromptDificuldadesPEI(cidLegendas){
  return `Você é um profissional de educação especial brasileiro preenchendo a seção "Dificuldades" da Caracterização da Aprendizagem de um Plano Educacional Individualizado (PEI).

CID/condição do(a) estudante: ${cidLegendas.join('; ')||'não informado'}

Escreva um texto descrevendo as dificuldades e necessidades de apoio comumente associadas a essa condição no contexto escolar, de forma pedagógica e respeitosa, evitando linguagem clínica excessiva ou estigmatizante. NÃO repita o nome do diagnóstico como "trata-se de aluno com deficiência X" — vá direto às dificuldades observáveis no cotidiano escolar. São características frequentemente associadas a essa condição, adaptáveis ao perfil individual do(a) estudante — não afirme fatos específicos que você não pode saber sobre este(a) estudante em particular. Texto corrido, 3 a 5 linhas, português do Brasil, sem markdown.`;
}

function montarPromptSugestaoAdaptada(turmaTextos, cidLegendas, componente){
  const turmaTxt = turmaTextos.length ? turmaTextos.join('; ') : '(nenhuma habilidade selecionada para a turma ainda)';
  return `Você é um especialista em BNCC e educação inclusiva. A habilidade de referência selecionada para a turma em "${componente}" é:
${turmaTxt}

O(a) estudante apresenta: ${cidLegendas.join('; ')||'CID não informado'}

Sugira uma frase curta de busca (2 a 4 palavras, em português, sem pontuação, sem explicação, sem numeração) que ajude a localizar, numa base de habilidades da BNCC de qualquer etapa (Educação Infantil, Ensino Fundamental 1, Fundamental 2 ou Médio), uma habilidade EQUIVALENTE mas de nível mais básico/adaptado, adequada às necessidades do(a) estudante, mantendo relação com a habilidade de referência da turma. Responda APENAS com a frase de busca.`;
}

function montarPromptComponentePEI(componente, cidLegendas, potenc, dific, habilidadesTurmaTexto){
  const habilidadesTxt = (habilidadesTurmaTexto && habilidadesTurmaTexto.length) ? habilidadesTurmaTexto.join('; ') : '(nenhuma habilidade BNCC selecionada ainda para a turma)';
  return `Você é um profissional de educação especial brasileiro elaborando a parte de "${componente}" dentro de um Plano Educacional Individualizado (PEI) oficial, alinhado à BNCC.

DADOS DO ALUNO:
CID/condição: ${cidLegendas.join('; ')||'não informado'}
Potencialidades observadas: ${potenc}
Dificuldades/necessidades: ${dific||'não informadas'}

HABILIDADES BNCC SELECIONADAS PARA A TURMA EM ${componente}:
${habilidadesTxt}

Escreva o conteúdo de 4 seções para o componente curricular "${componente}", de forma específica e adaptada — nunca genérica, nunca repetindo o diagnóstico como "trata-se de aluno com deficiência X". Os Objetos de Conhecimento devem ser coerentes com as Habilidades BNCC listadas acima (quando houver alguma selecionada) e com a unidade temática da área — são os conteúdos/temas específicos a trabalhar, não códigos. Responda EXATAMENTE neste formato, com estes marcadores exatos, sem markdown:

===OBJETOS===
(objetos de conhecimento de ${componente} — conteúdos específicos alinhados à BNCC e às habilidades selecionadas)
===OBJETIVOS===
(objetivos de aprendizagem para ${componente}, adaptados às necessidades do(a) estudante)
===METODOLOGIA===
(metodologia, recursos didáticos e adaptações necessárias para ${componente})
===AVALIACAO===
(como será avaliado o desenvolvimento do(a) estudante em ${componente})`;
}

function parseRespostaComponentePEI(texto){
  const objConhMatch = texto.match(/===OBJETOS===([\s\S]*?)(===OBJETIVOS===|$)/);
  const objMatch = texto.match(/===OBJETIVOS===([\s\S]*?)(===METODOLOGIA===|$)/);
  const metMatch = texto.match(/===METODOLOGIA===([\s\S]*?)(===AVALIACAO===|$)/);
  const avalMatch = texto.match(/===AVALIACAO===([\s\S]*)$/);
  return {
    objetosConhecimento: objConhMatch ? objConhMatch[1].trim() : '',
    objetivos: objMatch ? objMatch[1].trim() : '',
    metodologia: metMatch ? metMatch[1].trim() : '',
    avaliacao: avalMatch ? avalMatch[1].trim() : '',
  };
}

function gerarRelatorioPedagogico(student, entries, bim, year){
  const [start,end] = bimestreRange(year, bim);
  const sorted = entries.slice().sort((a,b)=> a.data<b.data?-1:1);
  const diasLetivos = sorted.filter(e=> e.presente || !['feriado','facultativo','conselho'].includes(e.tipoFalta));
  const presentes = diasLetivos.filter(e=>e.presente).length;
  const faltas = diasLetivos.filter(e=>!e.presente).length;
  const totalDias = diasLetivos.length;
  const pctPresenca = totalDias? Math.round(presentes/totalDias*100) : 0;
  let real=0,parc=0,nao=0;
  sorted.forEach(e=>(e.atividades||[]).forEach(a=>{ if(a.status==='realizada') real++; else if(a.status==='parcial') parc++; else nao++; }));
  const totalAt = real+parc+nao;
  const pctReal = totalAt? Math.round(real/totalAt*100) : 0;
  const destaques = sorted.filter(e=>e.desenvolvimento && e.desenvolvimento.trim());
  const comps = competenciasRelevantes(pctPresenca, pctReal);

  let texto = '';
  texto += `Durante o ${bim}º bimestre de ${year}, referente ao período de ${fmtDateBR(start)} a ${fmtDateBR(end)}, o(a) aluno(a) ${student.nome}${student.serie?`, da turma ${student.serie}`:''}${student.escola?`, da ${student.escola}`:''}, foi acompanhado(a) individualmente em suas atividades de rotina escolar, com registros sistemáticos em caderno de campo pedagógico.\n\n`;

  const cidTxts = [...new Set((student.cids||[]).map(x=>cidContext(x)).filter(Boolean))];
  if(cidTxts.length){ texto += `${cidTxts.join(' ')}\n\n`; }

  if(totalDias>0){
    texto += `Quanto à frequência escolar, foram registrados ${totalDias} dia(s) de acompanhamento no período, totalizando ${presentes} presença(s) e ${faltas} falta(s) (${pctPresenca}% de frequência). O(A) aluno(a) apresentou frequência ${freqLabel(pctPresenca)}.\n\n`;
  } else {
    texto += `Não foram registrados dias de acompanhamento pedagógico para este(a) aluno(a) no período informado.\n\n`;
  }

  if(totalAt>0){
    texto += `No que concerne ao desenvolvimento das atividades pedagógicas propostas, o desempenho do(a) aluno(a) mostrou-se ${desempenhoLabel(pctReal)}. Foram registradas ${real} atividade(s) realizada(s) integralmente, ${parc} realizada(s) parcialmente e ${nao} não realizada(s), de um total de ${totalAt} atividades acompanhadas no período. Tais dados dialogam diretamente com as competências gerais da Educação Básica previstas na Base Nacional Comum Curricular (BNCC), em especial ${comps.join(', ')}, evidenciando o processo de desenvolvimento da autonomia, do autocuidado e da participação social do(a) estudante em seu contexto escolar.\n\n`;
  }

  if(destaques.length>0){
    texto += `Ao longo do bimestre, destacam-se os seguintes registros de desenvolvimento pedagógico:\n`;
    destaques.forEach(e=>{ texto += `• ${fmtDateBR(e.data)}: ${e.desenvolvimento.trim()}\n`; });
    texto += `\n`;
  }

  if(pctReal<50 || pctPresenca<75){
    texto += `Diante do exposto, recomenda-se a manutenção e o fortalecimento do suporte pedagógico individualizado, com acompanhamento próximo da equipe multiprofissional, de modo a favorecer o desenvolvimento da autonomia, a ampliação da participação nas atividades escolares e o fortalecimento do vínculo do(a) aluno(a) com a rotina escolar no bimestre subsequente.`;
  } else {
    texto += `Diante do exposto, recomenda-se a manutenção das estratégias de mediação pedagógica atualmente empregadas, as quais têm favorecido de forma consistente o desenvolvimento da autonomia e a participação ativa do(a) aluno(a) no cotidiano escolar, em consonância com as competências gerais previstas na BNCC.`;
  }

  return { texto, stats:{totalDias, presentes, faltas, pctPresenca, real, parc, nao, totalAt, pctReal}, start, end };
}

/* ============ speech recognition ============ */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const speechSupported = !!SR;
function attachMic(button, targetEl){
  if(!button || !targetEl) return;
  if(!speechSupported){ button.disabled = true; button.title = 'Digitação por voz não é suportada neste navegador'; return; }
  let recognizing = false; let recog;
  button.addEventListener('click', () => {
    if(recognizing){ recog && recog.stop(); return; }
    recog = new SR();
    recog.lang = 'pt-BR'; recog.continuous = false; recog.interimResults = false;
    recog.onstart = () => { recognizing=true; button.classList.add('recording'); button.textContent='⏹'; };
    recog.onerror = () => { recognizing=false; button.classList.remove('recording'); button.textContent='🎤'; };
    recog.onend = () => { recognizing=false; button.classList.remove('recording'); button.textContent='🎤'; };
    recog.onresult = (ev) => {
      let transcript=''; for(let i=0;i<ev.results.length;i++) transcript+=ev.results[i][0].transcript;
      const cur = targetEl.value.trim();
      targetEl.value = cur ? (cur+' '+transcript) : transcript;
      targetEl.dispatchEvent(new Event('input'));
    };
    try{ recog.start(); }catch(e){ recognizing=false; button.classList.remove('recording'); button.textContent='🎤'; }
  });
}
function micBtn(id){ return `<button type="button" class="btn-mic" id="${id}" title="Ditar por voz">🎤</button>`; }

/* ============ password show/hide ============ */
function pwField(id, labelText, value){
  return `<label class="field"><span>${labelText}</span><div class="pw-wrap"><input type="password" id="${id}" value="${esc(value||'')}" autocomplete="off"><button type="button" class="pw-eye" data-toggle-pw="${id}">👁</button></div></label>`;
}
function wirePwToggles(root){
  (root||document).querySelectorAll('[data-toggle-pw]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const inp = document.getElementById(btn.dataset.togglePw);
      if(!inp) return;
      inp.type = inp.type==='password' ? 'text' : 'password';
      btn.textContent = inp.type==='password' ? '👁' : '🙈';
    });
  });
}

/* ============ photo handling ============ */
function readAndResizeImage(file){
  return new Promise((resolve, reject)=>{
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const maxDim = 400;
        let w=img.width, h=img.height;
        if(w>h && w>maxDim){ h=Math.round(h*maxDim/w); w=maxDim; }
        else if(h>maxDim){ w=Math.round(w*maxDim/h); h=maxDim; }
        const canvas = document.createElement('canvas');
        canvas.width=w; canvas.height=h;
        canvas.getContext('2d').drawImage(img,0,0,w,h);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
const photoCache = {};
async function getStudentPhoto(studentId){
  if(studentId in photoCache) return photoCache[studentId];
  let v = null;
  try{
    if(db){ const s = await getDoc(refFoto(donoDe(studentId),'aluno-'+studentId)); v = s.exists() ? s.data().value : null; }
    else { const res = await store.get('foto:'+studentId); v = res && res.value; }
  }catch(e){}
  return photoCache[studentId] = fotoSegura(v) ? v : null;
}
async function saveStudentPhoto(studentId, dataUrl){
  photoCache[studentId] = dataUrl;
  try{
    if(db){ const r = refFoto(donoDe(studentId),'aluno-'+studentId); if(dataUrl) await setDoc(r, {value:dataUrl, updatedAt:Date.now()}); else await deleteDoc(r); }
    else if(dataUrl) await store.set('foto:'+studentId, dataUrl);
    else if(store.delete) await store.delete('foto:'+studentId);
  }catch(e){ if(dataUrl) alert('A foto não foi salva. Confira a internet e tente de novo.'); }
}

const entryPhotoCache = {};
async function getEntryPhotos(entryId){
  if(entryId in entryPhotoCache) return entryPhotoCache[entryId];
  let v = [];
  try{
    if(db){ const s = await getDoc(refFoto(donoDoRegistro(entryId),'dia-'+entryId)); v = s.exists() ? JSON.parse(s.data().value) : []; }
    else { const res = await store.get('fotos:'+entryId); v = res && res.value ? JSON.parse(res.value) : []; }
  }catch(e){}
  return entryPhotoCache[entryId] = (Array.isArray(v)?v:[]).filter(fotoSegura);
}
async function saveEntryPhotos(entryId, photosArray){
  const tinha = (entryPhotoCache[entryId]||[]).length, tem = photosArray && photosArray.length>0;
  entryPhotoCache[entryId] = photosArray;
  if(!tem && !tinha) return;
  try{
    if(db){ const r = refFoto(donoDoRegistro(entryId),'dia-'+entryId); if(tem) await setDoc(r, {value:JSON.stringify(photosArray), updatedAt:Date.now()}); else await deleteDoc(r); }
    else if(tem) await store.set('fotos:'+entryId, JSON.stringify(photosArray));
    else if(store.delete) await store.delete('fotos:'+entryId);
  }catch(e){ if(tem) alert('As fotos não foram salvas. Confira a internet e tente de novo.'); }
}

/* ============ PWA install ============ */
let deferredInstallPrompt = null;
let isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', (e)=>{
  e.preventDefault();
  deferredInstallPrompt = e;
  if(session.userId) renderApp();
});
window.addEventListener('appinstalled', ()=>{ deferredInstallPrompt=null; if(session.userId) renderApp(); });

function openInstallModal(){
  const mr = document.getElementById('modal-root');
  let body = '';
  if(deferredInstallPrompt){
    body = `
      <div style="text-align:center; font-size:13.5px; color:var(--dim); margin-bottom:6px;">Seu navegador já suporta instalação com um toque.</div>
      <button class="install-btn" id="btn-do-install" style="margin-top:10px;">📲 Instalar agora</button>
    `;
  } else if(isIOS){
    body = `
      <div class="install-steps">
        <div class="install-step"><span class="num">1</span><span>Abra este endereço no <strong>Safari</strong> (a instalação só funciona pelo Safari no iPhone/iPad).</span></div>
        <div class="install-step"><span class="num">2</span><span>Toque no ícone de <strong>Compartilhar</strong> (o quadrado com uma seta para cima), na barra do Safari.</span></div>
        <div class="install-step"><span class="num">3</span><span>Toque em <strong>"Adicionar à Tela de Início"</strong>.</span></div>
        <div class="install-step"><span class="num">4</span><span>Toque em <strong>"Adicionar"</strong> no canto superior direito.</span></div>
      </div>
      <div class="auth-info" style="margin-top:14px;">O app vai aparecer na sua tela de início com o ícone Máximus, abrindo em tela cheia como um aplicativo normal.</div>
    `;
  } else {
    body = `
      <div class="install-steps">
        <div class="install-step"><span class="num">1</span><span>No Chrome ou Edge, toque no menu <strong>⋮</strong> (três pontinhos) no canto superior.</span></div>
        <div class="install-step"><span class="num">2</span><span>Toque em <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.</span></div>
        <div class="install-step"><span class="num">3</span><span>Confirme a instalação.</span></div>
      </div>
      <div class="auth-info" style="margin-top:14px;">Se essa opção não aparecer, o app já pode estar instalado, ou seu navegador não suporta instalação (ex: Firefox). Nesse caso, você pode continuar usando direto pelo navegador.</div>
    `;
  }
  mr.innerHTML = `
    <div class="overlay" id="ov-install">
      <div class="modal" style="max-width:440px;">
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:14px;">
          <img src="./icone-louro-192.png" alt="" style="width:46px;height:auto;border-radius:12px;">
          <div>
            <div class="serif" style="font-size:17px;color:var(--titulo);font-weight:700;">Instalar Máximus</div>
            <div style="font-size:11px;color:var(--dim);">Caderno de Campo no seu dispositivo</div>
          </div>
        </div>
        ${body}
        <div style="display:flex; justify-content:flex-end; margin-top:18px;">
          <button class="btn" id="btn-close-install">Fechar</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('btn-close-install').addEventListener('click', ()=> mr.innerHTML='');
  document.getElementById('ov-install').addEventListener('click', (e)=>{ if(e.target.id==='ov-install') mr.innerHTML=''; });
  document.getElementById('btn-do-install')?.addEventListener('click', async ()=>{
    mr.innerHTML='';
    if(!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if(session.userId) renderApp();
  });
}

/* ============ app state ============ */
let appData = null;
let uiState = { selectedId:null, search:'', escolaFiltro:'todas', userEscolaFiltro:'todas', calYear:(new Date()).getFullYear(), calMonth:(new Date()).getMonth(), bimYear:(new Date()).getFullYear(), bim:getBimestre(new Date()), view:'ficha', sidebarOpen:false };
let session = { userId:null };
let authScreen = 'login'; // login | signup-role | signup | forgot
let authTemp = { loginRole:'professor' };
let saveStatus = 'loading';

function emptyData(){
  return {
    students:[], entries:{}, users:[],
    escolas:[
      {id:uid(), nome:'EMEB Prof. Evânia Rodrigues Da Silva (Caic)', rede:'municipal'},
      {id:uid(), nome:'EMEF Rosalino Antonio Da Silva', rede:'municipal'},
      {id:uid(), nome:'EMEF Mario De Andrade', rede:'municipal'},
      {id:uid(), nome:'EMEB Gleba Dom Bosco', rede:'municipal'},
      {id:uid(), nome:'EMEF Firmicio Alves Barreto', rede:'municipal'},
      {id:uid(), nome:'EMEF Melchiades Figueiredo Miranda', rede:'municipal'},
      {id:uid(), nome:'EMEF 1º De Maio', rede:'municipal'},
      {id:uid(), nome:'EMEB Celson Antônio De Carvalho', rede:'municipal'},
      {id:uid(), nome:'EMEF Maria Ursulina De Miranda', rede:'municipal'},
      {id:uid(), nome:'EMEB Terezinha Silva De Souza', rede:'municipal'},
      {id:uid(), nome:'EMEB Professor Carlos Pereira Barbosa', rede:'municipal'},
      {id:uid(), nome:'EMEBTI Prof. Virgilina de Melo Ferreira', rede:'municipal'},
      {id:uid(), nome:'EMEB Odorico Leocadio Da Rosa', rede:'municipal'},
      {id:uid(), nome:'EMEB Sebastiana Rodrigues de Souza', rede:'municipal'},
      {id:uid(), nome:'EMEB Dom Wunibaldo Talleur', rede:'municipal'},
      {id:uid(), nome:'EMEB Antônio Guimarães Balbino', rede:'municipal'},
      {id:uid(), nome:'EMEB Professora Renilda Silva Moraes', rede:'municipal'},
      {id:uid(), nome:'EMEF Alfredo De Castro Araujo', rede:'municipal'},
      {id:uid(), nome:'EMEF José Antônio Da Silva', rede:'municipal'},
      {id:uid(), nome:'EMEF Alcides Pereira Dos Santos', rede:'municipal'},
      {id:uid(), nome:'EMEB Aparecida De Sousa Vetorasso', rede:'municipal'},
      {id:uid(), nome:'EMEB Bernardo Venâncio De Carvalho', rede:'municipal'},
      {id:uid(), nome:'EMEF CPAC - São José', rede:'municipal'},
      {id:uid(), nome:'EMEF Frei Milton Marques Da Silva', rede:'municipal'},
      {id:uid(), nome:'EMEB Gisélio Da Nóbrega', rede:'municipal'},
      {id:uid(), nome:'EMEB Nossa Senhora Aparecida', rede:'municipal'},
      {id:uid(), nome:'EMEB Prof. Dulcineia Cascão Barbosa', rede:'municipal'},
      {id:uid(), nome:'EMEB Prof. Gildázia De Souza Pirozzi', rede:'municipal'},
      {id:uid(), nome:'EMEB Prefeito Fausto de Souza Farias', rede:'municipal'},
      {id:uid(), nome:'EMEB João Evangelista Porto Fernandes', rede:'municipal'},
      {id:uid(), nome:'EMEB Albino Saldanha Dantas', rede:'municipal'},
      {id:uid(), nome:'EMEB Padre João Paulo Nolli', rede:'municipal'},
      {id:uid(), nome:'EMEB Professora Maria Aparecida De Oliveira', rede:'municipal'},
      {id:uid(), nome:'EMEF Tancredo De Almeida Neves', rede:'municipal'},
      {id:uid(), nome:'EMEF Bonifacio Sachetti', rede:'municipal'},
      {id:uid(), nome:'EMEF Arão Gomes Bezerra', rede:'municipal'},
      {id:uid(), nome:'EMEF Daniel Paulista Campos', rede:'municipal'},
      {id:uid(), nome:'EMEF Edivaldo Zulliani Belo', rede:'municipal'},
      {id:uid(), nome:'EMEB Irmã Elza Giovanella', rede:'municipal'},
      {id:uid(), nome:'EMEB Princesa Isabel', rede:'municipal'},
      {id:uid(), nome:'EMEB Vereador Rozendo Ferreira de Souza', rede:'municipal'},
      {id:uid(), nome:'EMEBTI Altamirando de Araújo Miranda', rede:'municipal'},
      {id:uid(), nome:'EMCEB 14 De Agosto Chico Mendes', rede:'municipal'},
      {id:uid(), nome:'EMCEB Prof. Dersi Rodrigues De Almeida (Rio Vermelho)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Padre Dionisio Kuduavizcz (Cascata)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Fazenda Carimã', rede:'municipal'},
      {id:uid(), nome:'EMCEB São Domingos Sávio (Naboreiro)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Marajá', rede:'municipal'},
      {id:uid(), nome:'EMCEB Rui Barbosa', rede:'municipal'},
      {id:uid(), nome:'EIMEB Leosidio Fermau (Aldeia Tadarimana)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Humberto de Campos (Três Pontes)', rede:'municipal'},
      {id:uid(), nome:'EMEI Mateus Vinicius Braz', rede:'municipal'},
      {id:uid(), nome:'EMEI Selma Doho (Nova Galileia)', rede:'municipal'},
      {id:uid(), nome:'EMEI Elaine Aparecida De Oliveira Lopes', rede:'municipal'},
      {id:uid(), nome:'CMEI Ely Carlos Silva Nunes', rede:'municipal'},
      {id:uid(), nome:'UMEI Gabriel De Oliveira Dias', rede:'municipal'},
      {id:uid(), nome:'UMEI João De Paula Mendonça de Souza', rede:'municipal'},
      {id:uid(), nome:'CMEI Marcia Gleide Ribeiro Clara Souto', rede:'municipal'},
      {id:uid(), nome:'CMEI Monteiro Lobato', rede:'municipal'},
      {id:uid(), nome:'CMEI Natalia Maximo Lima', rede:'municipal'},
      {id:uid(), nome:'CMEI Anterina Miranda De Moraes', rede:'municipal'},
      {id:uid(), nome:'CMEI Augustim Alves De Oliveira (Rural)', rede:'municipal'},
      {id:uid(), nome:'CMEI Celina Fialho Bezerra', rede:'municipal'},
      {id:uid(), nome:'CMEI João Lopes Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Mãe Margarida', rede:'municipal'},
      {id:uid(), nome:'CMEI Widisney Aparecido Pereira Rodrigues', rede:'municipal'},
      {id:uid(), nome:'CMEI Professor Geraldo José De Oliveira', rede:'municipal'},
      {id:uid(), nome:'CMEI Professor Alessandro Gomes De Jesus', rede:'municipal'},
      {id:uid(), nome:'CMEI Jéssica Adriana Lima Ferreira', rede:'municipal'},
      {id:uid(), nome:'CMEI Jonas Nunes Cavalcante', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Ivan Santos Arruda', rede:'municipal'},
      {id:uid(), nome:'CMEI Leonese De Pinho Carvalho', rede:'municipal'},
      {id:uid(), nome:'CMEI Maria Amélia De Araújo', rede:'municipal'},
      {id:uid(), nome:'CMEI Jose Antonio De Oliveira', rede:'municipal'},
      {id:uid(), nome:'CMEI Magnolia Angelica Araujo', rede:'municipal'},
      {id:uid(), nome:'CMEITI Bruna Cristina Da Silva Santos', rede:'municipal'},
      {id:uid(), nome:'CMEI Hildegard Erika Bauchrowitz', rede:'municipal'},
      {id:uid(), nome:'CMEI Antonio Vanier De Oliveira', rede:'municipal'},
      {id:uid(), nome:'CMEI Joao Cesar Domingos Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Enézio Machado Vieira', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Liege dos Santos Pereira', rede:'municipal'},
      {id:uid(), nome:'CMEI Professor Giovanni Gomes Moreira', rede:'municipal'},
      {id:uid(), nome:'EMEI Rubens Alves de Souza', rede:'municipal'},
      {id:uid(), nome:'CMEI Iracy Pereira Da Conceição Araújo', rede:'municipal'},
      {id:uid(), nome:'UMEI Pequenos Brilhantes', rede:'municipal'},
      {id:uid(), nome:'UMEI Luiz Henrique Dias Bulhões', rede:'municipal'},
      {id:uid(), nome:'UMEI Charmene Rosa Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Agton Kayro Leite Dos Santos', rede:'municipal'},
      {id:uid(), nome:'UMEI José Dos Reis Sales', rede:'municipal'},
      {id:uid(), nome:'CMEI Joana Maria Dos Anjos Meireles', rede:'municipal'},
      {id:uid(), nome:'CMEI Maria Severina Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Vilma Moreira Dos Santos', rede:'municipal'},
      {id:uid(), nome:'CMEI Rita Maria Correia', rede:'municipal'},
      {id:uid(), nome:'CMEI Maria Das Graças Dos Santos', rede:'municipal'},
      {id:uid(), nome:'CMEI Cora Coralina', rede:'municipal'},
      {id:uid(), nome:'CMEI Arthur Araujo Lula Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEITI Carlos Alberto De Carvalho', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Wilse Arena da Costa', rede:'municipal'},
      {id:uid(), nome:'CMEITI Eng. Nafez Antonio Daud', rede:'municipal'},
      {id:uid(), nome:'CMEITI Maria de Souza Miranda', rede:'municipal'},
      {id:uid(), nome:'CMEITT Natalia Junqueira Botelho de Azevedo', rede:'municipal'},
      {id:uid(), nome:'CMEI Machado de Assis', rede:'municipal'},
      {id:uid(), nome:'EE 7 de Setembro', rede:'estadual'},
      {id:uid(), nome:'EE Adolfo Augusto de Moraes', rede:'estadual'},
      {id:uid(), nome:'EE Arlinda Pessoa Morbeck', rede:'estadual'},
      {id:uid(), nome:'EE Celestino Corrêa da Costa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Antônio José de Lima', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Bonifácio Sachetti', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Carlos Irigaray Filho', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Antônio Ferreira Sobrinho', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Carlos Hugueney', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral João Matheus Barbosa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral José Salmen Hanze', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Lucas Pacheco de Camargo', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Profª Stela Maris Valeriano da Silva', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Silvestre Gomes Jardim', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Treze de Maio', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Vinícius de Moraes', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Dez de Dezembro', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Dom Aquino Corrêa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Dr. Ytrio Corrêa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Francisca Barros de Carvalho', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Irmã Miguelina Corso', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Joaquim Nunes Rocha', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar José Moraes', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Ludovico Vieira Camargo', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Marechal Dutra', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Milton da Costa Ferreira', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Amélia de Oliveira Silva', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Edith Pereira Barbosa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Elizabeth de Freitas Magalhães', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Eunice Souza dos Santos', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Maria Elza Ferreira Inácio', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profº Domingos Aparecido dos Santos', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Ramiro Bernardo da Silva', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar São Pedro Apóstolo', rede:'estadual'},
      {id:uid(), nome:'EE Daniel Martins Moura', rede:'estadual'},
      {id:uid(), nome:'EE Dep. Oscar Soares', rede:'estadual'},
      {id:uid(), nome:'EE Dom Vunibaldo', rede:'estadual'},
      {id:uid(), nome:'EE Dona Maria de Lourdes Ribeiro Fragelli', rede:'estadual'},
      {id:uid(), nome:'EE Emanuel Pinheiro', rede:'estadual'},
      {id:uid(), nome:'EE José Rodrigues dos Santos', rede:'estadual'},
      {id:uid(), nome:'EE La Salle', rede:'estadual'},
      {id:uid(), nome:'EE Major Otávio Pitaluga', rede:'estadual'},
      {id:uid(), nome:'EE Maria Auxiliadora', rede:'estadual'},
      {id:uid(), nome:'EE Maria de Lima Cadide', rede:'estadual'},
      {id:uid(), nome:'EE Militar Dom Pedro II André Antônio Maggi', rede:'estadual'},
      {id:uid(), nome:'EE Militar Tiradentes Maj. PM Ernestino Veríssimo da Silva', rede:'estadual'},
      {id:uid(), nome:'EE Militar Tiradentes Modelo Santo Antônio', rede:'estadual'},
      {id:uid(), nome:'EE Onecidio Manoel de Resende', rede:'estadual'},
      {id:uid(), nome:'EE Pedro Ferreira', rede:'estadual'},
      {id:uid(), nome:'EE Pindorama', rede:'estadual'},
      {id:uid(), nome:'EE Pref. Artur Ramos', rede:'estadual'},
      {id:uid(), nome:'EE Rui Barbosa', rede:'estadual'},
      {id:uid(), nome:'EE Sagrado Coração de Jesus', rede:'estadual'},
      {id:uid(), nome:'EE Santa Elvira', rede:'estadual'},
      {id:uid(), nome:'EE Santa Teresinha', rede:'estadual'},
      {id:uid(), nome:'EE Santo Antônio', rede:'estadual'},
      {id:uid(), nome:'EE São Francisco', rede:'estadual'},
      {id:uid(), nome:'EE São José Operário', rede:'estadual'},
      {id:uid(), nome:'EE São Lourenço', rede:'estadual'},
      {id:uid(), nome:'EE XV de Outubro', rede:'estadual'}
    ],
  };
}
function currentUser(){ return appData.users.find(u=>u.id===session.userId) || null; }
function contarNotificacoesNaoLidas(){
  if(!appData) return 0;
  const user = currentUser();
  const key = 'maximus-last-seen-notif-' + (session.userId||'anon');
  const lastSeen = Number(localStorage.getItem(key) || 0);
  let total = (appData.notificacoes||[]).filter(n=> n.data > lastSeen).length;
  if(user && user.role==='desenvolvedor'){
    total += (appData.mensagensSuporte||[]).filter(m=> !m.resposta && !m.lida).length;
  } else if(user){
    total += (appData.mensagensSuporte||[]).filter(m=> m.usuarioId===user.id && m.resposta && m.dataResposta > lastSeen).length;
  }
  return total;
}
function contarMensagensGestorNaoLidas(){
  if(!appData) return 0;
  const user = currentUser();
  if(!user) return 0;
  if(user.role==='gestor'){
    return (appData.mensagensGestor||[]).filter(m=> m.deId===user.id && m.resposta && !m.lidaPeloAutor).length;
  }
  if(user.role==='professor'){
    return (appData.mensagensGestor||[]).filter(m=> m.paraId===user.id && !m.resposta && !m.lida).length;
  }
  return 0;
}
function marcarNotificacoesComoVistas(){
  if(!appData) return;
  const key = 'maximus-last-seen-notif-' + (session.userId||'anon');
  const datas = [
    ...(appData.notificacoes||[]).map(n=>n.data),
    ...(appData.mensagensSuporte||[]).filter(m=>m.resposta).map(m=>m.dataResposta),
  ];
  if(datas.length===0) return;
  const maisRecente = Math.max(...datas);
  localStorage.setItem(key, String(maisRecente));
}

function hideSplash(){
  const s = document.getElementById('splash');
  if(s){ s.style.opacity='0'; setTimeout(()=>s.remove(), 450); }
}

function migrateAppData(){
  if(!appData.users) appData.users = [];
  if(!appData.students) appData.students = [];
  if(!appData.entries) appData.entries = {};
  if(!appData.notificacoes) appData.notificacoes = [];
  if(!appData.mensagensSuporte) appData.mensagensSuporte = [];
  if(!appData.mensagensGestor) appData.mensagensGestor = [];
  if(!appData.calendarioBimestres) appData.calendarioBimestres = { 2026: [null, null, ['2026-07-22','2026-10-02'], null] };
  (appData.students||[]).forEach(s=>{ if(!Array.isArray(s.cids)) s.cids = s.cid ? [s.cid] : []; });
  if(!appData.iaConfig) appData.iaConfig = {provider:'claude', geminiKey:'', groqKey:'', anthropicKey:''};
  if(!appData.escolas || appData.escolas.length===0){
    appData.escolas = [
      {id:uid(), nome:'EMEB Prof. Evânia Rodrigues Da Silva (Caic)', rede:'municipal'},
      {id:uid(), nome:'EMEF Rosalino Antonio Da Silva', rede:'municipal'},
      {id:uid(), nome:'EMEF Mario De Andrade', rede:'municipal'},
      {id:uid(), nome:'EMEB Gleba Dom Bosco', rede:'municipal'},
      {id:uid(), nome:'EMEF Firmicio Alves Barreto', rede:'municipal'},
      {id:uid(), nome:'EMEF Melchiades Figueiredo Miranda', rede:'municipal'},
      {id:uid(), nome:'EMEF 1º De Maio', rede:'municipal'},
      {id:uid(), nome:'EMEB Celson Antônio De Carvalho', rede:'municipal'},
      {id:uid(), nome:'EMEF Maria Ursulina De Miranda', rede:'municipal'},
      {id:uid(), nome:'EMEB Terezinha Silva De Souza', rede:'municipal'},
      {id:uid(), nome:'EMEB Professor Carlos Pereira Barbosa', rede:'municipal'},
      {id:uid(), nome:'EMEBTI Prof. Virgilina de Melo Ferreira', rede:'municipal'},
      {id:uid(), nome:'EMEB Odorico Leocadio Da Rosa', rede:'municipal'},
      {id:uid(), nome:'EMEB Sebastiana Rodrigues de Souza', rede:'municipal'},
      {id:uid(), nome:'EMEB Dom Wunibaldo Talleur', rede:'municipal'},
      {id:uid(), nome:'EMEB Antônio Guimarães Balbino', rede:'municipal'},
      {id:uid(), nome:'EMEB Professora Renilda Silva Moraes', rede:'municipal'},
      {id:uid(), nome:'EMEF Alfredo De Castro Araujo', rede:'municipal'},
      {id:uid(), nome:'EMEF José Antônio Da Silva', rede:'municipal'},
      {id:uid(), nome:'EMEF Alcides Pereira Dos Santos', rede:'municipal'},
      {id:uid(), nome:'EMEB Aparecida De Sousa Vetorasso', rede:'municipal'},
      {id:uid(), nome:'EMEB Bernardo Venâncio De Carvalho', rede:'municipal'},
      {id:uid(), nome:'EMEF CPAC - São José', rede:'municipal'},
      {id:uid(), nome:'EMEF Frei Milton Marques Da Silva', rede:'municipal'},
      {id:uid(), nome:'EMEB Gisélio Da Nóbrega', rede:'municipal'},
      {id:uid(), nome:'EMEB Nossa Senhora Aparecida', rede:'municipal'},
      {id:uid(), nome:'EMEB Prof. Dulcineia Cascão Barbosa', rede:'municipal'},
      {id:uid(), nome:'EMEB Prof. Gildázia De Souza Pirozzi', rede:'municipal'},
      {id:uid(), nome:'EMEB Prefeito Fausto de Souza Farias', rede:'municipal'},
      {id:uid(), nome:'EMEB João Evangelista Porto Fernandes', rede:'municipal'},
      {id:uid(), nome:'EMEB Albino Saldanha Dantas', rede:'municipal'},
      {id:uid(), nome:'EMEB Padre João Paulo Nolli', rede:'municipal'},
      {id:uid(), nome:'EMEB Professora Maria Aparecida De Oliveira', rede:'municipal'},
      {id:uid(), nome:'EMEF Tancredo De Almeida Neves', rede:'municipal'},
      {id:uid(), nome:'EMEF Bonifacio Sachetti', rede:'municipal'},
      {id:uid(), nome:'EMEF Arão Gomes Bezerra', rede:'municipal'},
      {id:uid(), nome:'EMEF Daniel Paulista Campos', rede:'municipal'},
      {id:uid(), nome:'EMEF Edivaldo Zulliani Belo', rede:'municipal'},
      {id:uid(), nome:'EMEB Irmã Elza Giovanella', rede:'municipal'},
      {id:uid(), nome:'EMEB Princesa Isabel', rede:'municipal'},
      {id:uid(), nome:'EMEB Vereador Rozendo Ferreira de Souza', rede:'municipal'},
      {id:uid(), nome:'EMEBTI Altamirando de Araújo Miranda', rede:'municipal'},
      {id:uid(), nome:'EMCEB 14 De Agosto Chico Mendes', rede:'municipal'},
      {id:uid(), nome:'EMCEB Prof. Dersi Rodrigues De Almeida (Rio Vermelho)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Padre Dionisio Kuduavizcz (Cascata)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Fazenda Carimã', rede:'municipal'},
      {id:uid(), nome:'EMCEB São Domingos Sávio (Naboreiro)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Marajá', rede:'municipal'},
      {id:uid(), nome:'EMCEB Rui Barbosa', rede:'municipal'},
      {id:uid(), nome:'EIMEB Leosidio Fermau (Aldeia Tadarimana)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Humberto de Campos (Três Pontes)', rede:'municipal'},
      {id:uid(), nome:'EMEI Mateus Vinicius Braz', rede:'municipal'},
      {id:uid(), nome:'EMEI Selma Doho (Nova Galileia)', rede:'municipal'},
      {id:uid(), nome:'EMEI Elaine Aparecida De Oliveira Lopes', rede:'municipal'},
      {id:uid(), nome:'CMEI Ely Carlos Silva Nunes', rede:'municipal'},
      {id:uid(), nome:'UMEI Gabriel De Oliveira Dias', rede:'municipal'},
      {id:uid(), nome:'UMEI João De Paula Mendonça de Souza', rede:'municipal'},
      {id:uid(), nome:'CMEI Marcia Gleide Ribeiro Clara Souto', rede:'municipal'},
      {id:uid(), nome:'CMEI Monteiro Lobato', rede:'municipal'},
      {id:uid(), nome:'CMEI Natalia Maximo Lima', rede:'municipal'},
      {id:uid(), nome:'CMEI Anterina Miranda De Moraes', rede:'municipal'},
      {id:uid(), nome:'CMEI Augustim Alves De Oliveira (Rural)', rede:'municipal'},
      {id:uid(), nome:'CMEI Celina Fialho Bezerra', rede:'municipal'},
      {id:uid(), nome:'CMEI João Lopes Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Mãe Margarida', rede:'municipal'},
      {id:uid(), nome:'CMEI Widisney Aparecido Pereira Rodrigues', rede:'municipal'},
      {id:uid(), nome:'CMEI Professor Geraldo José De Oliveira', rede:'municipal'},
      {id:uid(), nome:'CMEI Professor Alessandro Gomes De Jesus', rede:'municipal'},
      {id:uid(), nome:'CMEI Jéssica Adriana Lima Ferreira', rede:'municipal'},
      {id:uid(), nome:'CMEI Jonas Nunes Cavalcante', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Ivan Santos Arruda', rede:'municipal'},
      {id:uid(), nome:'CMEI Leonese De Pinho Carvalho', rede:'municipal'},
      {id:uid(), nome:'CMEI Maria Amélia De Araújo', rede:'municipal'},
      {id:uid(), nome:'CMEI Jose Antonio De Oliveira', rede:'municipal'},
      {id:uid(), nome:'CMEI Magnolia Angelica Araujo', rede:'municipal'},
      {id:uid(), nome:'CMEITI Bruna Cristina Da Silva Santos', rede:'municipal'},
      {id:uid(), nome:'CMEI Hildegard Erika Bauchrowitz', rede:'municipal'},
      {id:uid(), nome:'CMEI Antonio Vanier De Oliveira', rede:'municipal'},
      {id:uid(), nome:'CMEI Joao Cesar Domingos Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Enézio Machado Vieira', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Liege dos Santos Pereira', rede:'municipal'},
      {id:uid(), nome:'CMEI Professor Giovanni Gomes Moreira', rede:'municipal'},
      {id:uid(), nome:'EMEI Rubens Alves de Souza', rede:'municipal'},
      {id:uid(), nome:'CMEI Iracy Pereira Da Conceição Araújo', rede:'municipal'},
      {id:uid(), nome:'UMEI Pequenos Brilhantes', rede:'municipal'},
      {id:uid(), nome:'UMEI Luiz Henrique Dias Bulhões', rede:'municipal'},
      {id:uid(), nome:'UMEI Charmene Rosa Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Agton Kayro Leite Dos Santos', rede:'municipal'},
      {id:uid(), nome:'UMEI José Dos Reis Sales', rede:'municipal'},
      {id:uid(), nome:'CMEI Joana Maria Dos Anjos Meireles', rede:'municipal'},
      {id:uid(), nome:'CMEI Maria Severina Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Vilma Moreira Dos Santos', rede:'municipal'},
      {id:uid(), nome:'CMEI Rita Maria Correia', rede:'municipal'},
      {id:uid(), nome:'CMEI Maria Das Graças Dos Santos', rede:'municipal'},
      {id:uid(), nome:'CMEI Cora Coralina', rede:'municipal'},
      {id:uid(), nome:'CMEI Arthur Araujo Lula Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEITI Carlos Alberto De Carvalho', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Wilse Arena da Costa', rede:'municipal'},
      {id:uid(), nome:'CMEITI Eng. Nafez Antonio Daud', rede:'municipal'},
      {id:uid(), nome:'CMEITI Maria de Souza Miranda', rede:'municipal'},
      {id:uid(), nome:'CMEITT Natalia Junqueira Botelho de Azevedo', rede:'municipal'},
      {id:uid(), nome:'CMEI Machado de Assis', rede:'municipal'},
      {id:uid(), nome:'EE 7 de Setembro', rede:'estadual'},
      {id:uid(), nome:'EE Adolfo Augusto de Moraes', rede:'estadual'},
      {id:uid(), nome:'EE Arlinda Pessoa Morbeck', rede:'estadual'},
      {id:uid(), nome:'EE Celestino Corrêa da Costa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Antônio José de Lima', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Bonifácio Sachetti', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Carlos Irigaray Filho', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Antônio Ferreira Sobrinho', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Carlos Hugueney', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral João Matheus Barbosa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral José Salmen Hanze', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Lucas Pacheco de Camargo', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Profª Stela Maris Valeriano da Silva', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Silvestre Gomes Jardim', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Treze de Maio', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar de Tempo Integral Vinícius de Moraes', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Dez de Dezembro', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Dom Aquino Corrêa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Dr. Ytrio Corrêa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Francisca Barros de Carvalho', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Irmã Miguelina Corso', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Joaquim Nunes Rocha', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar José Moraes', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Ludovico Vieira Camargo', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Marechal Dutra', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Milton da Costa Ferreira', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Amélia de Oliveira Silva', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Edith Pereira Barbosa', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Elizabeth de Freitas Magalhães', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Eunice Souza dos Santos', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profª Maria Elza Ferreira Inácio', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Profº Domingos Aparecido dos Santos', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar Ramiro Bernardo da Silva', rede:'estadual'},
      {id:uid(), nome:'EE Cívico-Militar São Pedro Apóstolo', rede:'estadual'},
      {id:uid(), nome:'EE Daniel Martins Moura', rede:'estadual'},
      {id:uid(), nome:'EE Dep. Oscar Soares', rede:'estadual'},
      {id:uid(), nome:'EE Dom Vunibaldo', rede:'estadual'},
      {id:uid(), nome:'EE Dona Maria de Lourdes Ribeiro Fragelli', rede:'estadual'},
      {id:uid(), nome:'EE Emanuel Pinheiro', rede:'estadual'},
      {id:uid(), nome:'EE José Rodrigues dos Santos', rede:'estadual'},
      {id:uid(), nome:'EE La Salle', rede:'estadual'},
      {id:uid(), nome:'EE Major Otávio Pitaluga', rede:'estadual'},
      {id:uid(), nome:'EE Maria Auxiliadora', rede:'estadual'},
      {id:uid(), nome:'EE Maria de Lima Cadide', rede:'estadual'},
      {id:uid(), nome:'EE Militar Dom Pedro II André Antônio Maggi', rede:'estadual'},
      {id:uid(), nome:'EE Militar Tiradentes Maj. PM Ernestino Veríssimo da Silva', rede:'estadual'},
      {id:uid(), nome:'EE Militar Tiradentes Modelo Santo Antônio', rede:'estadual'},
      {id:uid(), nome:'EE Onecidio Manoel de Resende', rede:'estadual'},
      {id:uid(), nome:'EE Pedro Ferreira', rede:'estadual'},
      {id:uid(), nome:'EE Pindorama', rede:'estadual'},
      {id:uid(), nome:'EE Pref. Artur Ramos', rede:'estadual'},
      {id:uid(), nome:'EE Rui Barbosa', rede:'estadual'},
      {id:uid(), nome:'EE Sagrado Coração de Jesus', rede:'estadual'},
      {id:uid(), nome:'EE Santa Elvira', rede:'estadual'},
      {id:uid(), nome:'EE Santa Teresinha', rede:'estadual'},
      {id:uid(), nome:'EE Santo Antônio', rede:'estadual'},
      {id:uid(), nome:'EE São Francisco', rede:'estadual'},
      {id:uid(), nome:'EE São José Operário', rede:'estadual'},
      {id:uid(), nome:'EE São Lourenço', rede:'estadual'},
      {id:uid(), nome:'EE XV de Outubro', rede:'estadual'}
    ];
  }

  // Migração única: troca a antiga escola municipal isolada pela lista
  // completa das 102 unidades municipais de Rondonópolis (fundamental
  // urbano/rural + educação infantil), preservando os vínculos já
  // existentes (usuários e alunos continuam apontando pro mesmo nome,
  // com a grafia oficial corrigida).
  if(!appData._migMunicipais102){
    const NOME_ANTIGO = 'EMEB Prefeito Fausto de Sousa Faria';
    const NOME_NOVO = 'EMEB Prefeito Fausto de Souza Farias';
    const municipaisNovas = [
      {id:uid(), nome:'EMEB Prof. Evânia Rodrigues Da Silva (Caic)', rede:'municipal'},
      {id:uid(), nome:'EMEF Rosalino Antonio Da Silva', rede:'municipal'},
      {id:uid(), nome:'EMEF Mario De Andrade', rede:'municipal'},
      {id:uid(), nome:'EMEB Gleba Dom Bosco', rede:'municipal'},
      {id:uid(), nome:'EMEF Firmicio Alves Barreto', rede:'municipal'},
      {id:uid(), nome:'EMEF Melchiades Figueiredo Miranda', rede:'municipal'},
      {id:uid(), nome:'EMEF 1º De Maio', rede:'municipal'},
      {id:uid(), nome:'EMEB Celson Antônio De Carvalho', rede:'municipal'},
      {id:uid(), nome:'EMEF Maria Ursulina De Miranda', rede:'municipal'},
      {id:uid(), nome:'EMEB Terezinha Silva De Souza', rede:'municipal'},
      {id:uid(), nome:'EMEB Professor Carlos Pereira Barbosa', rede:'municipal'},
      {id:uid(), nome:'EMEBTI Prof. Virgilina de Melo Ferreira', rede:'municipal'},
      {id:uid(), nome:'EMEB Odorico Leocadio Da Rosa', rede:'municipal'},
      {id:uid(), nome:'EMEB Sebastiana Rodrigues de Souza', rede:'municipal'},
      {id:uid(), nome:'EMEB Dom Wunibaldo Talleur', rede:'municipal'},
      {id:uid(), nome:'EMEB Antônio Guimarães Balbino', rede:'municipal'},
      {id:uid(), nome:'EMEB Professora Renilda Silva Moraes', rede:'municipal'},
      {id:uid(), nome:'EMEF Alfredo De Castro Araujo', rede:'municipal'},
      {id:uid(), nome:'EMEF José Antônio Da Silva', rede:'municipal'},
      {id:uid(), nome:'EMEF Alcides Pereira Dos Santos', rede:'municipal'},
      {id:uid(), nome:'EMEB Aparecida De Sousa Vetorasso', rede:'municipal'},
      {id:uid(), nome:'EMEB Bernardo Venâncio De Carvalho', rede:'municipal'},
      {id:uid(), nome:'EMEF CPAC - São José', rede:'municipal'},
      {id:uid(), nome:'EMEF Frei Milton Marques Da Silva', rede:'municipal'},
      {id:uid(), nome:'EMEB Gisélio Da Nóbrega', rede:'municipal'},
      {id:uid(), nome:'EMEB Nossa Senhora Aparecida', rede:'municipal'},
      {id:uid(), nome:'EMEB Prof. Dulcineia Cascão Barbosa', rede:'municipal'},
      {id:uid(), nome:'EMEB Prof. Gildázia De Souza Pirozzi', rede:'municipal'},
      {id:uid(), nome:'EMEB Prefeito Fausto de Souza Farias', rede:'municipal'},
      {id:uid(), nome:'EMEB João Evangelista Porto Fernandes', rede:'municipal'},
      {id:uid(), nome:'EMEB Albino Saldanha Dantas', rede:'municipal'},
      {id:uid(), nome:'EMEB Padre João Paulo Nolli', rede:'municipal'},
      {id:uid(), nome:'EMEB Professora Maria Aparecida De Oliveira', rede:'municipal'},
      {id:uid(), nome:'EMEF Tancredo De Almeida Neves', rede:'municipal'},
      {id:uid(), nome:'EMEF Bonifacio Sachetti', rede:'municipal'},
      {id:uid(), nome:'EMEF Arão Gomes Bezerra', rede:'municipal'},
      {id:uid(), nome:'EMEF Daniel Paulista Campos', rede:'municipal'},
      {id:uid(), nome:'EMEF Edivaldo Zulliani Belo', rede:'municipal'},
      {id:uid(), nome:'EMEB Irmã Elza Giovanella', rede:'municipal'},
      {id:uid(), nome:'EMEB Princesa Isabel', rede:'municipal'},
      {id:uid(), nome:'EMEB Vereador Rozendo Ferreira de Souza', rede:'municipal'},
      {id:uid(), nome:'EMEBTI Altamirando de Araújo Miranda', rede:'municipal'},
      {id:uid(), nome:'EMCEB 14 De Agosto Chico Mendes', rede:'municipal'},
      {id:uid(), nome:'EMCEB Prof. Dersi Rodrigues De Almeida (Rio Vermelho)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Padre Dionisio Kuduavizcz (Cascata)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Fazenda Carimã', rede:'municipal'},
      {id:uid(), nome:'EMCEB São Domingos Sávio (Naboreiro)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Marajá', rede:'municipal'},
      {id:uid(), nome:'EMCEB Rui Barbosa', rede:'municipal'},
      {id:uid(), nome:'EIMEB Leosidio Fermau (Aldeia Tadarimana)', rede:'municipal'},
      {id:uid(), nome:'EMCEB Humberto de Campos (Três Pontes)', rede:'municipal'},
      {id:uid(), nome:'EMEI Mateus Vinicius Braz', rede:'municipal'},
      {id:uid(), nome:'EMEI Selma Doho (Nova Galileia)', rede:'municipal'},
      {id:uid(), nome:'EMEI Elaine Aparecida De Oliveira Lopes', rede:'municipal'},
      {id:uid(), nome:'CMEI Ely Carlos Silva Nunes', rede:'municipal'},
      {id:uid(), nome:'UMEI Gabriel De Oliveira Dias', rede:'municipal'},
      {id:uid(), nome:'UMEI João De Paula Mendonça de Souza', rede:'municipal'},
      {id:uid(), nome:'CMEI Marcia Gleide Ribeiro Clara Souto', rede:'municipal'},
      {id:uid(), nome:'CMEI Monteiro Lobato', rede:'municipal'},
      {id:uid(), nome:'CMEI Natalia Maximo Lima', rede:'municipal'},
      {id:uid(), nome:'CMEI Anterina Miranda De Moraes', rede:'municipal'},
      {id:uid(), nome:'CMEI Augustim Alves De Oliveira (Rural)', rede:'municipal'},
      {id:uid(), nome:'CMEI Celina Fialho Bezerra', rede:'municipal'},
      {id:uid(), nome:'CMEI João Lopes Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Mãe Margarida', rede:'municipal'},
      {id:uid(), nome:'CMEI Widisney Aparecido Pereira Rodrigues', rede:'municipal'},
      {id:uid(), nome:'CMEI Professor Geraldo José De Oliveira', rede:'municipal'},
      {id:uid(), nome:'CMEI Professor Alessandro Gomes De Jesus', rede:'municipal'},
      {id:uid(), nome:'CMEI Jéssica Adriana Lima Ferreira', rede:'municipal'},
      {id:uid(), nome:'CMEI Jonas Nunes Cavalcante', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Ivan Santos Arruda', rede:'municipal'},
      {id:uid(), nome:'CMEI Leonese De Pinho Carvalho', rede:'municipal'},
      {id:uid(), nome:'CMEI Maria Amélia De Araújo', rede:'municipal'},
      {id:uid(), nome:'CMEI Jose Antonio De Oliveira', rede:'municipal'},
      {id:uid(), nome:'CMEI Magnolia Angelica Araujo', rede:'municipal'},
      {id:uid(), nome:'CMEITI Bruna Cristina Da Silva Santos', rede:'municipal'},
      {id:uid(), nome:'CMEI Hildegard Erika Bauchrowitz', rede:'municipal'},
      {id:uid(), nome:'CMEI Antonio Vanier De Oliveira', rede:'municipal'},
      {id:uid(), nome:'CMEI Joao Cesar Domingos Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Enézio Machado Vieira', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Liege dos Santos Pereira', rede:'municipal'},
      {id:uid(), nome:'CMEI Professor Giovanni Gomes Moreira', rede:'municipal'},
      {id:uid(), nome:'EMEI Rubens Alves de Souza', rede:'municipal'},
      {id:uid(), nome:'CMEI Iracy Pereira Da Conceição Araújo', rede:'municipal'},
      {id:uid(), nome:'UMEI Pequenos Brilhantes', rede:'municipal'},
      {id:uid(), nome:'UMEI Luiz Henrique Dias Bulhões', rede:'municipal'},
      {id:uid(), nome:'UMEI Charmene Rosa Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Agton Kayro Leite Dos Santos', rede:'municipal'},
      {id:uid(), nome:'UMEI José Dos Reis Sales', rede:'municipal'},
      {id:uid(), nome:'CMEI Joana Maria Dos Anjos Meireles', rede:'municipal'},
      {id:uid(), nome:'CMEI Maria Severina Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Vilma Moreira Dos Santos', rede:'municipal'},
      {id:uid(), nome:'CMEI Rita Maria Correia', rede:'municipal'},
      {id:uid(), nome:'CMEI Maria Das Graças Dos Santos', rede:'municipal'},
      {id:uid(), nome:'CMEI Cora Coralina', rede:'municipal'},
      {id:uid(), nome:'CMEI Arthur Araujo Lula Da Silva', rede:'municipal'},
      {id:uid(), nome:'CMEITI Carlos Alberto De Carvalho', rede:'municipal'},
      {id:uid(), nome:'CMEI Professora Wilse Arena da Costa', rede:'municipal'},
      {id:uid(), nome:'CMEITI Eng. Nafez Antonio Daud', rede:'municipal'},
      {id:uid(), nome:'CMEITI Maria de Souza Miranda', rede:'municipal'},
      {id:uid(), nome:'CMEITT Natalia Junqueira Botelho de Azevedo', rede:'municipal'},
      {id:uid(), nome:'CMEI Machado de Assis', rede:'municipal'},
    ];
    // Remove escolas municipais antigas, adiciona as novas 102, preserva estaduais
    appData.escolas = appData.escolas.filter(e => e.rede !== 'municipal').concat(municipaisNovas);
    // Corrige referências existentes (usuários e alunos) pro nome oficial novo
    appData.users.forEach(u=>{ if(u.escola===NOME_ANTIGO) u.escola = NOME_NOVO; });
    appData.students.forEach(s=>{ if(s.escola===NOME_ANTIGO) s.escola = NOME_NOVO; });
    appData._migMunicipais102 = true;
  }
}

let firstLoadDone = false;

async function restaurarSessaoViaAuth(){}

const pausa = ms => new Promise(r=>setTimeout(r, ms));
const ateQue = (p, ms) => Promise.race([p, pausa(ms).then(()=>{ throw new Error('demora'); })]);
/* pergunta ao banco por um caminho à parte, só para saber se ele responde */
async function sondarBanco(fbUser){
  try{
    const tk = await ateQue(fbUser.getIdToken(), 6000);
    const r = await ateQue(fetch(`https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/users/${encodeURIComponent(fbUser.uid)}?mask.fieldPaths=status`, {headers:{Authorization:'Bearer '+tk}, cache:'no-store'}), 8000);
    return r.status;
  }catch(e){ return 0; }
}
/* Espera os dados. Se o banco responde mas a conexão do aplicativo não anda, troca para a conexão simples. */
async function sincronizarTudo(fbUser){
  let pronto = false;
  const dados = abrirDados(fbUser).then(()=>{ pronto = true; });
  const vigia = (async ()=>{
    await pausa(5000);
    if(pronto) return;
    if(!navigator.onLine){ motivoAbertura('Sem internet, e este aparelho ainda não tem os dados guardados. Conecte e tente de novo.'); return; }
    while(organizando) await pausa(500);
    await pausa(1000);
    if(pronto) return;
    const st = await sondarBanco(fbUser);
    if(pronto) return;
    if(st === 429){ motivoAbertura('O limite grátis de hoje do banco de dados acabou. Não é a sua internet. Volta a funcionar a partir das 4h da manhã.'); return; }
    if(st === 401 || st === 403){ motivoAbertura('O banco não autorizou esta conta. Mande um print desta tela. Código ' + st + '.'); return; }
    if(st !== 200){ await pausa(6000); if(!pronto) motivoAbertura('O banco de dados não respondeu. Confira a internet e tente de novo. Código ' + st + '.'); return; }
    await pausa(3000);
    if(pronto) return;
    if(MODO_SIMPLES){ motivoAbertura('O banco responde, mas os dados não chegaram. Tente de novo. Se continuar, mande um print desta tela. Código C2.'); return; }
    try{ localStorage.setItem('maximus:conexao', 'simples'); if(localStorage.getItem('maximus:conexao') !== 'simples') return; }catch(e){ return; }
    location.reload();
  })();
  vigia.catch(()=>{});
  try{ await dados; }catch(e){ console.error(e); motivoAbertura('Não consegui preparar os dados. Confira a internet e tente de novo.'); await new Promise(()=>{}); }
  fechaMotivo();
}

let usersCache = [];
/* ============ dados separados por conta ============
   cadernos/{conta}         alunos, registros e mensagens de cada professor
   cadernos/{conta}/fotos   fotos dos alunos e dos registros
   meta/publico             escolas, calendário e avisos (só o administrador muda)
   chaves/{conta}           chave de IA de cada pessoa: nem o administrador vê a dos outros
   kv/...                   banco antigo, guardado como cópia de segurança */
const idOk = x => typeof x==='string' && /^[A-Za-z0-9_-]{1,128}$/.test(x);
const PUBLICO = ['escolas','calendarioBimestres','notificacoes','_migMunicipais102'];
let partes = null;      // o que veio do banco
let base = {};          // como cada documento estava na última leitura ou gravação
let bruto = {};         // último texto recebido ou enviado, para não redesenhar à toa
let escutas = [];
let organizando = false;
let avisoAcesso = '';
const contaValida = u => !!u && (!u.status || u.status==='ativo') && !(u.pagamentoExpira && Date.now() > u.pagamentoExpira);

function fecharSync(){ escutas.forEach(f=>f()); escutas = []; partes = null; base = {}; bruto = {}; usersCache = []; clearTimeout(saveTimer); saveTimer = null; }

function escutar(ref, aoChegar){
  return new Promise(ok=>{
    let vivo = true, sair = null, espera = null;
    const ligar = ()=>{
      sair = onSnapshot(ref, {includeMetadataChanges:true}, s=>{
        const vazio = s.docs ? s.empty : !s.exists();
        if(vazio && s.metadata.fromCache) return; // sem internet, "vazio" não quer dizer que não existe
        aoChegar(s); ok(true);
      }, err=>{
        console.error('Banco:', err.code);
        if(err.code==='permission-denied') ok(false);
        if(vivo) espera = setTimeout(()=> vivo && ligar(), 5000);
      });
    };
    ligar();
    escutas.push(()=>{ vivo=false; clearTimeout(espera); if(sair) sair(); ok(false); });
  });
}
const lerTexto = s => { try{ return s.exists() ? JSON.parse(s.data().value) : null; }catch(e){ return null; } };

/* Junta os documentos na forma que as telas usam. */
function montar(p){
  const n = emptyData();
  Object.assign(n, p.pub||{});
  n.students=[]; n.entries={}; n.mensagensSuporte=[]; n.mensagensGestor=[];
  if(p.ia) n.iaConfig = p.ia;
  Object.entries(p.cad).forEach(([dono,c])=>{
    (c.students||[]).forEach(s=>{
      if(!s || !idOk(s.id) || n.entries[s.id]) return;
      n.students.push({...s, criadoPor:dono});
      n.entries[s.id] = ((c.entries||{})[s.id]||[]).filter(e=> e && idOk(e.id));
    });
    n.mensagensSuporte.push(...(c.mensagensSuporte||[]).filter(m=> m && idOk(m.id)));
    n.mensagensGestor.push(...(c.mensagensGestor||[]).filter(m=> m && idOk(m.id)));
  });
  return n;
}
/* O caminho inverso: separa os dados das telas em um documento por conta. */
function repartir(d, p){
  const r = {}, caixa = k => r[k] || (r[k] = {students:[], entries:{}, mensagensSuporte:[], mensagensGestor:[]});
  const dono = x => p.admin && idOk(x) ? x : p.uid;
  if(!p.admin) caixa(p.uid);
  Object.keys(p.cad).forEach(caixa);
  (d.students||[]).forEach(s=>{ const c=caixa(dono(s.criadoPor)); c.students.push(s); c.entries[s.id]=(d.entries||{})[s.id]||[]; });
  (d.mensagensSuporte||[]).forEach(m=> caixa(dono(m.usuarioId)).mensagensSuporte.push(m));
  (d.mensagensGestor||[]).forEach(m=> caixa(dono(m.paraId)).mensagensGestor.push(m));
  const docs = {};
  Object.entries(r).forEach(([k,v])=> docs['cadernos/'+k] = JSON.stringify(v));
  if(p.admin) docs['meta/publico'] = JSON.stringify(Object.fromEntries(PUBLICO.filter(k=>k in d).map(k=>[k,d[k]])));
  docs['chaves/'+p.uid] = JSON.stringify(d.iaConfig||{});
  return docs;
}
function remontar(desenhar){
  if(!partes || saveTimer) return; // há algo digitado esperando para salvar
  appData = montar(partes);
  migrateAppData();
  appData.users = usersCache;
  base = repartir(appData, partes);
  saveStatus = 'ok';
  if(desenhar) renderSync();
}
async function gravarPartes(){
  if(!partes) throw new Error('sem acesso');
  const novo = repartir(appData, partes), antes = base, lote = writeBatch(db);
  const mudou = Object.keys(novo).filter(k=> novo[k]!==antes[k]);
  if(!mudou.length) return;
  mudou.forEach(k=>{ bruto[k]=novo[k]; if(k.startsWith('cadernos/')) partes.cad[k.slice(9)]=JSON.parse(novo[k]); lote.set(doc(db,k), {value:novo[k], updatedAt:Date.now()}); });
  partes.ia = JSON.parse(novo['chaves/'+partes.uid]);
  if(partes.admin) partes.pub = JSON.parse(novo['meta/publico']);
  base = {...antes, ...novo};
  try{ await lote.commit(); }
  catch(e){ mudou.forEach(k=>{ base[k]=antes[k]; }); throw e; }
}

/* fotos */
const donoDe = alunoId => { const s=(appData.students||[]).find(x=>x.id===alunoId); return (s && idOk(s.criadoPor) && s.criadoPor) || (partes && partes.uid); };
const donoDoRegistro = id => donoDe(Object.keys(appData.entries||{}).find(k=> (appData.entries[k]||[]).some(e=>e.id===id)));
const refFoto = (dono, nome) => doc(db, 'cadernos', dono, 'fotos', nome);
const fotoSegura = x => typeof x==='string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x);
const nomesFotos = s => ['aluno-'+s.id, ...((appData.entries||{})[s.id]||[]).filter(e=>e.fotosCount).map(e=>'dia-'+e.id)];
async function mudarFotosDeDono(aluno, de, para){
  if(!db || de===para) return;
  for(const n of nomesFotos(aluno)){
    const s = await getDoc(refFoto(de,n)); if(!s.exists()) continue;
    await setDoc(refFoto(para,n), s.data()); await deleteDoc(refFoto(de,n));
  }
}
function apagarFotos(dono, nomes){ if(db) nomes.forEach(n=> deleteDoc(refFoto(dono,n)).catch(()=>{})); }

/* Uma única vez, na conta do administrador: copia o banco antigo para os compartimentos. O antigo não é alterado. */
async function organizarBancoAntigo(uid){
  const marca = doc(db,'meta','compartimentos'), m = await getDoc(marca);
  if(m.exists()) return;
  if(m.metadata.fromCache) throw new Error('sem internet');
  organizando = true;
  try{
    const antigo = await getDoc(doc(db,'kv',STORAGE_KEY));
    if(antigo.metadata.fromCache) throw new Error('sem internet');
    const p = {uid, admin:true, cad:{}, pub:null, ia:null};
    appData = antigo.exists() && antigo.data().value ? JSON.parse(antigo.data().value) : emptyData();
    migrateAppData();
    // id repetido ou fora do padrão ganha um novo, sem perder o registro
    const vistos = new Set();
    const troca = [];
    appData.students.forEach(s=>{
      const velho = s.id;
      if(!idOk(velho) || vistos.has(velho)){ s.id = uid2(); if(!vistos.has(velho)) appData.entries[s.id] = appData.entries[velho]||[]; troca.push([s.id, velho]); }
      vistos.add(s.id);
      (appData.entries[s.id]||[]).forEach(e=>{ if(!idOk(e.id)){ const v=e.id; e.id=uid2(); troca.push([e.id, v]); } });
    });
    [...(appData.mensagensSuporte||[]), ...(appData.mensagensGestor||[])].forEach(x=>{ if(!idOk(x.id)) x.id = uid2(); });
    const idAntigo = Object.fromEntries(troca);
    const copiar = async (de, dono, nome)=>{
      const s = await getDoc(doc(db,'kv',de));
      if(s.exists() && typeof s.data().value==='string') await setDoc(refFoto(dono,nome), {value:s.data().value, updatedAt:Date.now()});
    };
    for(const s of appData.students){
      const dono = idOk(s.criadoPor) ? s.criadoPor : uid;
      if(s.hasPhoto!==false) await copiar('foto:'+(idAntigo[s.id]||s.id), dono, 'aluno-'+s.id);
      for(const e of (appData.entries[s.id]||[])) if(e.fotosCount) await copiar('fotos:'+(idAntigo[e.id]||e.id), dono, 'dia-'+e.id);
    }
    const docs = repartir(appData, p), lote = writeBatch(db);
    Object.entries(docs).forEach(([k,v])=> lote.set(doc(db,k), {value:v, updatedAt:Date.now()}));
    lote.set(marca, {quando:Date.now(), alunos:appData.students.length});
    await lote.commit();
  } finally { organizando = false; }
}
const uid2 = () => uid();
/* A chave de IA ficava em um lugar que as contas aprovadas liam. Vai para o cofre do administrador e some de lá. */
async function guardarChaveAntiga(uid){
  const velha = doc(db,'meta','ia'), v = await getDoc(velha);
  if(!v.exists()) return;
  const minha = doc(db,'chaves',uid), m = await getDoc(minha), lote = writeBatch(db);
  if(!m.exists()) lote.set(minha, {value:v.data().value, updatedAt:Date.now()});
  lote.delete(velha);
  await lote.commit();
}

async function abrirDados(fb){
  fecharSync(); avisoAcesso = '';
  try{ await ateQue(fb.getIdToken(true), 4000); }catch(e){}
  let eu = null;
  const vazio = ()=>{ appData = emptyData(); migrateAppData(); appData.users = usersCache; };
  await escutar(doc(db,'users',fb.uid), s=>{
    eu = s.exists() ? s.data() : null;
    if(!partes || !partes.admin) usersCache = eu ? [eu] : [];
    if(appData) appData.users = usersCache;
    if(session.userId===fb.uid && !contaValida(eu)) sairDaConta(true); // acesso retirado com o aplicativo aberto
  });
  usersCache = eu ? [eu] : [];
  vazio();
  if(!contaValida(eu)) return;
  const admin = eu.role==='desenvolvedor';
  if(admin){ await organizarBancoAntigo(fb.uid); await guardarChaveAntiga(fb.uid); }
  const p = partes = {uid:fb.uid, admin, cad:{}, pub:null, ia:null};
  let pronto = false;
  const chegou = (k, s, guarda)=>{
    const t = s.exists() ? s.data().value : '';
    if(bruto[k]===t) return; bruto[k]=t; guarda(lerTexto(s)); if(pronto) remontar(true);
  };
  await Promise.all([
    admin && escutar(collection(db,'users'), s=>{ usersCache = s.docs.map(d=>d.data()).filter(u=>idOk(u.id)); appData.users = usersCache; if(pronto && !s.metadata.hasPendingWrites) renderSync(); }),
    admin ? escutar(collection(db,'cadernos'), s=>{
        let novo = false;
        s.docs.forEach(d=>{ const k='cadernos/'+d.id, t=d.data().value; if(bruto[k]!==t){ bruto[k]=t; p.cad[d.id]=lerTexto(d)||{}; novo=true; } });
        if(novo && pronto) remontar(true);
      })
      : escutar(doc(db,'cadernos',fb.uid), s=> chegou('cadernos/'+fb.uid, s, v=>{ p.cad[fb.uid]=v||{}; })),
    escutar(doc(db,'meta','publico'), s=> chegou('meta/publico', s, v=>{ p.pub=v; })),
    escutar(doc(db,'chaves',fb.uid), s=> chegou('chaves/'+fb.uid, s, v=>{ p.ia=v; })),
  ]);
  if(partes!==p) return;
  if(!p.pub){
    avisoAcesso = 'O aplicativo está terminando uma atualização de segurança. Peça ao administrador para abrir o aplicativo uma vez e tente de novo.';
    fecharSync(); usersCache = [eu]; appData.users = usersCache; return;
  }
  pronto = true;
  remontar(false);
}

/* Sai e apaga do aparelho a cópia local dos dados dos alunos. */
let saindo = false;
async function sairDaConta(semSalvar){
  if(saindo) return; saindo = true;
  if(!semSalvar && partes){
    try{ clearTimeout(saveTimer); saveTimer=null; await ateQue(gravarPartes().then(()=>waitForPendingWrites(db)), 6000); }
    catch(e){ if(!confirm('A última alteração ainda não foi salva, talvez por falta de internet. Sair mesmo assim e perder essa alteração?')){ saindo = false; persist(); return; } }
  }
  fecharSync(); session.userId = null; appData = emptyData();
  if(auth) await signOut(auth).catch(()=>{});
  if(db){ try{ await terminate(db); await clearIndexedDbPersistence(db); }catch(e){} }
  location.reload();
}

aplicarTema(temaAtual());
async function initApp(){
  window.etapaAbertura = 'B';
  const minWait = new Promise(r=>setTimeout(r, 550));
  appData = emptyData();
  migrateAppData();

  if(HAS_CLAUDE_STORAGE || !db){
    // one-time load: Claude preview storage, or Firestore unavailable (fell back to localStorage)
    try{
      const res = await store.get(STORAGE_KEY);
      appData = res && res.value ? JSON.parse(res.value) : emptyData();
      migrateAppData();
      saveStatus = 'ok';
    }catch(e){
      appData = emptyData();
      migrateAppData();
      saveStatus = 'ok';
    }
    await restaurarSessaoViaAuth();
    await minWait;
    render();
    hideSplash();
    return;
  }

  // Real Firebase path: our security rules now require a signed-in user to read
  // anything, so we check the auth state FIRST (this doesn't touch Firestore —
  // it just reads Firebase Auth's own locally persisted session) and only
  // attempt to read the protected data once we know we're authenticated.
  // Until then, the login/signup screens run on the safe placeholder from
  // emptyData() (which already has the seeded school list built in).
  const fbUser = await new Promise(resolve=>{
    if(!auth){ resolve(null); return; }
    const unsub = onAuthStateChanged(auth, (u)=>{ unsub(); resolve(u); });
  });

  window.etapaAbertura = 'C';
  if(fbUser){
    await sincronizarTudo(fbUser);
    /* sem a lista de contas não dá para dizer que a pessoa não tem acesso: avisa, em vez de desconectar */
    if(avisoAcesso){ motivoAbertura(avisoAcesso); return; }
    const user = appData.users.find(u=>u.id===fbUser.uid);
    if(contaValida(user)){ session.userId = user.id; }
    else { fecharSync(); await signOut(auth).catch(()=>{}); }
  }

  await minWait;
  render();
  hideSplash();
}

let saveTimer=null;
async function salvarAgora(){
  clearTimeout(saveTimer); saveTimer = null;
  saveStatus='saving'; renderStatusLine();
  try{
    if(db) await gravarPartes();
    else { const {users, ...resto} = appData; await store.set(STORAGE_KEY, JSON.stringify(resto)); }
    saveStatus='ok';
  }catch(e){ console.error('Gravação:', e.code||e.message); saveStatus='offline'; }
  renderStatusLine();
}
function persist(){
  saveStatus='saving';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(salvarAgora, 200);
}
const persistImmediate = salvarAgora;
/* Chegou dado novo do servidor. Se a pessoa está com um formulário aberto ou
   escrevendo um relatório, a tela espera, para não apagar o que ela digitou. */
let renderPendente = false;
function renderSync(){
  const ocupado = document.getElementById('modal-root').innerHTML.trim() || (session.userId && ['pei','pedagogico'].includes(uiState.view));
  if(ocupado){ renderPendente = true; return; }
  withFocusPreserved(()=> render());
}
new MutationObserver(()=>{
  if(renderPendente && !document.getElementById('modal-root').innerHTML.trim() && !['pei','pedagogico'].includes(uiState.view)) renderSync();
}).observe(document.getElementById('modal-root'), {childList:true});
function renderStatusLine(){
  const el = document.getElementById('status-line');
  if(!el) return;
  el.textContent = saveStatus==='saving' ? 'Salvando…' : (saveStatus==='offline' ? '⚠ Não salvou. Não feche o app e confira a internet' : '● Sincronizado');
}

/* ============ dispatcher ============ */
const root = document.getElementById('root');
function render(){
  document.getElementById('modal-root').innerHTML = '';
  if(!appData){ root.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100vh;color:var(--gold-deep);">Carregando…</div>`; return; }
  if(!session.userId){ renderAuthScreen(); return; }
  renderApp();
}

/* ============ AUTH SCREENS ============ */
function authShell(innerHtml){
  root.innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card">
        <div class="auth-logo">
          <img src="./icone-louro-512.png" alt="Máximus Caderno de Campo">
          <div class="serif" style="font-size:19px;font-weight:700;color:var(--titulo);letter-spacing:1px;">MÁXIMUS</div>
          <div style="font-size:9px;color:var(--dim);letter-spacing:2px;text-transform:uppercase;">Assessoria Acadêmica</div>
        </div>
        ${innerHtml}
      </div>
    </div>
  `;
}

function renderAuthScreen(){
  if(authScreen==='login') return renderLoginScreen();
  if(authScreen==='signup-role') return renderSignupRoleChoice();
  if(authScreen==='signup') return renderSignupScreen();
  if(authScreen==='signup-pending') return renderSignupPending();
  if(authScreen==='forgot') return renderForgotScreen();
  renderLoginScreen();
}

function roleTabsHTML(current){
  const tabs = [['professor','Professor/Auxiliar'],['desenvolvedor','Administrador']];
  return `<div class="role-tabs">${tabs.map(([k,l])=>`<button type="button" class="role-tab ${current===k?'active':''}" data-role-tab="${k}">${l}</button>`).join('')}</div>`;
}

function renderLoginScreen(){
  const role = authTemp.loginRole || 'professor';
  const remembered = localStorage.getItem('maximus-remember-id-'+role) || '';
  authShell(`
    <div class="serif" style="text-align:center;font-size:17px;margin-bottom:14px;">Caderno de Campo</div>
    ${authTemp.error?`<div class="auth-error">${esc(authTemp.error)}</div>`:''}
    ${authTemp.info?`<div class="auth-info">${esc(authTemp.info)}</div>`:''}
    <div class="auth-info">Nenhuma conta cadastrada ainda? Crie sua primeira conta.</div>
    ${roleTabsHTML(role)}
    <div style="display:flex;flex-direction:column;gap:12px;">
      <label class="field"><span>E-mail</span><input id="li-id" value="${esc(remembered)}" placeholder="voce@email.com" autocomplete="username" type="email"></label>
      ${pwField('li-pw','Senha','')}
    </div>
    <label style="display:flex; align-items:center; gap:8px; font-size:12.5px; margin-top:12px;">
      <input type="checkbox" id="li-remember" style="width:auto;" ${remembered?'checked':''}>
      <span>Lembrar meu usuário neste aparelho</span>
    </label>
    <button class="btn btn-gold" id="btn-login" style="width:100%;padding:11px 0;margin-top:16px;">Entrar</button>
    <div style="display:flex;justify-content:space-between;margin-top:14px;">
      <button class="auth-link" id="lnk-signup">Criar minha conta</button>
      <button class="auth-link" id="lnk-forgot">Esqueci minha senha</button>
    </div>
    ${!isStandalone?`<button class="btn" id="lnk-install" style="width:100%;margin-top:16px;">📲 Instalar aplicativo no dispositivo</button>`:''}
  `);
  wirePwToggles();
  document.querySelectorAll('[data-role-tab]').forEach(btn=>{
    btn.addEventListener('click', ()=>{ authTemp.loginRole = btn.dataset.roleTab; render(); });
  });
  document.getElementById('lnk-signup').addEventListener('click', ()=>{ authTemp={targetRole:'professor'}; authScreen='signup'; render(); });
  document.getElementById('lnk-forgot').addEventListener('click', ()=>{ authTemp={}; authScreen='forgot'; render(); });
  document.getElementById('lnk-install')?.addEventListener('click', openInstallModal);
  document.getElementById('btn-login').addEventListener('click', doLogin);
  document.getElementById('li-pw').addEventListener('keydown', e=>{ if(e.key==='Enter') doLogin(); });
}

async function doLogin(){
  const idnRaw = document.getElementById('li-id').value;
  const email = (idnRaw||'').trim().toLowerCase();
  const pw = document.getElementById('li-pw').value;
  const selectedRole = authTemp.loginRole || 'professor';
  if(!email.includes('@')){
    authTemp={loginRole:selectedRole, error:'Entre com seu e-mail. CPF e telefone não são mais usados para login, por segurança.'};
    render(); return;
  }
  if(!auth){
    authTemp={loginRole:selectedRole, error:'Login indisponível: conexão com o servidor não estabelecida. Verifique sua internet e tente novamente.'};
    render(); return;
  }
  let cred;
  try{
    cred = await signInWithEmailAndPassword(auth, email, pw);
  }catch(e){
    authTemp={loginRole:selectedRole, error:'E-mail ou senha incorretos.'};
    render(); return;
  }
  const btEntrar = document.getElementById('btn-login'); if(btEntrar){ btEntrar.disabled = true; btEntrar.textContent = 'Entrando...'; }
  await sincronizarTudo(cred.user);
  const user = appData.users.find(u=>u.id===cred.user.uid);
  const negar = async msg=>{ authTemp={loginRole:selectedRole, error:msg}; fecharSync(); await signOut(auth).catch(()=>{}); render(); };
  if(avisoAcesso) return negar(avisoAcesso);
  if(!user){
    return negar('Login válido, mas não encontramos seu cadastro no sistema. Procure o administrador.');
  }
  if(user.role !== selectedRole){
    return negar(`Esta conta não tem acesso de ${ROLE_LABEL[selectedRole]}. Sua conta está cadastrada como ${ROLE_LABEL[user.role]}.`);
  }
  if(user.status && user.status !== 'ativo'){
    return negar('Sua conta ainda está aguardando aprovação do administrador. Procure o administrador para liberar seu acesso.');
  }
  if(user.pagamentoExpira && Date.now() > user.pagamentoExpira){
    return negar('Sua assinatura venceu (30 dias a partir do último pagamento). Realize um novo pagamento pelo Mercado Pago e avise o administrador para renovar seu acesso.');
  }
  const remember = document.getElementById('li-remember')?.checked;
  if(remember){ localStorage.setItem('maximus-remember-id-'+selectedRole, email); }
  else { localStorage.removeItem('maximus-remember-id-'+selectedRole); }
  session.userId = user.id; authTemp={}; authScreen='login'; render();
}

function renderSignupRoleChoice(){
  authShell(`
    <div class="serif" style="text-align:center;font-size:17px;margin-bottom:6px;">Criar conta</div>
    <div style="text-align:center;font-size:12.5px;color:var(--dim);margin-bottom:16px;">Escolha o tipo de acesso da sua conta.</div>
    <div class="role-choice-grid">
      <button type="button" class="role-choice-card" id="rc-professor">
        <div class="rc-title">👩‍🏫 Professor / Auxiliar</div>
        <div class="rc-desc">Registra dias, atividades e desenvolvimento dos alunos.</div>
      </button>
    </div>
    <div style="text-align:center;margin-top:14px;">
      <button class="auth-link" id="lnk-back-login-rc">Voltar ao login</button>
    </div>
  `);
  document.getElementById('lnk-back-login-rc').addEventListener('click', ()=>{ authTemp={}; authScreen='login'; render(); });
  document.getElementById('rc-professor').addEventListener('click', ()=>{ authTemp={targetRole:'professor'}; authScreen='signup'; render(); });
}

function renderSignupScreen(){
  const step = authTemp.step || 'dados';
  if(step==='dados') return renderSignupDados();
}

function renderSignupDados(){
  const f = authTemp.form || {nome:'',email:'',telefone:'',cpf:'',senha:'',senha2:'',escola:''};
  const targetRole = 'professor', needsEscola = true;
  const municipais = appData.escolas.filter(e=>e.rede==='municipal');
  const estaduais = appData.escolas.filter(e=>e.rede==='estadual');
  authShell(`
    <div class="serif" style="text-align:center;font-size:17px;margin-bottom:6px;">Criar conta</div>
    <div style="text-align:center;margin-bottom:14px;"><span class="role-pill ${targetRole}">${ROLE_LABEL[targetRole]}</span></div>
    ${authTemp.error?`<div class="auth-error">${esc(authTemp.error)}</div>`:''}
    <div style="display:flex;flex-direction:column;gap:12px;">
      <label class="field"><span>Nome completo</span><input id="su-nome" value="${esc(f.nome)}"></label>
      <label class="field"><span>E-mail</span><input id="su-email" value="${esc(f.email)}" placeholder="voce@email.com"></label>
      <label class="field"><span>Telefone (WhatsApp)</span><input id="su-tel" value="${esc(f.telefone)}" placeholder="(00) 00000-0000"></label>
      <label class="field"><span>CPF</span><input id="su-cpf" value="${esc(f.cpf)}" placeholder="000.000.000-00"></label>
      ${needsEscola?`
        <label class="field"><span>Escola</span>
          <select id="su-escola">
            <option value="">Selecione a escola</option>
            ${municipais.length?`<optgroup label="Escolas Municipais">${municipais.map(e=>`<option value="${esc(e.nome)}" ${f.escola===e.nome?'selected':''}>${esc(e.nome)}</option>`).join('')}</optgroup>`:''}
            ${estaduais.length?`<optgroup label="Escolas Estaduais">${estaduais.map(e=>`<option value="${esc(e.nome)}" ${f.escola===e.nome?'selected':''}>${esc(e.nome)}</option>`).join('')}</optgroup>`:''}
          </select>
        </label>
      `:''}
      ${pwField('su-senha','Senha (mínimo 8 caracteres)','')}
      ${pwField('su-senha2','Confirmar senha','')}
    </div>
    <button class="btn btn-gold" id="btn-signup-next" style="width:100%;padding:11px 0;margin-top:16px;">Continuar</button>
    <div style="text-align:center;margin-top:14px;">
      <button class="auth-link" id="lnk-back-login3">Já tenho conta — voltar ao login</button>
    </div>
  `);
  wirePwToggles();
  document.getElementById('lnk-back-login3').addEventListener('click', ()=>{ authTemp={}; authScreen='login'; render(); });
  document.getElementById('btn-signup-next').addEventListener('click', ()=>{
    const nome = document.getElementById('su-nome').value.trim();
    const email = document.getElementById('su-email').value.trim().toLowerCase();
    const telRaw = document.getElementById('su-tel').value;
    const telDigits = telRaw.replace(/\D/g,'');
    const cpfDigits = document.getElementById('su-cpf').value.replace(/\D/g,'');
    const escolaVal = needsEscola ? document.getElementById('su-escola').value : '';
    const senha = document.getElementById('su-senha').value;
    const senha2 = document.getElementById('su-senha2').value;
    const formState = {nome, email, telefone:telRaw, cpf:document.getElementById('su-cpf').value, escola:escolaVal};
    const fail = (msg)=>{ authTemp={step:'dados', form:formState, targetRole, error:msg}; render(); };
    if(!nome) return fail('Informe o nome completo.');
    if(!validEmail(email)) return fail('E-mail inválido.');
    if(!validPhone(telDigits)) return fail('Telefone inválido. Use DDD + número.');
    if(!validaCPF(cpfDigits)) return fail('CPF inválido.');
    if(needsEscola && !escolaVal) return fail('Selecione a escola.');
    if(appData.users.some(u=>u.email===email)) return fail('Já existe uma conta com este e-mail.');
    if(senha.length<8) return fail('A senha deve ter pelo menos 8 caracteres.');
    if(senha!==senha2) return fail('As senhas não coincidem.');
    if(!auth) return fail('Cadastro indisponível: conexão com o servidor não estabelecida. Verifique sua internet e tente novamente.');
    (async ()=>{
      let cred;
      try{
        cred = await createUserWithEmailAndPassword(auth, email, senha);
      }catch(e){
        if(e.code==='auth/email-already-in-use') return fail('Já existe uma conta com este e-mail.');
        if(e.code==='auth/weak-password') return fail('Senha muito fraca. Use pelo menos 8 caracteres.');
        return fail('Não foi possível criar a conta: ' + (e.message||'erro desconhecido') + '.');
      }
      const user = {
        id: cred.user.uid, nome, email, telefone:telDigits, cpf:cpfDigits, escola:escolaVal,
        role:targetRole, status:'pendente',
        pagamentoConfirmado:false, pagamentoData:null, pagamentoExpira:null,
        cancelamentoSolicitado:false, cancelamentoData:null,
        createdAt:Date.now(),
      };
      try{
        await setDoc(doc(db, 'users', user.id), user);
      }catch(e){
        await cred.user.delete().catch(()=>signOut(auth).catch(()=>{})); // não deixa conta pela metade
        return fail('Não foi possível salvar seu cadastro: ' + (e.message||'erro desconhecido') + '. Tente novamente.');
      }
      await signOut(auth); // conta pendente não fica conectada
      authTemp = { pendingNotifyUser: user };
      authScreen='signup-pending'; render();
    })();
  });
}

function renderSignupPending(){
  const user = authTemp.pendingNotifyUser;
  const msg = `Olá! Acabei de criar uma conta no Caderno de Campo Máximus.\nNome: ${user.nome}\nPerfil: ${ROLE_LABEL[user.role]}\nEscola: ${user.escola||'-'}\nPoderia aprovar meu acesso? Obrigado!`;
  const waLink = `https://wa.me/5566996641404?text=${encodeURIComponent(msg)}`;
  const whatsIcon = `<svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style="vertical-align:-5px; margin-right:6px;"><circle cx="16" cy="16" r="16" fill="#ffffff"/><path d="M23.5 8.5C21.4 6.4 18.6 5.2 15.7 5.2c-6.1 0-11 4.9-11 11 0 1.9.5 3.8 1.5 5.4L4.6 27l5.6-1.5c1.6.9 3.4 1.3 5.2 1.3h0c6.1 0 11-4.9 11-11 0-2.9-1.2-5.7-3.3-7.8l0 0zM15.7 24.8h0c-1.6 0-3.2-.4-4.6-1.3l-.3-.2-3.3.9.9-3.2-.2-.3c-.9-1.5-1.4-3.2-1.4-4.9 0-5.1 4.2-9.3 9.4-9.3 2.5 0 4.9 1 6.6 2.8 1.8 1.8 2.7 4.1 2.7 6.6 0 5.2-4.3 9.3-9.4 9.3zm5.1-7c-.3-.1-1.7-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.2.2-.3.2-.5.1-.3-.1-1.2-.4-2.2-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.6-1.5-.8-2-.2-.5-.4-.4-.6-.5-.2 0-.3 0-.5 0-.2 0-.5.1-.7.3-.3.3-1 1-1 2.3 0 1.4 1 2.7 1.1 2.9.1.2 2 3 4.8 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.2-.2-.2-.5-.3z" fill="#25D366"/></svg>`;
  authShell(`
    <div class="serif" style="text-align:center;font-size:19px;margin-bottom:6px;">🎉 Conta criada!</div>
    <div class="auth-info" style="text-align:center;">Faltam só 2 passos rápidos para liberar seu acesso.</div>

    <div style="border:1px solid var(--border); border-radius:14px; padding:16px 18px; margin:16px 0; background:var(--panel);">
      <div style="font-size:11px; font-weight:800; color:var(--gold-deep); letter-spacing:.6px; text-transform:uppercase; margin-bottom:10px; text-align:center;">Detalhes da assinatura</div>
      <div style="display:flex; align-items:baseline; justify-content:center; gap:6px; margin-bottom:10px;">
        <span class="serif" style="font-size:30px; font-weight:800; color:#1E1C16;">${PLANO_VALOR}</span>
        <span style="font-size:13px; color:var(--dim);">${PLANO_PERIODICIDADE}</span>
      </div>
      <div style="border-top:1px dashed #E6DCC0; padding-top:10px; display:flex; flex-direction:column; gap:6px; font-size:12.5px; color:var(--ink);">
        <div>🔄 <strong>Renovação:</strong> a cada 30 dias, a contar da data do pagamento</div>
        <div>💳 <strong>Forma de pagamento:</strong> Cartão de crédito (via Mercado Pago)</div>
        <div>✅ <strong>Cancelamento:</strong> quando quiser, sem multa</div>
      </div>
    </div>

    <div style="border:2px solid #C9A227; border-radius:14px; padding:18px; margin-bottom:14px; background:linear-gradient(135deg,#FFFBF0,#FFF3D6);">
      <div style="font-size:13px; font-weight:800; color:var(--gold-deep); letter-spacing:.5px; text-transform:uppercase; margin-bottom:10px; text-align:center;">Passo 1 de 2</div>
      <a href="${MERCADOPAGO_LINK}" target="_blank" rel="noopener" style="display:block; width:100%; padding:18px 0; text-align:center; text-decoration:none; box-sizing:border-box; background:linear-gradient(180deg,#EFD583,#C9A227); color:#241c06; font-weight:800; font-size:17px; border-radius:10px; border:2px solid #9C7209; box-shadow:0 4px 14px rgba(201,162,39,.35);">💳 PAGAR ASSINATURA</a>
      <div style="font-size:11.5px; color:#8a7332; text-align:center; margin-top:8px;">via Mercado Pago</div>
    </div>

    <div style="border:2px solid #25D366; border-radius:14px; padding:18px; margin-bottom:16px; background:#EAFBF1;">
      <div style="font-size:13px; font-weight:800; color:#1B7A43; letter-spacing:.5px; text-transform:uppercase; margin-bottom:10px; text-align:center;">Passo 2 de 2</div>
      <a href="${waLink}" target="_blank" rel="noopener" style="display:flex; align-items:center; justify-content:center; width:100%; padding:18px 0; text-align:center; text-decoration:none; box-sizing:border-box; background:#25D366; color:#fff; font-weight:800; font-size:17px; border-radius:10px; border:2px solid #1B7A43; box-shadow:0 4px 14px rgba(37,211,102,.35);">${whatsIcon}AVISAR PELO WHATSAPP</a>
      <div style="font-size:11.5px; color:#3a8a5c; text-align:center; margin-top:8px;">a mensagem já vem pronta, é só enviar</div>
    </div>

    <button class="btn" id="btn-goto-login" style="width:100%;">Ir para o login</button>
  `);
  document.getElementById('btn-goto-login').addEventListener('click', ()=>{ authTemp={}; authScreen='login'; render(); });
}

function renderForgotScreen(){
  authShell(`
    <div class="serif" style="text-align:center;font-size:17px;margin-bottom:6px;">Esqueci minha senha</div>
    <div style="text-align:center;font-size:12.5px;color:var(--dim);margin-bottom:14px;">Digite o e-mail da sua conta. Vamos enviar um link de redefinição de senha para ele.</div>
    ${authTemp.error?`<div class="auth-error">${esc(authTemp.error)}</div>`:''}
    ${authTemp.info?`<div class="auth-info">${esc(authTemp.info)}</div>`:''}
    <label class="field"><span>E-mail</span><input id="fg-id" placeholder="voce@email.com"></label>
    <button class="btn btn-gold" id="btn-fg-next" style="width:100%;padding:11px 0;margin-top:14px;">Enviar link de redefinição</button>
    <div style="text-align:center;margin-top:14px;">
      <button class="auth-link" id="lnk-back-login4">Voltar ao login</button>
    </div>
  `);
  document.getElementById('lnk-back-login4').addEventListener('click', ()=>{ authTemp={}; authScreen='login'; render(); });
  document.getElementById('btn-fg-next').addEventListener('click', async ()=>{
    const email = document.getElementById('fg-id').value.trim().toLowerCase();
    if(!validEmail(email)){ authTemp={error:'Digite um e-mail válido.'}; render(); return; }
    if(!auth){ authTemp={error:'Indisponível no momento: conexão com o servidor não estabelecida.'}; render(); return; }
    try{
      await sendPasswordResetEmail(auth, email);
    }catch(e){ /* don't reveal whether the email exists — same message either way */ }
    authTemp = { info:'Se houver uma conta com esse e-mail, enviamos um link de redefinição de senha para ela. Confira sua caixa de entrada (e o spam).' };
    render();
  });
}

/* ============ MAIN APP (authenticated) ============ */
function renderMainApp_root(){
  const user = currentUser();
  const isDev = user.role==='desenvolvedor';
  const isGestor = user.role==='gestor';
  const canEdit = user.role!=='gestor';
  const allStudents = appData.students;

  let escopoStudents;
  if(isDev){
    escopoStudents = allStudents;
  } else if(isGestor){
    escopoStudents = allStudents.filter(s=>s.escola===user.escola);
  } else {
    // Professor/Auxiliar: only their own registered students — strict ownership, no exceptions
    escopoStudents = allStudents.filter(s=>s.criadoPor===user.id);
  }

  const escolasDisponiveis = [...new Set(allStudents.map(s=>s.escola).filter(Boolean))].sort();
  // Only Desenvolvedor gets the free school selector; Gestor/Professor are already scoped above.
  const escolaAtiva = isDev ? uiState.escolaFiltro : 'todas';
  const escolaFiltrada = (isDev && escolaAtiva!=='todas') ? escopoStudents.filter(s=>s.escola===escolaAtiva) : escopoStudents;
  const selected = escopoStudents.find(s=>s.id===uiState.selectedId) || null;
  const filtered = escolaFiltrada.filter(s => s.nome.toLowerCase().includes(uiState.search.toLowerCase()));
  const bimAtual = getBimestre(new Date());

  let lembreteHTML = '';
  if(user.role==='professor' && !uiState.lembreteFechado){
    const hoje = todayISO();
    const semRegistroHoje = escopoStudents.filter(s=> selected && diaDeAula(hoje, redeDe(s.escola)) && !(appData.entries[s.id]||[]).some(e=>e.data===hoje));
    if(semRegistroHoje.length>0){
      const nomes = semRegistroHoje.slice(0,3).map(s=>s.nome).join(', ') + (semRegistroHoje.length>3?` e mais ${semRegistroHoje.length-3}`:'');
      lembreteHTML = `<div class="no-print" style="background:#FBF1DA; border:1px solid #E9D9A8; color:#6B4A00; border-radius:8px; padding:10px 14px; margin:12px 16px 0; display:flex; justify-content:space-between; align-items:center; gap:10px;"><span style="font-size:12.5px;">⏰ <strong>Lembrete:</strong> você ainda não registrou hoje (${fmtDateBR(hoje)}) para: ${esc(nomes)}.</span><button class="btn" id="btn-fechar-lembrete" style="padding:4px 10px; font-size:11px; flex-shrink:0;">✕</button></div>`;
    }
  }

  const nNotif = contarNotificacoesNaoLidas(), nMsg = contarMensagensGestorNaoLidas();
  const bolinha = n => n>0 ? `<span class="bolinha">${n}</span>` : '';
  const gestao = uiState.view==='usuarios' || uiState.view==='escolas';
  const noCalendario = uiState.view==='calendario', naHome = !selected && !gestao && !noCalendario;
  root.innerHTML = `
    <div class="app-shell">
      <div class="sidebar-backdrop no-print ${uiState.sidebarOpen?'show':''}" id="sidebar-backdrop"></div>
      <div class="sidebar no-print ${uiState.sidebarOpen?'open':''}" id="sidebar">
        <div class="sidebar-header">
          <img src="./icone-louro-192.png" alt="">
          <div>
            <div class="serif brand-title">MÁXIMUS</div>
            <div class="brand-sub">Caderno de Campo</div>
          </div>
          <button class="sidebar-close" id="btn-close-sidebar" title="Fechar menu">✕</button>
        </div>
        <div class="sidebar-body">
          <button class="item-menu ${naHome?'on':''}" data-ir-hoje>${svg('hoje')} Hoje</button>
          <button class="item-menu ${noCalendario?'on':''}" data-ir-calendario>${svg('calendario')} Calendário letivo</button>
          <div class="divisor"></div>
          ${canEdit?`<button class="btn btn-gold" id="btn-new-student" style="width:100%; margin-bottom:12px;">${svg('mais')} Novo aluno</button>`:''}
          <input id="search-input" placeholder="Buscar aluno..." value="${esc(uiState.search)}" style="margin-bottom:10px;">
          ${isDev && escolasDisponiveis.length>0?`
            <div class="escola-select-wrap">
              <select id="escola-filter">
                <option value="todas" ${uiState.escolaFiltro==='todas'?'selected':''}>Todas as escolas</option>
                ${escolasDisponiveis.map(e=>`<option value="${esc(e)}" ${uiState.escolaFiltro===e?'selected':''}>${esc(e)}</option>`).join('')}
              </select>
            </div>
          `:''}
          ${!isDev && user.escola?`<div class="escola-select-wrap" style="font-size:13px; color:var(--dim);">${esc(user.escola)}</div>`:''}
          <div class="lista-alunos">
            ${filtered.length===0 ? `<div style="font-size:14px;color:var(--dim);">Nenhum aluno encontrado.</div>` : ''}
            ${filtered.map(s => `
              <div class="student-item ${(s.id===uiState.selectedId && !gestao && !noCalendario)?'active':''}" data-select-student="${s.id}">
                <div class="nome">${esc(s.nome)||'Sem nome'}</div>
                <div class="serie">${esc(s.serie)||'Sem turma'}${s.escola?` · ${esc(s.escola)}`:''}</div>
              </div>
            `).join('')}
          </div>
          <div class="divisor"></div>
          ${isDev?`<button class="item-menu ${uiState.view==='usuarios'?'on':''}" id="btn-manage-users">${svg('pessoa')} Usuários e ajustes</button>`:''}
          ${isDev?`<button class="item-menu ${uiState.view==='escolas'?'on':''}" id="btn-manage-escolas">${svg('escola')} Escolas</button>`:''}
          ${!isDev?`<button class="item-menu" id="btn-chave-ia">${svg('registrar')} Minha chave de IA</button>`:''}
          ${!isStandalone?`<button class="item-menu" id="btn-open-install">${svg('celular')} Instalar aplicativo</button>`:''}
          <div class="temas">${TEMAS.map(([v,n])=>`<button class="chip ${temaAtual()===v?'on':''}" data-tema-op="${v}">${n}</button>`).join('')}</div>
          <div class="status-line" id="status-line">Carregando…</div>
          <div class="versao">Versão ${VERSAO}${window.MX ? MX.apkTexto() : ''}</div>
        </div>
      </div>

      <div class="main">
        <div class="topbar no-print">
          <button class="marca-topo" data-ir-hoje><img src="./icone-louro-192.png" alt=""><span class="serif">Máximus<small>Caderno de Campo</small></span></button>
          <span class="bimestre-badge">${bimAtual}º bimestre de ${(new Date()).getFullYear()}</span>
          <div class="topo-dir">
            <span class="nome-user">${esc(user.nome)}</span>
            <span class="role-pill ${user.role}">${ROLE_LABEL[user.role]}</span>
            ${(user.role==='gestor'||user.role==='professor')?`<button class="btn icone" id="btn-mensagens-gestor" title="Mensagens" aria-label="Mensagens">${svg('balao')}${bolinha(nMsg)}</button>`:''}
            <button class="btn icone" id="btn-notificacoes" title="Notificações e suporte" aria-label="Notificações e suporte">${svg('sino')}${bolinha(nNotif)}</button>
            <button class="btn icone" id="btn-logout" title="Sair" aria-label="Sair">${svg('sair')}</button>
          </div>
        </div>
        ${lembreteHTML}
        ${uiState.view==='usuarios' && isDev ? renderUserManagement() : uiState.view==='escolas' && isDev ? renderEscolasManagement() : noCalendario ? renderCalendarioLetivo(isDev)
          : !selected ? renderHoje(escolaFiltrada, canEdit, user) : renderMainPanel(selected, canEdit, isDev)}
      </div>
      <nav class="barra-baixo no-print">
        <button class="${naHome?'on':''}" data-ir-hoje>${svg('hoje')}<span>Hoje</span></button>
        <button class="${selected&&!noCalendario&&!gestao?'on':''}" data-abrir-alunos>${svg('alunos')}<span>Alunos</span></button>
        <button class="${noCalendario?'on':''}" data-ir-calendario>${svg('calendario')}<span>Calendário</span></button>
        <button data-abrir-avisos>${svg('sino')}${bolinha(nNotif)}<span>Avisos</span></button>
      </nav>
    </div>
  `;

  renderStatusLine();
  wireAppListeners(selected, canEdit, isDev);
}
const renderApp = renderMainApp_root;

function renderMainPanel(selected, canEdit, isDev){
  const monthEntries = (appData.entries[selected.id]||[]).filter(e=>{
    const [y,m] = e.data.split('-').map(Number);
    return y===uiState.calYear && m===uiState.calMonth+1;
  });
  const monthSorted = monthEntries.slice().sort((a,b)=> a.data<b.data?1:-1);
  const entriesByDate = {};
  (appData.entries[selected.id]||[]).forEach(e=>{ entriesByDate[e.data]=e; });

  return `
    <div class="main-panel">
      ${!canEdit?`<div class="readonly-banner no-print">🔒 Seu acesso é somente leitura. Você pode visualizar e imprimir, mas não pode criar ou editar registros.</div>`:''}
      <div class="card ficha ${uiState.view==='ficha'?'printable-area':'no-print'}" style="margin-bottom:16px;">
        <div class="ficha-topo">
          <div id="student-avatar-wrap"><div class="avatar-placeholder">${svg('pessoa')}</div></div>
          <div class="ficha-nome"><h1 class="serif">${esc(selected.nome)}</h1>
            <div>${esc([selected.serie,selected.horarioEstudo].filter(Boolean).join(' · '))||'Sem turma informada'}</div></div>
        </div>
        <div class="ficha-dados">
          <div class="larga"><div class="label-mini">Escola</div><div>${esc(selected.escola)||'—'}</div></div>
          <div><div class="label-mini">CID</div><div>${esc((selected.cids&&selected.cids.length)?selected.cids.join(', '):'')||'—'}</div></div>
          ${selected.responsavel ? `<div><div class="label-mini">Acompanhamento</div><div>${esc(selected.responsavel)}</div></div>` : ''}
        </div>
        ${isDev?`
          <label class="field no-print" style="margin-top:14px;"><span>Professor(a) responsável pelo cadastro</span>
            <select id="select-owner-student">
              <option value="">Nenhum atribuído</option>
              ${appData.users.filter(u=>u.role==='professor').map(u=>`<option value="${u.id}" ${selected.criadoPor===u.id?'selected':''}>${esc(u.nome)}</option>`).join('')}
            </select>
          </label>
        `:''}
        <div class="acoes-ficha no-print">
          ${canEdit?`<button class="btn" id="btn-edit-student">${svg("editar")} Editar</button>`:''}
          <button class="btn" id="btn-print-ficha">${svg("imprimir")} Imprimir</button>
          ${canEdit?`<button class="btn btn-danger" id="btn-delete-student">${svg("lixeira")} Excluir aluno</button>`:''}
        </div>
      </div>

      ${uiState.view==='relatorio' ? renderMonthlyReport(selected, monthEntries) : uiState.view==='pedagogico' ? renderPedagogicoReport(selected) : uiState.view==='frequencia' ? renderFrequenciaReport(selected) : uiState.view==='caderno' ? renderCadernoSeduc(selected) : uiState.view==='pei' ? renderPEI(selected) : `
        ${canEdit?`<button class="registrar no-print" id="btn-new-entry">${svg('registrar')}<span><strong class="serif">Registrar o dia</strong><small>${fmtDateBR(todayISO())}, presença, atividades e observações</small></span></button>`:''}
        <div class="docs no-print">
          <button id="btn-monthly-report">${svg('mes')}<span>Relatório mensal</span></button>
          <button id="btn-pedagogico-report">${svg('livro')}<span>Relatório do bimestre</span></button>
          <button id="btn-frequencia-report">${svg('grafico')}<span>Frequência</span></button>
          <button id="btn-caderno-seduc">${svg('livro')}<span>Caderno SEDUC</span></button>
          ${canEdit?`<button id="btn-pei">${svg('pei')}<span>Gerar PEI</span></button>`:''}
        </div>
        <div class="cal-plus-list">
          ${renderCalendar(entriesByDate, redeDe(selected.escola))}
          <div>
            <h2 class="serif titulo-mes">Registros de ${MONTHS_PT[uiState.calMonth].toLowerCase()}</h2>
            <div style="display:flex; flex-direction:column; gap:12px;">
              ${monthSorted.length===0 ? `<div style="font-size:13.5px;color:var(--dim);font-style:italic;">Nenhum registro neste mês.${canEdit?' Clique em um dia no calendário para adicionar.':''}</div>` : ''}
              ${monthSorted.map(e => renderEntryCard(e, canEdit)).join('')}
            </div>
          </div>
        </div>
      `}
    </div>
  `;
}

function loadAvatarInto(studentId){
  getStudentPhoto(studentId).then(dataUrl=>{
    const wrap = document.getElementById('student-avatar-wrap');
    if(!wrap) return;
    wrap.innerHTML = dataUrl ? `<img src="${dataUrl}" class="avatar">` : `<div class="avatar-placeholder">${svg("pessoa")}</div>`;
  });
}

function renderCalendar(entriesByDate, rede){
  const weeks = getMonthMatrix(uiState.calYear, uiState.calMonth), today = todayISO();
  const dias = weeks.flat().filter(Boolean);
  const classe = {presente:'s-presente',justificada:'s-justificada',faltou:'s-faltou',feriado:'s-feriado'};
  const especiais = []; 
  dias.forEach(iso=>{ const i=infoDia(iso,rede); if(i && i.tipo!=='fora'){ const u=especiais[especiais.length-1];
    if(u && u.nome===i.nome && somaDias(u.ate,1)===iso) u.ate=iso; else especiais.push({d:iso,ate:iso,nome:i.nome}); } });
  return `
    <div class="calendar no-print">
      <div class="cal-head">
        <button class="cal-nav" id="cal-prev" aria-label="Mês anterior">‹</button>
        <div class="serif cal-titulo">${MONTHS_PT[uiState.calMonth]} ${uiState.calYear}</div>
        <button class="cal-nav" id="cal-next" aria-label="Próximo mês">›</button>
      </div>
      <div class="cal-grid">${WEEKDAYS_SHORT.map(w=>`<div class="cal-wd">${w}</div>`).join('')}</div>
      ${weeks.map(week => `
        <div class="cal-grid">
          ${week.map((iso,k) => {
            if(!iso) return `<div></div>`;
            const e = entriesByDate[iso], i = infoDia(iso,rede);
            const st = e ? classe[e.presente ? 'presente' : calBucketTipoFalta(e.tipoFalta)] : i ? (i.tipo==='fora'?'s-fora':'s-especial') : (k===0||k===6) ? 's-fora' : '';
            return `<button class="cal-day ${st||''} ${iso===today?'today':''}" data-pick-day="${iso}" ${i?`title="${esc(i.nome)}"`:''}>${parseInt(iso.slice(-2),10)}</button>`;
          }).join('')}
        </div>
      `).join('')}
      <div class="cal-legend">
        <span><i class="s-presente"></i>presente</span><span><i class="s-justificada"></i>justificada</span>
        <span><i class="s-faltou"></i>faltou</span><span><i class="s-feriado"></i>sem aula</span>
      </div>
      ${especiais.length?`<div class="especiais">${especiais.map(x=>`<div><b>${Number(x.d.slice(8))}${x.ate!==x.d?' a '+Number(x.ate.slice(8)):''}</b> ${esc(x.nome)}</div>`).join('')}</div>`:''}
    </div>
  `;
}

function renderEntryCard(e, canEdit){
  return `
    <div class="entry-card" data-entry-id="${e.id}">
      <div class="accent"></div>
      <div style="display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:8px;">
        <div><span class="serif entry-date">${fmtDateBR(e.data)}</span><span class="entry-wd">${weekdayBR(e.data)}</span>${e.fotosCount?`<span style="font-size:11.5px; color:var(--dim); margin-left:8px;">📷 ${e.fotosCount}</span>`:''}</div>
        ${canEdit?`<div class="no-print" style="display:flex; gap:6px;">
          <button class="btn" data-edit-entry="${e.id}">Editar</button>
          <button class="btn btn-danger" data-delete-entry="${e.id}">Excluir</button>
        </div>`:''}
      </div>
      ${!e.presente ? `<div style="margin-top:8px;font-size:13.5px;color:var(--red);font-weight:600;">${semAulaTipo(e.tipoFalta)?'Sem aula':'Faltou'}: ${esc(labelTipoFalta(e.tipoFalta))}${e.motivoFalta?` <span style="font-weight:400;">(${esc(e.motivoFalta)})</span>`:''}</div>` : `
        <div style="display:flex; gap:18px; margin-top:8px; font-size:13.5px;">
          <span><strong style="color:var(--dim);">Chegada:</strong> ${esc(e.chegada)||'—'}</span>
          <span><strong style="color:var(--dim);">Saída:</strong> ${esc(e.saida)||'—'}</span>
        </div>
        ${(e.alimentacao||e.higienizacao||e.locomocao) ? `
          <div style="display:flex; gap:14px; flex-wrap:wrap; margin-top:8px; font-size:12.5px;">
            ${e.alimentacao?`<span><strong style="color:var(--dim);">Alimentação:</strong> ${esc(labelCuidado('alimentacao', e.alimentacao))}</span>`:''}
            ${e.higienizacao?`<span><strong style="color:var(--dim);">Higienização:</strong> ${esc(labelCuidado('higienizacao', e.higienizacao))}</span>`:''}
            ${e.locomocao?`<span><strong style="color:var(--dim);">Locomoção:</strong> ${esc(labelCuidado('locomocao', e.locomocao))}</span>`:''}
          </div>
        `:''}
        ${(e.recreioInicio||e.recreioFim||e.recreioParticipacao||e.recreioInteracao) ? `
          <div style="display:flex; gap:14px; flex-wrap:wrap; margin-top:8px; font-size:12.5px;">
            ${(e.recreioInicio||e.recreioFim)?`<span><strong style="color:var(--dim);">Recreio:</strong> ${esc(e.recreioInicio||'—')} às ${esc(e.recreioFim||'—')}</span>`:''}
            ${e.recreioParticipacao?`<span><strong style="color:var(--dim);">Participação:</strong> ${esc(labelRecreio('participacao', e.recreioParticipacao))}</span>`:''}
            ${e.recreioInteracao?`<span><strong style="color:var(--dim);">Interação:</strong> ${esc(labelRecreio('interacao', e.recreioInteracao))}</span>`:''}
          </div>
        `:''}
        ${(e.atividades&&e.atividades.length>0) ? `
          <div style="margin-top:10px; display:flex; flex-direction:column; gap:6px;">
            ${e.atividades.map(a=>{
              const s = STATUS[a.status]||STATUS.nao;
              return `<div style="display:flex; gap:8px; align-items:flex-start; font-size:13.5px;">
                <span class="badge" style="color:${s.color};background:${s.bg};flex-shrink:0;">${s.label}</span>
                <span>${a.horario?`<strong style="color:var(--dim);">${esc(a.horario)}</strong> — `:''}${esc(a.descricao)||'<em style="color:var(--dim);">(sem descrição)</em>'}${a.obs?` — ${esc(a.obs)}`:''}</span>
              </div>`;
            }).join('')}
          </div>
        `:''}
      `}
      ${e.desenvolvimento ? `<div style="margin-top:10px;font-size:13.5px;border-top:1px dashed var(--border-soft);padding-top:8px;">${esc(e.desenvolvimento)}</div>` : ''}
      ${e.fotosCount?`<div class="entry-thumbs" id="thumbs-${e.id}" style="display:flex; gap:6px; margin-top:10px; flex-wrap:wrap;"></div>`:''}
    </div>
  `;
}
function loadEntryThumbs(entries){
  entries.forEach(e=>{
    if(!e.fotosCount) return;
    const wrap = document.getElementById('thumbs-'+e.id);
    if(!wrap) return;
    getEntryPhotos(e.id).then(photos=>{
      wrap.innerHTML = photos.map(p=>`<img src="${p}" style="width:56px;height:56px;object-fit:cover;border-radius:6px;border:1px solid var(--border-soft);">`).join('');
    });
  });
}

function renderMonthlyReport(student, entries){
  const sorted = entries.slice().sort((a,b)=> a.data<b.data?-1:1);
  const diasLetivos = sorted.filter(e=> e.presente || !['feriado','facultativo','conselho'].includes(e.tipoFalta));
  const presentes = diasLetivos.filter(e=>e.presente).length;
  const faltas = diasLetivos.filter(e=>!e.presente).length;
  let real=0,parc=0,nao=0;
  sorted.forEach(e=>(e.atividades||[]).forEach(a=>{ if(a.status==='realizada') real++; else if(a.status==='parcial') parc++; else nao++; }));
  const totalAt = real+parc+nao;
  const pct = n => totalAt? Math.round(n/totalAt*100):0;

  return `
    <div class="card printable-area">
      <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:8px;">
        <label style="display:flex; align-items:center; gap:6px; font-size:12.5px;"><input type="checkbox" id="incluir-fotos-mensal" style="width:auto;"> 📷 Incluir fotos das atividades</label>
        <div style="display:flex; gap:8px;">
          <button class="btn" id="btn-back-calendar">← Voltar ao calendário</button>
          <button class="btn btn-gold" id="btn-print-report">${svg("imprimir")} Imprimir relatório</button>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:14px; border-bottom:1px solid var(--border); padding-bottom:16px; margin-bottom:18px;">
        <img src="${LOGO_PAPEL}" style="width:64px;height:auto;">
        <div>
          <div class="serif" style="font-size:20px;font-weight:700;color:var(--titulo);letter-spacing:1px;">MÁXIMUS</div>
          <div style="font-size:10px;color:var(--dim);letter-spacing:2px;text-transform:uppercase;">Assessoria Acadêmica</div>
        </div>
        <div style="margin-left:auto; text-align:right;">
          <div style="font-size:13px;color:var(--dim);">Relatório Mensal de Acompanhamento</div>
          <div class="serif" style="font-size:16px;color:var(--titulo);font-weight:700;">${MONTHS_PT[uiState.calMonth]} de ${uiState.calYear}</div>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:repeat(4,auto); gap:6px 28px; font-size:13.5px; margin-bottom:20px;">
        <div><div class="label-mini">Aluno</div><div>${esc(student.nome)}</div></div>
        <div><div class="label-mini">Série / turma</div><div>${esc(student.serie)||'—'}</div></div>
        <div><div class="label-mini">Escola</div><div>${esc(student.escola)||'—'}</div></div>
        <div><div class="label-mini">CID</div><div>${esc((student.cids&&student.cids.length)?student.cids.join(', '):'')||'—'}</div></div>
      </div>
      <div style="display:grid; grid-template-columns:repeat(5,1fr); gap:10px; margin-bottom:22px;">
        ${[['Dias registrados',sorted.length],['Presenças',presentes],['Faltas',faltas],[`Ativ. realizadas`,`${real} (${pct(real)}%)`],[`Ativ. não realizadas`,`${nao} (${pct(nao)}%)`]].map(([label,val])=>`
          <div style="background:var(--panel-alt); border:1px solid var(--border-soft); border-radius:8px; padding:10px 12px;">
            <div style="font-size:10px;color:var(--dim);text-transform:uppercase;letter-spacing:.4px;">${label}</div>
            <div class="serif" style="font-size:18px;font-weight:700;color:var(--titulo);">${val}</div>
          </div>
        `).join('')}
      </div>
      <div class="label-mini" style="font-size:11px;color:var(--titulo);margin-bottom:10px;">Desenvolvimento do mês</div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${sorted.length===0?`<div style="font-size:13px;color:var(--dim);font-style:italic;">Nenhum registro neste mês.</div>`:''}
        ${sorted.map(e=>`
          <div class="entry-card" style="border-left:3px solid #C9A227; padding-left:14px;">
            <div class="serif" style="font-size:14px;color:var(--titulo);font-weight:700;">${fmtDateBR(e.data)} <span style="font-size:11.5px;color:var(--dim);font-weight:400;text-transform:capitalize;">— ${weekdayBR(e.data)}</span></div>
            ${!e.presente ? `<div style="font-size:13px;color:var(--red);margin-top:3px;">${semAulaTipo(e.tipoFalta)?'Sem aula':'Faltou'}: ${esc(labelTipoFalta(e.tipoFalta))}</div>` : `
              <div style="font-size:12.5px;color:var(--dim);margin-top:3px;">Chegada ${esc(e.chegada)||'—'} · Saída ${esc(e.saida)||'—'}</div>
              ${(e.atividades||[]).length>0 ? `<div style="font-size:12.5px;margin-top:4px;">${e.atividades.map(a=>`${a.horario?esc(a.horario)+' — ':''}${esc(a.descricao)||'atividade'} (${STATUS[a.status]?.label})`).join('; ')}</div>` : ''}
            `}
            ${e.desenvolvimento?`<div style="font-size:13px;margin-top:5px;">${esc(e.desenvolvimento)}</div>`:''}
            ${e.fotosCount?`<div class="report-photos" id="report-photos-${e.id}" style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;"></div>`:''}
          </div>
        `).join('')}
      </div>
      <div style="margin-top:36px; display:flex; justify-content:space-between; font-size:12.5px; color:var(--dim);">
        <div>Data: ____ / ____ / ______</div>
        <div>Assinatura: __________________________________</div>
      </div>
    </div>
  `;
}

async function toggleReportPhotos(checked, entries){
  if(!checked){
    entries.forEach(e=>{ const el=document.getElementById('report-photos-'+e.id); if(el) el.innerHTML=''; });
    return;
  }
  for(const e of entries){
    if(!e.fotosCount) continue;
    const el = document.getElementById('report-photos-'+e.id);
    if(!el) continue;
    const photos = await getEntryPhotos(e.id);
    el.innerHTML = photos.map(p=>`<img src="${p}" style="width:90px;height:90px;object-fit:cover;border-radius:6px;border:1px solid var(--border-soft);">`).join('');
  }
}

function renderFrequenciaReport(student){
  const [start,end] = bimestreRange(uiState.bimYear, uiState.bim);
  const entries = (appData.entries[student.id]||[]).filter(e=> e.data>=start && e.data<=end).sort((a,b)=> a.data<b.data?-1:1);
  const SEM_AULA = ['feriado','facultativo','conselho'];
  const semAula = entries.filter(e=> !e.presente && SEM_AULA.includes(e.tipoFalta));
  const letivos = entries.filter(e=> e.presente || !SEM_AULA.includes(e.tipoFalta));
  const presencas = letivos.filter(e=>e.presente);
  const faltas = letivos.filter(e=>!e.presente);
  const faltasJust = faltas.filter(e=> e.tipoFalta==='atestado' || e.tipoFalta==='justificada');
  const faltasNaoJust = faltas.length - faltasJust.length;
  const pct = letivos.length ? Math.round(presencas.length/letivos.length*100) : 0;
  const caixa = (label,val)=>`<div style="background:var(--panel-alt); border:1px solid var(--border-soft); border-radius:8px; padding:10px 12px;"><div style="font-size:10px;color:var(--dim);text-transform:uppercase;letter-spacing:.4px;">${label}</div><div class="serif" style="font-size:18px;font-weight:700;color:var(--titulo);">${val}</div></div>`;
  const th = (t)=>`<th style="text-align:left; font-size:10.5px; color:var(--dim); text-transform:uppercase; letter-spacing:.4px; padding:6px 8px; border-bottom:1px solid var(--border);">${t}</th>`;
  const td = (t)=>`<td style="padding:6px 8px; border-bottom:1px solid var(--border-soft); font-size:13px;">${t}</td>`;
  const secao = (titulo, total, cabecalhos, linhas, vazio)=>`
    <div style="margin-bottom:22px;">
      <div class="serif" style="font-size:16px; font-weight:700; color:var(--titulo); margin-bottom:8px;">${titulo} (${total})</div>
      ${linhas.length===0 ? `<div style="font-size:13px; color:var(--dim); font-style:italic;">${vazio}</div>` : `
        <table style="width:100%; border-collapse:collapse;">
          <thead><tr>${cabecalhos.map(th).join('')}</tr></thead>
          <tbody>${linhas.join('')}</tbody>
        </table>`}
    </div>`;
  const linhaPresenca = e=>`<tr>${td(fmtDateBR(e.data))}${td(weekdayBR(e.data))}${td(esc(e.chegada)||'—')}${td(esc(e.saida)||'—')}</tr>`;
  const linhaFalta = e=>`<tr>${td(fmtDateBR(e.data))}${td(weekdayBR(e.data))}${td(esc(labelTipoFalta(e.tipoFalta)))}${td(esc(e.motivoFalta)||'—')}</tr>`;
  return `
    <div class="card printable-area">
      <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:8px;">
        <button class="btn" id="btn-back-calendar-p">← Voltar ao calendário</button>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button class="cal-nav" id="bim-prev">‹</button>
          <span style="font-size:13px; font-weight:700; color:var(--titulo);">${uiState.bim}º Bimestre ${uiState.bimYear}</span>
          <button class="cal-nav" id="bim-next">›</button>
          <button class="btn btn-gold" id="btn-print-frequencia">${svg("imprimir")} Imprimir</button>
        </div>
      </div>

      <div style="display:flex; align-items:center; gap:14px; border-bottom:1px solid var(--border); padding-bottom:16px; margin-bottom:18px;">
        <img src="${LOGO_PAPEL}" style="width:64px;height:auto;">
        <div>
          <div class="serif" style="font-size:20px;font-weight:700;color:var(--titulo);letter-spacing:1px;">MÁXIMUS</div>
          <div style="font-size:10px;color:var(--dim);letter-spacing:2px;text-transform:uppercase;">Assessoria Acadêmica</div>
        </div>
        <div style="margin-left:auto; text-align:right;">
          <div style="font-size:13px;color:var(--dim);">Relatório de Frequência</div>
          <div class="serif" style="font-size:16px;color:var(--titulo);font-weight:700;">${uiState.bim}º Bimestre de ${uiState.bimYear}</div>
          <div style="font-size:11px;color:var(--dim);">${fmtDateBR(start)} a ${fmtDateBR(end)}</div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,auto); gap:6px 28px; font-size:13.5px; margin-bottom:20px;">
        <div><div class="label-mini">Aluno</div><div>${esc(student.nome)}</div></div>
        <div><div class="label-mini">Série / turma</div><div>${esc(student.serie)||'—'}</div></div>
        <div><div class="label-mini">Escola</div><div>${esc(student.escola)||'—'}</div></div>
        <div><div class="label-mini">CID</div><div>${esc((student.cids&&student.cids.length)?student.cids.join(', '):'')||'—'}</div></div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:24px;">
        ${caixa('Dias letivos registrados', letivos.length)}
        ${caixa('Presenças', presencas.length)}
        ${caixa('Faltas', faltas.length)}
        ${caixa('Faltas justificadas', faltasJust.length)}
        ${caixa('Faltas não justificadas', faltasNaoJust)}
        ${caixa('Frequência', pct+'%')}
      </div>

      ${secao('Presenças', presencas.length, ['Data','Dia da semana','Chegada','Saída'], presencas.map(linhaPresenca), 'Nenhuma presença registrada neste bimestre.')}
      ${secao('Faltas', faltas.length, ['Data','Dia da semana','Tipo','Motivo / observação'], faltas.map(linhaFalta), 'Nenhuma falta registrada neste bimestre.')}
      ${semAula.length>0 ? secao('Dias sem aula (não entram no cálculo)', semAula.length, ['Data','Dia da semana','Tipo','Observação'], semAula.map(linhaFalta), '') : ''}

      <div style="font-size:11px; color:var(--dim); margin-top:10px;">Frequência = presenças ÷ dias letivos registrados. Feriados, pontos facultativos e conselhos de classe não contam como falta nem como presença.</div>
    </div>
  `;
}


const CAD_COM = [['oral','Linguagem oral'],['gestos','Gestos'],['olhar','Olhar'],['vocal','Vocalizações'],['caa','Comunicação Alternativa'],['libras','Libras']];
const CAD_TEX = [['solidos','Sólidos'],['pastosos','Pastosos'],['liquidos','Líquidos'],['seletividade','Seletividade alimentar']];
const CAD_FUN = [['ajuda','Solicitar ajuda de forma funcional'],['escolhas','Fazer escolhas'],['desconforto','Comunicar desconforto'],['mediacao','Aceitar mediação com redução progressiva do apoio']];
function cadTextoDia(e){
  if(!e.presente){
    const t = e.tipoFalta||'';
    if(t==='feriado') return 'Feriado, não teve aula.';
    if(t==='facultativo') return 'Ponto facultativo, não teve aula.';
    if(t==='conselho') return 'Conselho de classe, não teve aula.';
    if(t==='atestado') return 'Aluno(a) faltou aula. Apresentou atestado'+(e.motivoFalta?' ('+e.motivoFalta+')':'')+'.';
    if(t==='justificada') return 'Aluno(a) faltou aula. Falta justificada'+(e.motivoFalta?' ('+e.motivoFalta+')':'')+'.';
    return 'Aluno(a) faltou aula.';
  }
  const txt = (e.desenvolvimento||'').trim() || (e.atividades||'').trim();
  return 'Aluno(a) presente. ' + txt;
}
function renderCadernoSeduc(student){
  const c = student.caderno || {};
  const [start,end] = bimestreRange(uiState.bimYear, uiState.bim);
  const entries = (appData.entries[student.id]||[]).filter(e=> e.data>=start && e.data<=end).sort((a,b)=> a.data<b.data?-1:1);
  const cidCodigos = (student.cids && student.cids.length) ? student.cids : (student.cid?[student.cid]:[]);
  const diagAuto = cidCodigos.map(x=>{ const f=CID_LIST.find(y=>y.codigo===x); return f?`CID ${f.codigo} - ${f.legenda}`:`CID ${x}`; }).join('; ');
  const v = (k,def)=> esc(c[k]!=null ? c[k] : (def||''));
  const ta = (k,def)=> `<textarea class="hand" data-cad="${k}" rows="2" ${''}>${v(k,def)}</textarea>`;
  const inp = (k,def,w)=> `<input class="hand" data-cad="${k}" value="${v(k,def)}" style="width:${w||'60%'};">`;
  const cb = (grp,key,label)=> `<label class="cad-opt"><input type="checkbox" data-cadcb="${grp}.${key}" ${c[grp+'.'+key]?'checked':''}>${label}</label>`;
  const radio = (grp,key,label)=> `<label class="cad-opt"><input type="checkbox" data-cadrad="${grp}" data-cadval="${key}" ${c[grp]===key?'checked':''}>${label}</label>`;
  const gov = `<div class="cad-gov"><b>Governo de Mato Grosso</b><br>SECRETARIA DE ESTADO DE EDUCAÇÃO</div>`;
  const nomeHand = `<div class="cad-cab-aluno hand">${esc(student.nome)}</div>`;

  const capa = `<div class="cad-sheet" style="text-align:center; padding-top:90px; padding-bottom:90px;">
      ${gov}
      <div style="height:120px;"></div>
      <div style="font-size:36px; font-weight:800; color:#d9534f !important;">CADERNO DE CAMPO</div>
      <div style="font-size:24px; font-weight:800; color:#2a9bc4 !important; margin-top:6px;">Assistente da Educação Especial</div>
      <div style="height:110px;"></div>
      <div style="text-align:left; max-width:520px; margin:0 auto;">
        <div class="cad-idx"><span style="color:#2a6d9b !important; font-size:15px; white-space:nowrap;">Unidade Escolar:</span>${inp('capaEscola', student.escola, '100%')}</div>
        <div class="cad-idx"><span style="color:#2a6d9b !important; font-size:15px; white-space:nowrap;">Assistente:</span>${inp('capaAssistente', (appData.currentUserNome||''), '100%')}</div>
        <div class="cad-idx"><span style="font-size:15px;">&nbsp;</span>${inp('capaAluno', student.nome, '100%')}</div>
      </div>
    </div>`;

  const ident = `<div class="cad-sheet">
      ${gov}
      <div class="cad-h1">Identificação do(a) estudante:</div>
      ${nomeHand}
      <div class="cad-lbl cad-idx">Data de Nascimento: ${inp('nasc','', '200px')}</div>
      <div class="cad-lbl cad-idx">Ano e Turma: ${inp('turma', student.serie, '200px')}</div>
      <div class="cad-lbl cad-idx">Turno: ${inp('turno','', '260px')}</div>
      <div class="cad-lbl cad-idx">Período de Acompanhamento: ${inp('perIni', fmtDateBR(start), '120px')} a ${inp('perFim', fmtDateBR(end), '120px')}</div>

      <div class="cad-h1" style="margin-top:34px;">Informações básicas do(a) estudante:</div>
      <div class="cad-obs"><b>Observação:</b> Preenchimento inicial com apoio da equipe pedagógica/AEE e atualizar sempre que necessário.</div>

      <div class="cad-h2">2.1 Diagnóstico e informações educacionais:</div>
      <div class="cad-lbl">• Diagnóstico (quando informado à escola):</div>
      ${ta('diag', diagAuto)}
      <div class="cad-lbl">• Observações relevantes do diagnóstico para o contexto escolar:</div>
      ${ta('obsDiag')}

      <div class="cad-h2">• 2.2 Forma principal de comunicação:</div>
      <div>${CAD_COM.map(([k,l])=>cb('com',k,l)).join('')}${cb('com','outra','Outra:')}</div>
      ${ta('comOutra')}
      <div class="cad-lbl">• O que o estudante costuma comunicar com mais frequência?</div>
      ${ta('comFreq')}

      <div class="cad-h2">• 2.3 Alimentação – informações importantes:</div>
      <div class="cad-lbl">Forma de alimentação:</div>
      <div>${radio('alim','independente','Independente')}${radio('alim','parcial','Apoio parcial')}${radio('alim','total','Apoio total')}</div>
      <div class="cad-lbl">Texturas aceitas:</div>
      <div>${CAD_TEX.map(([k,l])=>cb('tex',k,l)).join('')}</div>

      <div class="cad-h2" style="margin-top:22px;">• Comunicação funcional e autonomia social:</div>
      <div>${CAD_FUN.map(([k,l])=>cb('fun',k,l)).join('<br>')}<br>${cb('fun','outros','Outro(s):')}</div>
      ${ta('funOutros')}

      <div class="cad-h2">• 3.3 Estratégias combinadas para alcançar os objetivos:</div>
      ${ta('estrategias')}

      <div class="cad-h2">3.4 Indicadores de progresso (como saber que está avançando)</div>
      <div class="cad-obs">Exemplo 1:<br>Nível de apoio necessário: O estudante precisa de menos ajuda para realizar a mesma atividade?</div>
      <div class="cad-lbl"><b>Registro do Progresso:</b></div>
      ${ta('progresso')}
    </div>`;

  const enc = `<div class="cad-sheet">
      ${gov}
      <div class="cad-h1">Encaminhamentos e Articulação</div>
      <div class="cad-obs"><b>Observação:</b> Relatar as possíveis articulações entre profissionais que precisam ser realizadas para melhorar o desempenho do(a) estudante.</div>
      ${ta('encaminhamentos')}
    </div>`;

  const dias = entries.map((e,i)=>{
    const rot = ((i%3)-1)*0.35;
    return `<div class="cad-dia" style="transform:rotate(${rot}deg);">
      <div class="cad-dia-data hand">${fmtDateBR(e.data).slice(0,6)+e.data.slice(2,4)}</div>
      <div class="hand cad-dia-txt" style="white-space:pre-wrap; background-image:repeating-linear-gradient(to bottom, transparent 0, transparent 32px, #8a8a8a 32px, #8a8a8a 33px); background-size:100% 34px;">${esc(cadTextoDia(e))}</div>
    </div>`;
  }).join('');
  const obs = `<div class="cad-sheet">
      ${gov}
      ${nomeHand}
      <div style="display:flex; justify-content:space-between; font-size:15px; margin:8px 0 10px;"><b>Observações Finais do Dia</b><span class="no-print" style="color:#777 !important; font-size:12px;">${uiState.bim}º bimestre ${uiState.bimYear}</span></div>
      ${dias || '<div style="font-size:13px; font-style:italic; color:#777 !important;">Nenhum registro neste bimestre.</div>'}
    </div>`;

  return `
    <div class="card printable-area caderno-seduc">
      <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:8px;">
        <button class="btn" id="btn-back-calendar-p">← Voltar ao calendário</button>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button class="cal-nav" id="bim-prev">‹</button>
          <span style="font-size:13px; font-weight:700; color:#B8860B;">${uiState.bim}º Bimestre ${uiState.bimYear}</span>
          <button class="cal-nav" id="bim-next">›</button>
          <button class="btn btn-gold" id="btn-save-caderno">💾 Salvar</button>
          <button class="btn btn-gold" id="btn-print-caderno">🖨 Imprimir</button>
        </div>
      </div>
      <div class="ai-disclaimer no-print">⚙️ <span>Modelo oficial de Caderno de Campo da SEDUC/MT. As "Observações Finais do Dia" são preenchidas sozinhas a partir dos registros diários do bimestre. Os demais campos são editáveis e ficam salvos no aluno.</span></div>
      ${capa}${ident}${enc}${obs}
    </div>`;
}

function renderPedagogicoReport(student){
  const [start,end] = bimestreRange(uiState.bimYear, uiState.bim);
  const entries = (appData.entries[student.id]||[]).filter(e=> e.data>=start && e.data<=end);
  const gerado = gerarRelatorioPedagogico(student, entries, uiState.bim, uiState.bimYear);
  const s = gerado.stats;
  return `
    <div class="card printable-area">
      <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:8px;">
        <button class="btn" id="btn-back-calendar-p">← Voltar ao calendário</button>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button class="cal-nav" id="bim-prev">‹</button>
          <span style="font-size:13px; font-weight:700; color:var(--titulo);">${uiState.bim}º Bimestre ${uiState.bimYear}</span>
          <button class="cal-nav" id="bim-next">›</button>
          <label style="display:flex; align-items:center; gap:6px; font-size:12.5px;"><input type="checkbox" id="incluir-fotos-pedagogico" style="width:auto;"> 📷 Incluir fotos</label>
          <button class="btn btn-gold" id="btn-print-pedagogico">${svg("imprimir")} Imprimir</button>
        </div>
      </div>

      <div class="ai-disclaimer no-print">⚙️ <span>Texto gerado automaticamente a partir dos registros do caderno de campo, com linguagem pedagógica alinhada à BNCC. Revise e edite antes de usar oficialmente — o texto abaixo é totalmente editável.</span></div>

      <div style="display:flex; align-items:center; gap:14px; border-bottom:1px solid var(--border); padding-bottom:16px; margin-bottom:18px;">
        <img src="${LOGO_PAPEL}" style="width:64px;height:auto;">
        <div>
          <div class="serif" style="font-size:20px;font-weight:700;color:var(--titulo);letter-spacing:1px;">MÁXIMUS</div>
          <div style="font-size:10px;color:var(--dim);letter-spacing:2px;text-transform:uppercase;">Assessoria Acadêmica</div>
        </div>
        <div style="margin-left:auto; text-align:right;">
          <div style="font-size:13px;color:var(--dim);">Relatório Pedagógico Bimestral</div>
          <div class="serif" style="font-size:16px;color:var(--titulo);font-weight:700;">${uiState.bim}º Bimestre de ${uiState.bimYear}</div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,auto); gap:6px 28px; font-size:13.5px; margin-bottom:20px;">
        <div><div class="label-mini">Aluno</div><div>${esc(student.nome)}</div></div>
        <div><div class="label-mini">Série / turma</div><div>${esc(student.serie)||'—'}</div></div>
        <div><div class="label-mini">Escola</div><div>${esc(student.escola)||'—'}</div></div>
        <div><div class="label-mini">CID</div><div>${esc((student.cids&&student.cids.length)?student.cids.join(', '):'')||'—'}</div></div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(5,1fr); gap:10px; margin-bottom:22px;">
        ${[['Dias registrados',s.totalDias],['Presenças',s.presentes],['Faltas',s.faltas],['Frequência',s.pctPresenca+'%'],['Ativ. realizadas',`${s.real} (${s.pctReal}%)`]].map(([label,val])=>`
          <div style="background:var(--panel-alt); border:1px solid var(--border-soft); border-radius:8px; padding:10px 12px;">
            <div style="font-size:10px;color:var(--dim);text-transform:uppercase;letter-spacing:.4px;">${label}</div>
            <div class="serif" style="font-size:18px;font-weight:700;color:var(--titulo);">${val}</div>
          </div>
        `).join('')}
      </div>

      <div class="no-print" style="margin:22px 0; border:1px solid var(--border-soft); border-radius:10px; padding:16px 18px; background:var(--panel-alt);">
        <div class="label-mini" style="color:var(--titulo); margin-bottom:8px;">📎 Relatórios anteriores deste aluno (opcional)</div>
        <div style="font-size:12px; color:var(--dim); margin-bottom:12px;">Cole o texto ou envie um arquivo (.txt, .pdf ou .docx) de pareceres/relatórios anteriores. A IA vai usá-los como base para escrever a <strong>evolução</strong> do aluno, comparando com os registros deste período.</div>
        <div id="relatorios-anteriores-lista" style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
          ${(student.relatoriosAnteriores||[]).length===0 ? `<div style="font-size:12.5px; color:var(--dim); font-style:italic;">Nenhum relatório anterior cadastrado ainda.</div>` : (student.relatoriosAnteriores||[]).map(r=>`
            <div style="display:flex; justify-content:space-between; align-items:center; background:var(--panel); border:1px solid var(--border-soft); border-radius:7px; padding:8px 10px;">
              <div><strong style="font-size:12.5px;">${esc(r.titulo||'Relatório')}</strong> <span style="font-size:11px; color:var(--dim);">— ${fmtDateBR(r.data)} — ${r.texto.length} caracteres</span></div>
              <button class="btn btn-danger" data-remove-relatorio="${r.id}" style="padding:4px 10px; font-size:11.5px;">Remover</button>
            </div>
          `).join('')}
        </div>
        <div class="grid3">
          <label class="field"><span>Título</span><input id="f-rel-titulo" placeholder="Ex: Parecer 1º Bimestre 2026"></label>
          <label class="field"><span>Data</span><input type="date" id="f-rel-data" value="${todayISO()}"></label>
          <label class="field"><span>Anexar arquivo .txt, .pdf ou .docx (opcional)</span><input type="file" id="f-rel-arquivo" accept=".txt,.pdf,.docx"></label>
        </div>
        <label class="field" style="margin-top:10px;"><span>Texto do relatório</span><textarea id="f-rel-texto" rows="4" placeholder="Cole aqui o texto do relatório/parecer anterior..."></textarea></label>
        <button class="btn btn-gold" id="btn-add-relatorio-anterior" style="margin-top:10px;">+ Adicionar relatório anterior</button>
      </div>

      <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <div class="label-mini" style="font-size:11px;color:var(--titulo);">Relatório pedagógico (editável)</div>
        <button class="btn btn-gold" id="btn-ia-relatorio">🤖 Gerar com IA (Claude)</button>
      </div>

      <textarea id="pedagogico-text" style="min-height:340px; font-size:13.5px; line-height:1.6; resize:vertical;">${esc(gerado.texto)}</textarea>

      <div id="pedagogico-photos-section" style="display:none; margin-top:20px;">
        <div class="label-mini" style="font-size:11px;color:var(--titulo);margin-bottom:10px;">Anexo fotográfico — registro das atividades</div>
        <div style="display:flex; flex-direction:column; gap:14px;">
          ${entries.filter(e=>e.fotosCount).map(e=>`
            <div>
              <div style="font-size:12.5px; font-weight:700; color:var(--dim); margin-bottom:6px;">${fmtDateBR(e.data)}</div>
              <div class="report-photos" id="report-photos-${e.id}" style="display:flex; gap:8px; flex-wrap:wrap;"></div>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="margin-top:36px; display:flex; justify-content:space-between; font-size:12.5px; color:var(--dim);">
        <div>Data: ____ / ____ / ______</div>
        <div>Assinatura: __________________________________</div>
      </div>
    </div>
  `;
}

/* ============ PEI ============ */
function renderPEI(student){
  const f = uiState.peiForm || {
    modelo:'municipal', segmento:'fund1', componente:'todas', periodicidade:'bimestral',
    ano:(new Date()).getFullYear(), bim:getBimestre(new Date()),
    dataInicio: todayISO(),
    cids: (student.cids||[]).map(x=>x.trim().toUpperCase()).filter(Boolean),
    cidCustom:'', potencialidades:'', dificuldades:'',
  };
  uiState.peiForm = f;
  const seg = SEGMENT_AREAS[f.segmento];

  return `
    <div class="main-panel">
      <div class="card no-print" style="margin-bottom:20px;">
        <div class="tab-badge">Gerar PEI</div>
        <div class="serif" style="font-size:19px;font-weight:700;color:var(--titulo);margin:8px 0 16px;">Plano Educacional Individualizado — ${esc(student.nome)}</div>

        <div class="grid3">
          <label class="field"><span>Modelo</span>
            <select id="pei-modelo">
              <option value="municipal" ${f.modelo==='municipal'?'selected':''}>Municipal (SEMECEL)</option>
              <option value="estadual" ${f.modelo==='estadual'?'selected':''}>Estadual (SEDUC)</option>
            </select>
          </label>
          <label class="field"><span>Segmento</span>
            <select id="pei-segmento">
              ${Object.entries(SEGMENT_AREAS).map(([k,v])=>`<option value="${k}" ${f.segmento===k?'selected':''}>${v.label}</option>`).join('')}
            </select>
          </label>
          <label class="field"><span>Ano letivo</span><input type="number" id="pei-ano" value="${f.ano}" min="2024" max="2040"></label>
        </div>

        <div style="margin-top:12px;">
          <label class="field"><span>Área / disciplina (a sua área — gera o PEI só dela)</span>
            <select id="pei-componente">
              <option value="todas" ${f.componente==='todas'?'selected':''}>— Documento completo (todas as áreas) —</option>
              ${seg.areas.map(area=>`
                <optgroup label="${esc(area.nome)}">
                  ${area.componentes.map(c=>`<option value="${esc(c)}" ${f.componente===c?'selected':''}>${esc(c)}</option>`).join('')}
                </optgroup>
              `).join('')}
            </select>
          </label>
        </div>

        <div class="grid3" style="margin-top:12px;">
          <label class="field"><span>Periodicidade</span>
            <select id="pei-periodicidade">
              <option value="quinzenal" ${f.periodicidade==='quinzenal'?'selected':''}>Quinzenal</option>
              <option value="mensal" ${f.periodicidade==='mensal'?'selected':''}>Mensal</option>
              <option value="bimestral" ${f.periodicidade==='bimestral'?'selected':''}>Bimestral</option>
            </select>
          </label>
          <div id="pei-bim-wrap" style="display:${f.periodicidade==='bimestral'?'block':'none'};">
            <label class="field"><span>Bimestre</span>
              <select id="pei-bim">
                ${[1,2,3,4].map(b=>`<option value="${b}" ${f.bim===b?'selected':''}>${b}º Bimestre</option>`).join('')}
              </select>
            </label>
          </div>
          <div id="pei-data-wrap" style="display:${f.periodicidade!=='bimestral'?'block':'none'};">
            <label class="field"><span>Data de início</span><input type="date" id="pei-data-inicio" value="${f.dataInicio}"></label>
          </div>
        </div>

        <div style="margin-top:16px;">
          <span class="label-mini" style="color:var(--titulo);">CID(s) do(a) estudante</span>
          <div class="cid-check-grid" style="margin-top:8px;">
            ${CID_LIST.map(c=>`
              <label class="cid-check-item">
                <input type="checkbox" data-cid-check value="${c.codigo}" ${f.cids.includes(c.codigo)?'checked':''}>
                <span><strong>${c.codigo}</strong> — ${c.legenda}</span>
              </label>
            `).join('')}
          </div>
          <label class="field" style="margin-top:8px;"><span>CID adicional (se não estiver na lista)</span><input id="pei-cid-custom" value="${esc(f.cidCustom)}" placeholder="Ex: F84.9"></label>
        </div>

        <div class="grid2" style="margin-top:16px;">
          <label class="field"><span>Potencialidades (habilidades já consolidadas)</span><textarea id="pei-potencialidades" style="min-height:70px;">${esc(f.potencialidades)}</textarea></label>
          <label class="field"><span>Dificuldades / necessidades específicas</span><textarea id="pei-dificuldades" style="min-height:70px;">${esc(f.dificuldades)}</textarea></label>
        </div>

        <button class="btn btn-gold" id="btn-gerar-pei" style="width:100%; padding:11px 0; margin-top:18px;">Gerar PEI</button>
      </div>

      <div class="card printable-area" id="pei-output-wrap" style="display:none;">
        <div class="no-print" style="display:flex; justify-content:space-between; margin-bottom:16px;">
          <button class="btn" id="btn-back-pei">← Voltar ao caderno de campo</button>
          <button class="btn btn-gold" id="btn-print-pei">${svg("imprimir")} Imprimir PEI</button>
        </div>
        <div class="ai-disclaimer no-print">⚙️ <span>Estrutura, texto pedagógico e busca de habilidades BNCC gerados automaticamente a partir da base oficial da BNCC (bncc.dev, dados MEC). Revise todo o conteúdo antes de oficializar.</span></div>
        <div id="pei-output"></div>
      </div>
    </div>
  `;
}

function renderBNCCPicker(componente, label, wrapperId, sugerirUid){
  const suggestBtn = sugerirUid ? `<button type="button" class="btn btn-gold no-print" data-ia-sugerir-adaptada="${sugerirUid}" data-componente-sugerir="${esc(componente)}" style="margin-bottom:6px;">🤖 Sugerir com IA (baseado na turma)</button>` : '';
  return `
    <div>
      <div class="label-mini" style="color:var(--dim); margin-bottom:4px;">${esc(label)}</div>
      ${suggestBtn}
      <div class="bncc-picker" ${wrapperId?`id="${esc(wrapperId)}"`:''} data-componente="${esc(componente)}">
        <input type="text" class="bncc-search no-print" placeholder="Buscar por código ou palavra-chave...">
        <div class="bncc-results no-print"></div>
        <div class="bncc-selected"></div>
      </div>
    </div>
  `;
}

function wireAllBNCCPickers(){
  document.querySelectorAll('.bncc-picker').forEach(picker=>{
    const componente = picker.dataset.componente;
    const pool = BNCC_SKILLS[componente] || [];
    const searchInput = picker.querySelector('.bncc-search');
    const results = picker.querySelector('.bncc-results');
    const selected = picker.querySelector('.bncc-selected');
    searchInput.addEventListener('input', ()=>{
      const q = searchInput.value.trim().toLowerCase();
      if(q.length<2){ results.innerHTML=''; return; }
      const codeMatches = pool.filter(s=> s.codigo.toLowerCase().includes(q));
      const textMatches = pool.filter(s=> !s.codigo.toLowerCase().includes(q) && s.texto.toLowerCase().includes(q));
      const matches = [...codeMatches, ...textMatches].slice(0,15);
      const etapaLabel = { EI:'Infantil', EF:'Fundamental', EM:'Médio' };
      results.innerHTML = matches.length ? matches.map(s=>`<div class="bncc-result-item" data-codigo="${esc(s.codigo)}"><span style="display:inline-block; font-size:9.5px; font-weight:700; color:#8a7332; background:#F3EAD0; border-radius:4px; padding:1px 5px; margin-right:5px; vertical-align:middle;">${etapaLabel[s.et]||s.et||''}</span><strong>${esc(s.codigo)}</strong> — ${esc(s.texto.length>100?s.texto.slice(0,100)+'…':s.texto)}</div>`).join('') : '<div class="bncc-result-empty">Nenhuma habilidade encontrada nesta área.</div>';
      results.querySelectorAll('.bncc-result-item').forEach(item=>{
        item.addEventListener('click', ()=>{
          const cod = item.dataset.codigo;
          if(selected.querySelector(`[data-codigo="${CSS.escape(cod)}"]`)) { searchInput.value=''; results.innerHTML=''; return; }
          const skill = pool.find(s=>s.codigo===cod);
          if(!skill) return;
          const chip = document.createElement('div');
          chip.className='bncc-chip';
          chip.dataset.codigo = cod;
          chip.innerHTML = `<button type="button" class="bncc-chip-remove no-print">✕</button><strong>${esc(skill.codigo)}</strong> — ${esc(skill.texto)}`;
          chip.querySelector('.bncc-chip-remove').addEventListener('click', ()=> chip.remove());
          selected.appendChild(chip);
          searchInput.value=''; results.innerHTML='';
        });
      });
    });
  });
}

function renderOptionPicker(options, label){
  return `
    <div>
      <div class="label-mini" style="color:var(--dim); margin-bottom:4px;">${esc(label)}</div>
      <div class="option-picker">
        <div class="option-picker-list no-print">
          ${options.map(o=>`<button type="button" class="option-picker-item" data-value="${esc(o)}">${esc(o)}</button>`).join('')}
        </div>
        <div class="bncc-selected"></div>
      </div>
    </div>
  `;
}
function wireAllOptionPickers(){
  document.querySelectorAll('.option-picker').forEach(picker=>{
    const selected = picker.querySelector('.bncc-selected');
    picker.querySelectorAll('.option-picker-item').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const val = btn.dataset.value;
        if(selected.querySelector(`[data-val="${CSS.escape(val)}"]`)) return;
        const chip = document.createElement('div');
        chip.className='bncc-chip';
        chip.dataset.val = val;
        chip.innerHTML = `<button type="button" class="bncc-chip-remove no-print">✕</button>${esc(val)}`;
        chip.querySelector('.bncc-chip-remove').addEventListener('click', ()=>chip.remove());
        selected.appendChild(chip);
      });
    });
  });
}

let peiSubjectCounter = 0;
function buildSubjectTableRows(componente, cidCodigos, modeloEstadual){
  const bloco = gerarBlocoComponente(componente, cidCodigos.length?cidCodigos:['']);
  const uid = 'subj'+(peiSubjectCounter++);
  const pickerTurma = renderBNCCPicker(componente, 'Buscar e adicionar habilidade(s)', 'turma-'+uid);
  const pickerAdaptada = renderBNCCPicker(componente, 'Buscar e adicionar habilidade(s) adaptada(s) — pode escolher de qualquer etapa/ano', 'adaptada-'+uid, uid);
  const iaBtnRow = `<tr class="no-print"><td colspan="2" style="text-align:right; background:var(--panel-alt);"><button type="button" class="btn btn-gold" data-ia-componente="${uid}" data-componente-nome="${esc(componente)}">🤖 Gerar conteúdo com IA</button></td></tr>`;
  if(modeloEstadual){
    return `
      <tr><th colspan="2">${esc(componente)} │ Professor(a): ${esc(currentUser().nome)} │ Assinatura:</th></tr>
      ${iaBtnRow}
      <tr><th style="width:22%;">Unidades Temáticas</th><td><textarea>${esc(bloco.unidade)}</textarea></td></tr>
      <tr><th>Objetos de Conhecimento</th><td><textarea id="objconh-${uid}"></textarea></td></tr>
      <tr><th>Habilidades acadêmicas para a turma</th><td>${pickerTurma}</td></tr>
      <tr><th>Habilidades acadêmicas para o(a) estudante</th><td>${pickerAdaptada}</td></tr>
      <tr><th>Metodologia / Recursos didáticos</th><td><textarea id="metodologia-${uid}" style="min-height:80px;">${esc(bloco.metodologia)}</textarea></td></tr>
      <tr><th>Avaliação</th><td><textarea id="avaliacao-${uid}">${esc(bloco.avaliacao)}</textarea></td></tr>
    `;
  }
  return `
    <tr><th colspan="2">${esc(componente)}</th></tr>
    ${iaBtnRow}
    <tr><th style="width:22%;">Período do planejamento (data inicial e final)</th><td><input placeholder="__/__/____ a __/__/____"></td></tr>
    <tr><th>Unidades Temáticas</th><td><textarea>${esc(bloco.unidade)}</textarea></td></tr>
    <tr><th>Objetos de Conhecimento</th><td><textarea id="objconh-${uid}"></textarea></td></tr>
    <tr><th>Objetivos de aprendizagem</th><td><textarea id="objetivos-${uid}">${esc(bloco.objetivos)}</textarea></td></tr>
    <tr><th>Habilidade BNCC (turma)</th><td>${pickerTurma}</td></tr>
    <tr><th>Habilidade BNCC (adaptada ao estudante)</th><td>${pickerAdaptada}</td></tr>
    <tr><th>Atividades Diárias</th><td><textarea></textarea></td></tr>
    <tr><th>Adaptações necessárias (recursos, estratégias, metodologia)</th><td><textarea id="metodologia-${uid}" style="min-height:80px;">${esc(bloco.metodologia)}</textarea></td></tr>
    <tr><th>Avaliação (necessidades de ajustes, considerando os próximos planejamentos)</th><td><textarea id="avaliacao-${uid}">${esc(bloco.avaliacao)}</textarea></td></tr>
  `;
}

function buildPEIHTML(student, f){
  const cidCodigos = [...f.cids];
  if(f.cidCustom && f.cidCustom.trim()) cidCodigos.push(f.cidCustom.trim().toUpperCase());
  const cidLegendas = cidCodigos.map(c=>{
    const found = CID_LIST.find(x=>x.codigo===c);
    return found ? `${found.codigo} — ${found.legenda}` : c;
  });
  const periodo = peiPeriodo(f.periodicidade, f.ano, f.bim, f.dataInicio);
  const seg = SEGMENT_AREAS[f.segmento];
  const cidTextos = cidCodigos.map(cidContext).filter(Boolean);
  const potenc = (f.potencialidades && f.potencialidades.trim()) || GENERIC_POTENCIALIDADE;
  const isEstadual = f.modelo==='estadual';
  const logoSrc = isEstadual ? `data:image/png;base64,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` : `data:image/png;base64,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`;

  let html = `<div style="text-align:center; margin-bottom:16px;"><img src="${logoSrc}" style="max-height:70px; max-width:100%;"></div>`;

  if(isEstadual){
    html += `
      <div style="text-align:center; margin-bottom:16px;"><div class="serif" style="font-size:17px; font-weight:700;">PLANO EDUCACIONAL INDIVIDUALIZADO (PEI)</div></div>
      <table class="pei-table"><tr><th>UNIDADE ESCOLAR</th></tr><tr><td><input value="${esc(student.escola)||''}" style="text-align:center; font-weight:700;"></td></tr></table>

      <table class="pei-table">
        <tr><th colspan="4">1 - IDENTIFICAÇÃO DO ESTUDANTE</th></tr>
        <tr><th style="width:25%;">Nome do estudante</th><td colspan="3">${esc(student.nome)}</td></tr>
        <tr><th>Data de nascimento</th><td><input type="date"></td><th style="width:20%;">Ano de escolaridade / turma</th><td>${esc(student.serie)||''}</td></tr>
        <tr><th>Deficiência ou condição</th><td colspan="3">${cidLegendas.map(esc).join('<br>')||'—'}</td></tr>
        <tr><th>Pais / responsáveis</th><td colspan="3"><input></td></tr>
      </table>

      <table class="pei-table">
        <tr><th colspan="4">2 - CALENDÁRIO DE EXECUÇÃO DO PEI</th></tr>
        <tr><th style="width:25%;">Delimitação temporal</th><td>${esc(periodo.label)}</td><th style="width:20%;">Início</th><td>${fmtDateBR(periodo.start)}</td></tr>
        ${periodo.revisoes.length?`<tr><th>Revisões</th><td colspan="3">1ª Revisão: ${fmtDateBR(periodo.revisoes[0])} · 2ª Revisão: ${fmtDateBR(periodo.revisoes[1])} · Término: ${fmtDateBR(periodo.end)}</td></tr>`:`<tr><th>Término</th><td colspan="3">${fmtDateBR(periodo.end)}</td></tr>`}
        <tr><th>Avaliação inicial</th><td colspan="3"><textarea style="min-height:100px;">${esc(cidTextos.join(' '))}</textarea></td></tr>
      </table>

      <table class="pei-table"><tr><th>3 - INFORMAÇÕES SOBRE O/A ESTUDANTE</th></tr><tr><td><textarea style="min-height:70px;"></textarea></td></tr></table>

      <table class="pei-table">
        <tr><th colspan="2">4 - IDENTIFICAÇÃO DOS DOCENTES</th></tr>
        <tr><th style="width:35%;">Professores regentes</th><td><textarea></textarea></td></tr>
        <tr><th>Professor da Sala de Recursos Multifuncionais (AEE/SRM)</th><td><input></td></tr>
        <tr><th>Profissional de apoio especializado (quando houver)</th><td><input value="${esc(currentUser().role==='professor'?currentUser().nome:'')}"></td></tr>
      </table>

      <table class="pei-table"><tr><th>5 - ORIENTAÇÃO COLABORATIVA</th></tr><tr><th style="width:20%;">Família</th><td><textarea></textarea></td></tr></table>

      <table class="pei-table">
        <tr><th colspan="2">6 - CARACTERIZAÇÃO DA APRENDIZAGEM</th></tr>
        <tr><th style="width:20%;">Potencialidades</th><td><textarea>${esc(potenc)}</textarea></td></tr>
        <tr><th>Dificuldades</th><td>
          <button type="button" class="btn btn-gold no-print" data-ia-dificuldades="dif-estadual" style="margin-bottom:6px;">🤖 Gerar com IA</button>
          <textarea id="dificuldades-estadual">${esc(f.dificuldades)}</textarea>
        </td></tr>
      </table>
    `;
  } else {
    html += `
      <div style="text-align:center; margin-bottom:14px;"><div class="serif" style="font-size:15px; font-weight:700;">DEPARTAMENTO DE GESTÃO DE EDUCAÇÃO INCLUSIVA</div></div>
      <table class="pei-table"><tr><th>(PEI) - PLANO EDUCACIONAL INDIVIDUALIZADO</th></tr></table>

      <table class="pei-table">
        <tr><th colspan="2">1 - IDENTIFICAÇÃO DA UNIDADE ESCOLAR</th></tr>
        <tr><th style="width:30%;">Nome da Unidade Educacional</th><td><input value="${esc(student.escola)||''}"></td></tr>
        <tr><th>Endereço</th><td><input></td></tr>
        <tr><th>Telefone</th><td><input></td></tr>
        <tr><th>Ano</th><td><input value="${f.ano}"></td></tr>
        <tr><th>Diretor(a) da unidade</th><td><input></td></tr>
        <tr><th>Coordenador(a) da unidade</th><td><input></td></tr>
      </table>

      <table class="pei-table">
        <tr><th colspan="2">2 - IDENTIFICAÇÃO DAS(OS) DOCENTES</th></tr>
        <tr><th style="width:30%;">Docentes</th><td><input value="${esc(currentUser().nome)}"></td></tr>
        <tr><th>Estagiárias(os)</th><td><input></td></tr>
        <tr><th>AEE — frequenta o atendimento?</th><td><input placeholder="( ) sim  ( ) não"></td></tr>
        <tr><th>Nome da(o) docente do AEE</th><td><input></td></tr>
      </table>

      <table class="pei-table">
        <tr><th colspan="2">3 - CALENDÁRIO DE EXECUÇÃO DO PEI</th></tr>
        <tr><th style="width:30%;">Mês de referência</th><td>${esc(periodo.label)} — ${fmtDateBR(periodo.start)} a ${fmtDateBR(periodo.end)}</td></tr>
      </table>

      <table class="pei-table">
        <tr><th colspan="2">4 - IDENTIFICAÇÃO DA(O) ESTUDANTE</th></tr>
        <tr><th style="width:30%;">Nome da(o) estudante</th><td>${esc(student.nome)}</td></tr>
        <tr><th>Data de nascimento / Ano</th><td><input type="date"> · ${f.ano}</td></tr>
        <tr><th>Pais/responsáveis</th><td><input></td></tr>
      </table>

      <table class="pei-table">
        <tr><th colspan="2">5 - INFORMAÇÕES SOBRE O/A ESTUDANTE</th></tr>
        <tr><td colspan="2"><textarea style="min-height:80px;">${esc(cidTextos.join(' '))}</textarea></td></tr>
        <tr><th colspan="2">Orientações de outras(os) profissionais (quando houver)</th></tr>
        <tr><td colspan="2"><textarea></textarea></td></tr>
      </table>

      <table class="pei-table">
        <tr><th colspan="2">CARACTERIZAÇÃO PARA APRENDIZAGEM</th></tr>
        <tr><th style="width:50%;">Potencialidades</th><th>Habilidades a serem desenvolvidas</th></tr>
        <tr><td><textarea>${esc(potenc)}</textarea></td><td>
          <button type="button" class="btn btn-gold no-print" data-ia-dificuldades="dif-municipal" style="margin-bottom:6px;">🤖 Gerar com IA</button>
          <textarea id="dificuldades-municipal">${esc(f.dificuldades)}</textarea>
        </td></tr>
      </table>

      <table class="pei-table">
        <tr><th style="width:30%;">7 - Necessidades educacionais específicas</th><th>Estratégias para auxiliar no desenvolvimento</th></tr>
        ${['Comunicação','Interação','Brincadeiras','Higiene','Alimentação','Locomoção','Outras'].map(n=>`
          <tr><td><strong>${n}</strong></td><td><textarea></textarea></td></tr>
        `).join('')}
      </table>
    `;
  }

  seg.areas.forEach(area=>{
    const comps = f.componente==='todas' ? area.componentes : area.componentes.filter(c=>c===f.componente);
    if(comps.length===0) return;
    html += `<div class="pei-area-title">${esc(area.nome)}</div>`;
    comps.forEach(componente=>{
      html += `<table class="pei-table">${buildSubjectTableRows(componente, cidCodigos, isEstadual)}</table>`;
    });
  });

  const periodoLabelParecer = periodo.label;
  const parecerTexto = gerarParecerPEI(student, potenc, f.dificuldades, periodoLabelParecer);

  if(isEstadual){
    html += `
      <div class="pei-area-title">Habilidades Funcionais para o(a) Estudante</div>
      <table class="pei-table">
        <tr><th>Habilidades Funcionais</th><th>Estratégias Funcionais</th><th>Avaliação das Habilidades Desenvolvidas</th></tr>
        <tr>
          <td>${renderBNCCPicker('__todas__', 'Buscar habilidade (qualquer etapa/componente)')}</td>
          <td>${renderOptionPicker(ESTRATEGIAS_FUNCIONAIS_OPTIONS, 'Selecionar estratégias')}</td>
          <td>${renderOptionPicker(AVALIACAO_FUNCIONAL_OPTIONS, 'Selecionar formas de avaliação')}</td>
        </tr>
      </table>
      <div class="pei-area-title">Parecer (Relatório Semestral)</div>
      <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <div class="ai-disclaimer" style="margin-bottom:0; flex:1; margin-right:10px;">⚙️ <span>Parecer gerado automaticamente com base nas potencialidades, dificuldades e período informados. Revise e ajuste antes de utilizar.</span></div>
        <button class="btn btn-gold" id="btn-ia-parecer" style="white-space:nowrap;">🤖 Gerar com IA</button>
      </div>
      <table class="pei-table"><tr><td><textarea id="pei-parecer-text" style="min-height:120px;">${esc(parecerTexto)}</textarea></td></tr></table>
    `;
  }

  html += `
    <div style="margin-top:30px; display:flex; flex-direction:column; gap:30px; font-size:12.5px; color:var(--dim);">
      <div style="text-align:center;">__________________________________<br>Assinatura do(a) professor(a) regente</div>
      <div style="text-align:center;">__________________________________<br>Assinatura da coordenação pedagógica</div>
    </div>
  `;

  return html;
}


function renderUserManagement(){
  const escolasList = [...new Set(appData.users.map(u=>u.escola).filter(Boolean))].sort();
  const filtro = uiState.userEscolaFiltro || 'todas';
  const usersFiltrados = filtro==='todas' ? appData.users : appData.users.filter(u=>u.escola===filtro);
  const pendentes = appData.users.filter(u=>u.status && u.status!=='ativo');
  const provider = getIAProvider();
  const claudeKey = getAnthropicKey();
  const geminiKey = getGeminiKey();
  const groqKey = getGroqKey();
  return `
    <div class="main-panel">
      ${pendentes.length>0?`
        <div class="ai-disclaimer" style="background:#FBF1DA; border-color:#E9D9A8; color:#6B4A00;">
          ⚠️ <span><strong>${pendentes.length} conta(s) aguardando aprovação.</strong> Novas contas de Professor/Auxiliar e Gestor só ganham acesso depois que você aprovar aqui embaixo.</span>
        </div>
      `:''}

      <div class="card" style="margin-bottom:20px;">
        <div class="tab-badge">Configurar IA</div>
        <div class="serif" style="font-size:18px;font-weight:700;color:var(--titulo);margin:8px 0 6px;">🤖 Geração de relatórios e pareceres por IA</div>
        <div style="font-size:12px; color:var(--dim); margin-bottom:6px;">Só a sua conta consegue ver e usar estas chaves. Cada professor coloca a própria em Minha chave de IA.</div>
        <div class="ai-disclaimer" style="margin-bottom:14px;">🔄 <span>Preencha as chaves que tiver (todas opcionais). O app tenta primeiro o "provedor preferido"; se ele falhar (fora do ar, sobrecarregado), tenta automaticamente os outros, em cascata.</span></div>

        <label class="field" style="margin-bottom:12px;"><span>Provedor preferido (tentado primeiro)</span>
          <select id="ia-provider-select">
            <option value="claude" ${provider==='claude'?'selected':''}>Claude (Anthropic) — pago, alta qualidade</option>
            <option value="gemini" ${provider==='gemini'?'selected':''}>Gemini (Google) — gratuito, dados podem treinar modelos do Google</option>
            <option value="groq-llama" ${provider==='groq-llama'?'selected':''}>Groq — GPT-OSS 120B — gratuito, sem cartão de crédito</option>
            <option value="groq-kimi" ${provider==='groq-kimi'?'selected':''}>Groq — GPT-OSS 20B — gratuito, sem cartão de crédito</option>
          </select>
        </label>
        <div style="font-size:11px; color:var(--dim); margin-top:-6px; margin-bottom:12px;">Llama e Kimi K2 usam a mesma chave do Groq (só uma chave é necessária pros dois).</div>

        <div class="grid2">
          <div>
            <label class="field"><span>Chave de API — Claude (Anthropic)</span>
              <div class="pw-wrap"><input type="password" id="ia-claude-key" value="${esc(claudeKey)}" placeholder="sk-ant-..."><button type="button" class="pw-eye" data-toggle-pw="ia-claude-key">👁</button></div>
            </label>
            <div style="font-size:11px; color:var(--dim); margin-top:4px;">Obtenha em console.anthropic.com (pago, por uso)</div>
          </div>
          <div>
            <label class="field"><span>Chave de API — Gemini (Google)</span>
              <div class="pw-wrap"><input type="password" id="ia-gemini-key" value="${esc(geminiKey)}" placeholder="AIza..."><button type="button" class="pw-eye" data-toggle-pw="ia-gemini-key">👁</button></div>
            </label>
            <div style="font-size:11px; color:var(--dim); margin-top:4px;">Obtenha gratuitamente em aistudio.google.com</div>
          </div>
          <div>
            <label class="field"><span>Chave de API — Groq (Llama)</span>
              <div class="pw-wrap"><input type="password" id="ia-groq-key" value="${esc(groqKey)}" placeholder="gsk_..."><button type="button" class="pw-eye" data-toggle-pw="ia-groq-key">👁</button></div>
            </label>
            <div style="font-size:11px; color:var(--dim); margin-top:4px;">Obtenha gratuitamente em console.groq.com/keys</div>
          </div>
        </div>

        <button class="btn btn-gold" id="btn-save-ia-config" style="margin-top:14px;">Salvar configuração de IA</button>
        <div id="ia-config-saved-msg" style="display:none; margin-top:8px; font-size:12.5px; color:var(--green);">✅ Configuração salva.</div>
      </div>

      ${renderEspacoCard()}
      ${renderCalendarioBimestresCard()}

      <div class="card">
        <div class="tab-badge">Gerenciar usuários</div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin:8px 0 16px;">
          <div class="serif" style="font-size:20px;font-weight:700;color:var(--titulo);">Contas do sistema</div>
          ${escolasList.length>0?`
            <select id="user-escola-filter" style="width:auto; font-size:12.5px; padding:6px 8px;">
              <option value="todas" ${filtro==='todas'?'selected':''}>Todas as escolas</option>
              ${escolasList.map(e=>`<option value="${esc(e)}" ${filtro===e?'selected':''}>${esc(e)}</option>`).join('')}
            </select>
          `:''}
        </div>
        <div class="rolagem"><table class="users-table">
          <thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>CPF</th><th>Escola</th><th>Papel</th><th>Status</th><th>Pagamento</th><th>Ações</th></tr></thead>
          <tbody>
            ${usersFiltrados.map(u=>{
              const pendente = u.status && u.status!=='ativo';
              const isDevUser = u.role==='desenvolvedor';
              return `
              <tr ${pendente?'style="background:#FBF1DA;"':''}>
                <td>${esc(u.nome)}</td>
                <td>${esc(u.email)}</td>
                <td>${fmtPhone(u.telefone)}</td>
                <td>${fmtCPF(u.cpf)}</td>
                <td>${esc(u.escola)||'—'}</td>
                <td>
                  <select data-role-select="${u.id}" style="width:auto; padding:5px 8px; font-size:12.5px;">
                    <option value="professor" ${u.role==='professor'?'selected':''}>Professor/Auxiliar</option>
                    ${u.role==='gestor'?`<option value="gestor" selected>Gestor</option>`:''}
                    <option value="desenvolvedor" ${u.role==='desenvolvedor'?'selected':''}>Administrador</option>
                  </select>
                </td>
                <td>${pendente?'⏳ Pendente':'✅ Ativo'}</td>
                <td style="white-space:nowrap;">
                  ${isDevUser ? '—' : (()=>{
                    const dias = diasRestantes(u.pagamentoExpira);
                    const vencido = dias!==null && dias<0;
                    let statusTxt;
                    if(dias===null) statusTxt = '⏳ Não pago';
                    else if(vencido) statusTxt = `❌ Venceu há ${Math.abs(dias)} dia(s)`;
                    else statusTxt = `✅ Válido por ${dias} dia(s) (até ${fmtDateBR(isoLocal(new Date(u.pagamentoExpira)))})`;
                    const btnLabel = (dias===null || vencido) ? 'Marcar como pago (30 dias)' : 'Renovar +30 dias';
                    return `
                      <span style="display:block; margin-bottom:4px;">${statusTxt}</span>
                      ${u.cancelamentoSolicitado?`<span style="display:block; margin-bottom:4px; color:var(--red); font-weight:700;">🔴 Cancelamento solicitado</span>`:''}
                      <button class="btn" data-pay-user="${u.id}">${btnLabel}</button>
                      ${dias!==null?`<button class="btn btn-danger" data-revoke-user="${u.id}" style="margin-left:4px;">Revogar</button>`:''}
                    `;
                  })()}
                </td>
                <td style="white-space:nowrap;">
                  ${pendente?`<button class="btn btn-gold" data-approve-user="${u.id}" style="margin-right:4px;">Aprovar</button>`:''}
                  <button class="btn" data-reset-pw="${u.id}" style="margin-right:4px;">Enviar redefinição de senha</button>
                  ${u.id!==session.userId?`<button class="btn btn-danger" data-delete-user="${u.id}">Excluir</button>`:''}
                </td>
              </tr>
            `;}).join('')}
          </tbody>
        </table></div>
      </div>
    </div>
  `;
}

function renderEscolasManagement(){
  const totalMunicipais = appData.escolas.filter(e=>e.rede==='municipal').length;
  const totalEstaduais = appData.escolas.filter(e=>e.rede==='estadual').length;
  return `
    <div class="main-panel">
      <div class="card">
        <div class="tab-badge">Gerenciar escolas</div>
        <div class="serif" style="font-size:20px;font-weight:700;color:var(--titulo);margin:8px 0 4px;">Rede de escolas</div>
        <div style="font-size:12px; color:var(--dim); margin-bottom:16px;">${totalMunicipais} municipal(is) · ${totalEstaduais} estadual(is)</div>

        <div class="grid3" style="align-items:end; margin-bottom:22px;">
          <label class="field full"><span>Nome da escola</span><input id="nova-escola-nome" placeholder="Ex: EMEB Fulano de Tal"></label>
          <label class="field"><span>Rede</span>
            <select id="nova-escola-rede">
              <option value="municipal">Municipal</option>
              <option value="estadual">Estadual</option>
            </select>
          </label>
          <button class="btn btn-gold" id="btn-add-escola">+ Adicionar escola</button>
        </div>

        <div style="border-top:1px dashed var(--border-soft); padding-top:16px; margin-bottom:22px;">
          <div class="label-mini" style="color:var(--titulo); margin-bottom:8px;">Importar lista em lote</div>
          <div style="font-size:12px; color:var(--dim); margin-bottom:8px;">Cole uma escola por linha.</div>
          <textarea id="import-escolas-texto" style="min-height:110px;" placeholder="EE Nome da Escola&#10;EE Outra Escola&#10;..."></textarea>
          <div style="display:flex; gap:10px; align-items:center; margin-top:8px; flex-wrap:wrap;">
            <select id="import-escolas-rede" style="width:auto;">
              <option value="municipal">Municipal</option>
              <option value="estadual">Estadual</option>
            </select>
            <button class="btn btn-gold" id="btn-import-escolas">Importar lista</button>
          </div>
        </div>

        <div class="rolagem"><table class="users-table">
          <thead><tr><th>Escola</th><th>Rede</th><th>Ações</th></tr></thead>
          <tbody>
            ${appData.escolas.length===0?`<tr><td colspan="3" style="color:var(--dim); font-style:italic;">Nenhuma escola cadastrada.</td></tr>`:''}
            ${appData.escolas.map(e=>`
              <tr>
                <td>${esc(e.nome)}</td>
                <td>${e.rede==='municipal'?'Municipal':'Estadual'}</td>
                <td><button class="btn btn-danger" data-delete-escola="${e.id}">Excluir</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>
      </div>
    </div>
  `;
}

/* ============ notificações / assinatura / fale com o desenvolvedor ============ */
function openNotificacoesModal(){
  const mr = document.getElementById('modal-root');
  const user = currentUser();
  const isDev = user && user.role==='desenvolvedor';
  const notifs = (appData.notificacoes||[]).slice().sort((a,b)=> b.data-a.data);
  const mensagens = (appData.mensagensSuporte||[]).slice().sort((a,b)=> b.data-a.data);
  const minhasMensagens = user ? mensagens.filter(m=>m.usuarioId===user.id) : [];
  const dias = user ? diasRestantes(user.pagamentoExpira) : null;
  let statusAssinaturaTxt;
  if(isDev) statusAssinaturaTxt = '';
  else if(user && user.cancelamentoSolicitado) statusAssinaturaTxt = `🔴 Cancelamento solicitado em ${fmtDateBR(isoLocal(new Date(user.cancelamentoData)))}. Seu acesso continua válido até o fim do período já pago.`;
  else if(dias===null) statusAssinaturaTxt = 'Nenhum pagamento registrado ainda.';
  else if(dias<0) statusAssinaturaTxt = '🔴 Assinatura vencida.';
  else statusAssinaturaTxt = `✅ Válida por ${dias} dia(s) (até ${fmtDateBR(isoLocal(new Date(user.pagamentoExpira)))}).`;

  mr.innerHTML = `
    <div class="overlay" id="ov-notif">
      <div class="modal" style="max-width:520px;">
        <h3 class="serif">🔔 Notificações</h3>

        ${isDev?`
          <div class="card" style="margin-bottom:16px;">
            <div class="label-mini">Enviar notificação para todos os usuários</div>
            <label class="field" style="margin-top:8px;"><span>Título</span><input id="f-notif-titulo" placeholder="Ex: Sistema em manutenção"></label>
            <label class="field" style="margin-top:8px;"><span>Mensagem</span><textarea id="f-notif-mensagem" rows="3" placeholder="Ex: O sistema ficará indisponível hoje à noite entre 22h e 23h para atualização."></textarea></label>
            <button class="btn btn-gold" id="btn-enviar-notificacao" style="margin-top:10px;">Enviar notificação</button>
          </div>
        `:''}

        <div class="label-mini">Avisos do sistema</div>
        <div style="max-height:180px; overflow-y:auto; margin:8px 0 16px; border:1px solid var(--border-soft); border-radius:8px;">
          ${notifs.length===0?`<div style="padding:14px; font-size:12.5px; color:var(--dim);">Nenhum aviso no momento.</div>`:notifs.map(n=>`
            <div style="padding:10px 12px; border-bottom:1px solid var(--border-soft); display:flex; justify-content:space-between; gap:8px; align-items:flex-start;">
              <div>
                <div style="font-weight:700; font-size:13px;">${esc(n.titulo)}</div>
                <div style="font-size:12.5px; margin-top:2px;">${esc(n.mensagem)}</div>
                <div style="font-size:10.5px; color:var(--dim); margin-top:4px;">${fmtDateBR(isoLocal(new Date(n.data)))}</div>
              </div>
              ${isDev?`<button class="btn btn-danger" data-remove-notif="${n.id}" style="padding:4px 9px; font-size:11px; flex-shrink:0;">Excluir</button>`:''}
            </div>
          `).join('')}
        </div>

        ${!isDev?`
          <div class="label-mini">Minha assinatura</div>
          <div style="font-size:12.5px; margin:8px 0 10px;">${statusAssinaturaTxt}</div>
          ${user && !user.cancelamentoSolicitado ? `<button class="btn btn-danger" id="btn-cancelar-assinatura">Cancelar assinatura</button>` : ''}
          ${user && user.cancelamentoSolicitado ? `<button class="btn" id="btn-desfazer-cancelamento">Desfazer cancelamento</button>` : ''}

          <div class="label-mini" style="margin-top:18px;">Fale com o administrador</div>
          <label class="field" style="margin-top:8px;"><span>Sua mensagem</span><textarea id="f-msg-dev" rows="3" placeholder="Descreva o problema ou dúvida..."></textarea></label>
          <button class="btn btn-gold" id="btn-enviar-msg-dev" style="margin-top:10px;">Enviar mensagem</button>

          ${minhasMensagens.length>0?`
            <div class="label-mini" style="margin-top:18px;">Minhas mensagens</div>
            <div style="max-height:200px; overflow-y:auto; margin-top:8px; border:1px solid var(--border-soft); border-radius:8px;">
              ${minhasMensagens.map(m=>`
                <div style="padding:10px 12px; border-bottom:1px solid var(--border-soft);">
                  <div style="font-size:12.5px;">${esc(m.mensagem)}</div>
                  <div style="font-size:10.5px; color:var(--dim); margin-top:4px;">${fmtDateBR(isoLocal(new Date(m.data)))}</div>
                  ${m.resposta?`
                    <div style="margin-top:8px; background:var(--panel-alt); border:1px solid var(--border-soft); border-radius:7px; padding:8px 10px;">
                      <div style="font-size:10.5px; font-weight:700; color:var(--titulo); text-transform:uppercase;">Resposta do administrador</div>
                      <div style="font-size:12.5px; margin-top:3px;">${esc(m.resposta)}</div>
                    </div>
                  `:`<div style="font-size:11.5px; color:var(--dim); margin-top:6px; font-style:italic;">Aguardando resposta.</div>`}
                </div>
              `).join('')}
            </div>
          `:''}
        `:`
          <div class="label-mini">Mensagens recebidas dos usuários</div>
          <div style="max-height:280px; overflow-y:auto; margin-top:8px; border:1px solid var(--border-soft); border-radius:8px;">
            ${mensagens.length===0?`<div style="padding:14px; font-size:12.5px; color:var(--dim);">Nenhuma mensagem recebida.</div>`:mensagens.map(m=>`
              <div style="padding:10px 12px; border-bottom:1px solid var(--border-soft);">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                  <div style="font-weight:700; font-size:12.5px;">${esc(m.usuarioNome)} <span style="font-weight:400; color:var(--dim);">(${ROLE_LABEL[m.usuarioRole]||m.usuarioRole})</span> ${m.lida&&!m.resposta?'<span style="color:var(--green); font-weight:400; font-size:11px;">✓ lida</span>':''}</div>
                  <button class="btn btn-danger" data-remove-msg-suporte="${m.id}" style="padding:3px 8px; font-size:10.5px; flex-shrink:0;">Excluir</button>
                </div>
                <div style="font-size:12.5px; margin-top:2px;">${esc(m.mensagem)}</div>
                <div style="font-size:10.5px; color:var(--dim); margin-top:4px;">${fmtDateBR(isoLocal(new Date(m.data)))}</div>
                ${m.resposta?`
                  <div style="margin-top:8px; background:var(--panel-alt); border:1px solid var(--border-soft); border-radius:7px; padding:8px 10px;">
                    <div style="font-size:10.5px; font-weight:700; color:var(--titulo); text-transform:uppercase;">Sua resposta</div>
                    <div style="font-size:12.5px; margin-top:3px;">${esc(m.resposta)}</div>
                  </div>
                `:`
                  <div style="margin-top:8px; display:flex; gap:6px; flex-wrap:wrap;">
                    <input data-resposta-input="${m.id}" placeholder="Escrever resposta..." style="flex:1; min-width:120px; font-size:12.5px;">
                    <button class="btn btn-gold" data-enviar-resposta="${m.id}" style="padding:6px 12px; font-size:11.5px; flex-shrink:0;">Responder</button>
                    ${!m.lida?`<button class="btn" data-marcar-lida="${m.id}" style="padding:6px 10px; font-size:11.5px; flex-shrink:0;">Marcar como lida</button>`:''}
                  </div>
                `}
              </div>
            `).join('')}
          </div>
        `}

        <div style="display:flex; justify-content:flex-end; margin-top:18px;">
          <button class="btn" id="btn-fechar-notif">Fechar</button>
        </div>
      </div>
    </div>
  `;
  const close = ()=>{ mr.innerHTML=''; };
  document.getElementById('btn-fechar-notif').addEventListener('click', close);
  document.getElementById('ov-notif').addEventListener('click', (e)=>{ if(e.target.id==='ov-notif') close(); });

  document.getElementById('btn-enviar-notificacao')?.addEventListener('click', async ()=>{
    const titulo = document.getElementById('f-notif-titulo').value.trim();
    const mensagem = document.getElementById('f-notif-mensagem').value.trim();
    if(!titulo || !mensagem){ alert('Preencha o título e a mensagem.'); return; }
    if(!appData.notificacoes) appData.notificacoes = [];
    appData.notificacoes.push({ id: uid(), titulo, mensagem, data: Date.now(), autor: user.nome });
    await persistImmediate();
    close(); openNotificacoesModal();
  });

  document.querySelectorAll('[data-remove-notif]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      if(!confirm('Excluir este aviso? Ele deixará de aparecer para todos os usuários.')) return;
      appData.notificacoes = (appData.notificacoes||[]).filter(n=>n.id!==btn.dataset.removeNotif);
      await persistImmediate();
      close(); openNotificacoesModal();
    });
  });

  document.querySelectorAll('[data-enviar-resposta]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const input = document.querySelector(`[data-resposta-input="${btn.dataset.enviarResposta}"]`);
      const resposta = input.value.trim();
      if(!resposta){ alert('Escreva uma resposta antes de enviar.'); return; }
      const m = (appData.mensagensSuporte||[]).find(x=>x.id===btn.dataset.enviarResposta);
      if(m){ m.resposta = resposta; m.dataResposta = Date.now(); }
      await persistImmediate();
      close(); openNotificacoesModal();
    });
  });

  document.querySelectorAll('[data-marcar-lida]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const m = (appData.mensagensSuporte||[]).find(x=>x.id===btn.dataset.marcarLida);
      if(m) m.lida = true;
      await persistImmediate();
      close(); openNotificacoesModal();
    });
  });

  document.querySelectorAll('[data-remove-msg-suporte]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      if(!confirm('Excluir esta mensagem?')) return;
      appData.mensagensSuporte = (appData.mensagensSuporte||[]).filter(x=>x.id!==btn.dataset.removeMsgSuporte);
      await persistImmediate();
      close(); openNotificacoesModal();
    });
  });

  document.getElementById('btn-cancelar-assinatura')?.addEventListener('click', async ()=>{
    if(!confirm('Isso vai solicitar o cancelamento da renovação da sua assinatura. Seu acesso continua válido até o fim do período já pago. Deseja continuar?')) return;
    user.cancelamentoSolicitado = true;
    user.cancelamentoData = Date.now();
    try{ await setDoc(doc(db, 'users', user.id), user); }catch(e){ alert('Não foi possível salvar: ' + (e.message||'erro desconhecido')); }
    close(); openNotificacoesModal();
  });

  document.getElementById('btn-desfazer-cancelamento')?.addEventListener('click', async ()=>{
    user.cancelamentoSolicitado = false;
    user.cancelamentoData = null;
    try{ await setDoc(doc(db, 'users', user.id), user); }catch(e){ alert('Não foi possível salvar: ' + (e.message||'erro desconhecido')); }
    close(); openNotificacoesModal();
  });

  document.getElementById('btn-enviar-msg-dev')?.addEventListener('click', async ()=>{
    const mensagem = document.getElementById('f-msg-dev').value.trim();
    if(!mensagem){ alert('Escreva uma mensagem antes de enviar.'); return; }
    if(!appData.mensagensSuporte) appData.mensagensSuporte = [];
    appData.mensagensSuporte.push({ id: uid(), usuarioId: user.id, usuarioNome: user.nome, usuarioRole: user.role, mensagem, data: Date.now() });
    await persistImmediate();
    close();
    alert('Mensagem enviada ao administrador.');
  });

  marcarNotificacoesComoVistas();
  renderApp();
}

/* ============ chave de IA de cada pessoa ============ */
function abrirChaveIA(faltou){
  const mr = document.getElementById('modal-root'), pr = getIAProvider();
  const campo = (id,rot,val,ex,onde)=> `<label class="field" style="margin-top:10px;"><span>${rot}</span>
    <div class="pw-wrap"><input type="password" id="${id}" value="${esc(val)}" placeholder="${ex}" autocomplete="off"><button type="button" class="pw-eye" data-toggle-pw="${id}">👁</button></div></label>
    <div style="font-size:11px; color:var(--dim); margin-top:4px;">${onde}</div>`;
  mr.innerHTML = `<div class="overlay" id="ov-ia"><div class="modal" style="max-width:520px;">
    <h3 class="serif">Minha chave de IA</h3>
    <p style="font-size:13px;margin:8px 0;">${faltou?'Para gerar com IA, coloque uma chave sua. ':''}Basta uma. Só a sua conta consegue ver esta chave.</p>
    ${campo('mia-gemini','Gemini (Google)',getGeminiKey(),'AIza...','Grátis em aistudio.google.com. No plano grátis, o Google pode usar os textos para treinar a IA.')}
    ${campo('mia-groq','Groq',getGroqKey(),'gsk_...','Grátis em console.groq.com/keys')}
    ${campo('mia-claude','Claude (Anthropic)',getAnthropicKey(),'sk-ant-...','Pago por uso, em console.anthropic.com')}
    <label class="field" style="margin-top:10px;"><span>Usar primeiro</span><select id="mia-pref">${PROVIDER_ORDER.map(p=>`<option value="${p}" ${p===pr?'selected':''}>${PROVIDER_LABEL[p]}</option>`).join('')}</select></label>
    <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:18px;"><button class="btn" id="mia-fechar">Fechar</button><button class="btn btn-gold" id="mia-salvar">Salvar</button></div>
  </div></div>`;
  wirePwToggles();
  const fechar = ()=>{ mr.innerHTML=''; }, v = id => document.getElementById(id).value.trim();
  document.getElementById('mia-fechar').addEventListener('click', fechar);
  document.getElementById('mia-salvar').addEventListener('click', async ()=>{
    setGeminiKey(v('mia-gemini')); setGroqKey(v('mia-groq')); setAnthropicKey(v('mia-claude')); setIAProvider(v('mia-pref'));
    await persistImmediate(); fechar();
    alert(saveStatus==='ok' ? 'Chave salva.' : 'A chave não foi salva. Confira a internet e tente de novo.');
  });
}

/* ============ mensagens gestor <-> professor ============ */
function openMensagensGestorModal(){
  const mr = document.getElementById('modal-root');
  const user = currentUser();
  if(!user) return;
  const isGestor = user.role==='gestor';
  const todasMensagens = (appData.mensagensGestor||[]).slice().sort((a,b)=> b.data-a.data);
  const minhas = isGestor
    ? todasMensagens.filter(m=> m.deId===user.id)
    : todasMensagens.filter(m=> m.paraId===user.id);
  const professores = isGestor ? (appData.users||[]).filter(u=> u.role==='professor' && u.status==='ativo').sort((a,b)=> (a.nome||'').localeCompare(b.nome||'')) : [];

  mr.innerHTML = `
    <div class="overlay" id="ov-msg-gestor">
      <div class="modal" style="max-width:520px;">
        <h3 class="serif">💬 Mensagens</h3>

        ${isGestor?`
          <div class="card" style="margin-bottom:16px;">
            <div class="label-mini">Enviar mensagem para um(a) Professor(a)/Auxiliar</div>
            <label class="field" style="margin-top:8px;"><span>Destinatário(a)</span>
              <select id="f-msg-gestor-para">
                ${professores.length===0?`<option value="">Nenhum professor ativo encontrado</option>`:professores.map(p=>`<option value="${p.id}">${esc(p.nome)}${p.escola?` — ${esc(p.escola)}`:''}</option>`).join('')}
              </select>
            </label>
            <label class="field" style="margin-top:8px;"><span>Mensagem</span><textarea id="f-msg-gestor-texto" rows="3" placeholder="Ex: Poderia revisar o registro do dia 12/08 do aluno João?"></textarea></label>
            <button class="btn btn-gold" id="btn-enviar-msg-gestor" style="margin-top:10px;" ${professores.length===0?'disabled':''}>Enviar mensagem</button>
          </div>
        `:''}

        <div class="label-mini">${isGestor?'Mensagens enviadas':'Mensagens da coordenação'}</div>
        <div style="max-height:340px; overflow-y:auto; margin-top:8px; border:1px solid var(--border-soft); border-radius:8px;">
          ${minhas.length===0?`<div style="padding:14px; font-size:12.5px; color:var(--dim);">Nenhuma mensagem ainda.</div>`:minhas.map(m=>`
            <div style="padding:10px 12px; border-bottom:1px solid var(--border-soft);">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                <div style="font-weight:700; font-size:12.5px;">${isGestor ? ('Para: '+esc(m.paraNome)) : ('De: '+esc(m.deNome))} ${(!isGestor && m.lida && !m.resposta)?'<span style="color:var(--green); font-weight:400; font-size:11px;">✓ lida</span>':''}</div>
                <button class="btn btn-danger" data-remove-msg-gestor="${m.id}" style="padding:3px 8px; font-size:10.5px; flex-shrink:0;">Excluir</button>
              </div>
              <div style="font-size:12.5px; margin-top:2px;">${esc(m.mensagem)}</div>
              <div style="font-size:10.5px; color:var(--dim); margin-top:4px;">${fmtDateBR(isoLocal(new Date(m.data)))}</div>
              ${m.resposta?`
                <div style="margin-top:8px; background:var(--panel-alt); border:1px solid var(--border-soft); border-radius:7px; padding:8px 10px;">
                  <div style="font-size:10.5px; font-weight:700; color:var(--titulo); text-transform:uppercase;">Resposta</div>
                  <div style="font-size:12.5px; margin-top:3px;">${esc(m.resposta)}</div>
                </div>
              `: isGestor ? `<div style="font-size:11.5px; color:var(--dim); margin-top:6px; font-style:italic;">Aguardando resposta.</div>` : `
                <div style="margin-top:8px; display:flex; gap:6px; flex-wrap:wrap;">
                  <input data-resposta-gestor-input="${m.id}" placeholder="Escrever resposta..." style="flex:1; min-width:120px; font-size:12.5px;">
                  <button class="btn btn-gold" data-enviar-resposta-gestor="${m.id}" style="padding:6px 12px; font-size:11.5px; flex-shrink:0;">Responder</button>
                  ${!m.lida?`<button class="btn" data-marcar-lida-gestor="${m.id}" style="padding:6px 10px; font-size:11.5px; flex-shrink:0;">Marcar como lida</button>`:''}
                </div>
              `}
            </div>
          `).join('')}
        </div>

        <div style="display:flex; justify-content:flex-end; margin-top:18px;">
          <button class="btn" id="btn-fechar-msg-gestor">Fechar</button>
        </div>
      </div>
    </div>
  `;
  const close = ()=>{ mr.innerHTML=''; };
  document.getElementById('btn-fechar-msg-gestor').addEventListener('click', close);
  document.getElementById('ov-msg-gestor').addEventListener('click', (e)=>{ if(e.target.id==='ov-msg-gestor') close(); });

  document.getElementById('btn-enviar-msg-gestor')?.addEventListener('click', async ()=>{
    const paraId = document.getElementById('f-msg-gestor-para').value;
    const mensagem = document.getElementById('f-msg-gestor-texto').value.trim();
    if(!paraId){ alert('Selecione um(a) destinatário(a).'); return; }
    if(!mensagem){ alert('Escreva uma mensagem antes de enviar.'); return; }
    const para = (appData.users||[]).find(u=>u.id===paraId);
    if(!appData.mensagensGestor) appData.mensagensGestor = [];
    appData.mensagensGestor.push({
      id: uid(), deId: user.id, deNome: user.nome, paraId, paraNome: para?para.nome:'',
      mensagem, data: Date.now(), lida:false, lidaPeloAutor:false,
    });
    await persistImmediate();
    close(); openMensagensGestorModal();
  });

  document.querySelectorAll('[data-enviar-resposta-gestor]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const input = document.querySelector(`[data-resposta-gestor-input="${btn.dataset.enviarRespostaGestor}"]`);
      const resposta = input.value.trim();
      if(!resposta){ alert('Escreva uma resposta antes de enviar.'); return; }
      const m = (appData.mensagensGestor||[]).find(x=>x.id===btn.dataset.enviarRespostaGestor);
      if(m){ m.resposta = resposta; m.dataResposta = Date.now(); m.lida = true; }
      await persistImmediate();
      close(); openMensagensGestorModal();
    });
  });

  document.querySelectorAll('[data-marcar-lida-gestor]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const m = (appData.mensagensGestor||[]).find(x=>x.id===btn.dataset.marcarLidaGestor);
      if(m) m.lida = true;
      await persistImmediate();
      close(); openMensagensGestorModal();
    });
  });

  document.querySelectorAll('[data-remove-msg-gestor]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      if(!confirm('Excluir esta mensagem?')) return;
      appData.mensagensGestor = (appData.mensagensGestor||[]).filter(x=>x.id!==btn.dataset.removeMsgGestor);
      await persistImmediate();
      close(); openMensagensGestorModal();
    });
  });

  if(isGestor){
    minhas.filter(m=>m.resposta && !m.lidaPeloAutor).forEach(m=>{ m.lidaPeloAutor = true; });
    persistImmediate();
  }
  renderApp();
}

/* ============ wiring ============ */
function wireAppListeners(selected, canEdit, isDev){
  wireNovo(selected, canEdit);
  const menuBtn = document.getElementById('btn-menu');
  if(menuBtn) menuBtn.addEventListener('click', ()=>{ uiState.sidebarOpen=!uiState.sidebarOpen; renderApp(); });
  document.getElementById('btn-close-sidebar')?.addEventListener('click', ()=>{ uiState.sidebarOpen=false; renderApp(); });
  document.getElementById('sidebar-backdrop')?.addEventListener('click', ()=>{ uiState.sidebarOpen=false; renderApp(); });

  document.getElementById('btn-mensagens-gestor')?.addEventListener('click', ()=> openMensagensGestorModal());

  document.getElementById('btn-notificacoes')?.addEventListener('click', ()=> openNotificacoesModal());
  document.getElementById('btn-fechar-lembrete')?.addEventListener('click', ()=>{ uiState.lembreteFechado = true; renderApp(); });

  document.getElementById('btn-logout')?.addEventListener('click', ()=> sairDaConta());

  document.getElementById('btn-manage-users')?.addEventListener('click', ()=>{ uiState.view='usuarios'; uiState.sidebarOpen=false; renderApp(); });
  document.getElementById('btn-manage-escolas')?.addEventListener('click', ()=>{ uiState.view='escolas'; uiState.sidebarOpen=false; renderApp(); });
  document.getElementById('btn-chave-ia')?.addEventListener('click', ()=> abrirChaveIA());
  document.getElementById('btn-open-install')?.addEventListener('click', openInstallModal);

  document.getElementById('btn-new-student')?.addEventListener('click', ()=> openStudentModal(null));
  const searchInput = document.getElementById('search-input');
  if(searchInput){
    searchInput.addEventListener('input', (e)=>{
      const pos = e.target.selectionStart;
      uiState.search = e.target.value;
      renderApp();
      const el = document.getElementById('search-input');
      if(el){ el.focus(); el.setSelectionRange(pos,pos); }
    });
  }
  document.getElementById('escola-filter')?.addEventListener('change', (e)=>{
    uiState.escolaFiltro = e.target.value; renderApp();
  });
  document.querySelectorAll('[data-select-student]').forEach(el=>{
    el.addEventListener('click', ()=>{ uiState.selectedId = el.dataset.selectStudent; uiState.view='ficha'; uiState.sidebarOpen=false; renderApp(); });
  });

  /* user management wiring */
  async function persistirUsuario(u){
    try{ await setDoc(doc(db, 'users', u.id), u); }
    catch(e){ alert('Não foi possível salvar: ' + (e.message||'erro desconhecido')); }
  }
  document.querySelectorAll('[data-role-select]').forEach(sel=>{
    sel.addEventListener('change', async ()=>{
      const u = appData.users.find(x=>x.id===sel.dataset.roleSelect);
      if(u.id===session.userId && sel.value!=='desenvolvedor'){
        alert('Você não pode tirar o próprio acesso de administrador.'); renderApp(); return;
      }
      if(sel.value==='desenvolvedor' && !confirm(`Dar acesso total a ${u.nome}? Essa pessoa vai ver todos os alunos e todas as contas.`)){ renderApp(); return; }
      u.role = sel.value; await persistirUsuario(u); renderApp();
    });
  });
  document.querySelectorAll('[data-approve-user]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const u = appData.users.find(x=>x.id===btn.dataset.approveUser);
      const dias = diasRestantes(u.pagamentoExpira);
      const semPagamentoValido = dias===null || dias<0;
      if(semPagamentoValido){
        if(!confirm(`⚠️ ${u.nome} ainda não tem um pagamento válido registrado. Aprovar o acesso mesmo assim?`)) return;
      } else {
        if(!confirm(`Aprovar o acesso de ${u.nome} como ${ROLE_LABEL[u.role]}${u.escola?` na escola ${u.escola}`:''}?`)) return;
      }
      u.status = 'ativo';
      await persistirUsuario(u); renderApp();
    });
  });
  document.querySelectorAll('[data-pay-user]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const u = appData.users.find(x=>x.id===btn.dataset.payUser);
      const dias = diasRestantes(u.pagamentoExpira);
      const base = (dias!==null && dias>0) ? u.pagamentoExpira : Date.now();
      u.pagamentoData = Date.now();
      u.pagamentoExpira = base + DIAS_ASSINATURA*24*60*60*1000;
      u.pagamentoConfirmado = true;
      await persistirUsuario(u); renderApp();
    });
  });
  document.querySelectorAll('[data-revoke-user]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const u = appData.users.find(x=>x.id===btn.dataset.revokeUser);
      if(!confirm(`Revogar o pagamento de ${u.nome}? Isso vai bloquear o acesso dela(e) até um novo pagamento ser registrado.`)) return;
      u.pagamentoConfirmado = false;
      u.pagamentoExpira = Date.now() - 24*60*60*1000; // vencido: bloqueia de verdade
      await persistirUsuario(u); renderApp();
    });
  });
  document.querySelectorAll('[data-reset-pw]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const u = appData.users.find(x=>x.id===btn.dataset.resetPw);
      if(!auth){ alert('Indisponível: conexão com o servidor não estabelecida.'); return; }
      if(!confirm(`Enviar e-mail de redefinição de senha para ${u.nome} (${u.email})?`)) return;
      try{
        await sendPasswordResetEmail(auth, u.email);
        alert('E-mail de redefinição enviado para ' + u.email + '.');
      }catch(e){
        alert('Não foi possível enviar o e-mail: ' + (e.message||'erro desconhecido'));
      }
    });
  });
  document.querySelectorAll('[data-delete-user]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const u = appData.users.find(x=>x.id===btn.dataset.deleteUser);
      if(!confirm(`Excluir a conta de ${u.nome}? Esta ação não pode ser desfeita.`)) return;
      try{ await deleteDoc(doc(db, 'users', u.id)); }
      catch(e){ alert('Não foi possível excluir: ' + (e.message||'erro desconhecido')); return; }
      appData.users = appData.users.filter(x=>x.id!==u.id);
      renderApp();
    });
  });
  document.getElementById('user-escola-filter')?.addEventListener('change', (e)=>{
    uiState.userEscolaFiltro = e.target.value; renderApp();
  });
  document.getElementById('cal-bim-ano-select')?.addEventListener('change', (e)=>{
    uiState.calBimAnoEdit = Number(e.target.value); renderApp();
  });
  document.getElementById('btn-save-calendario-bimestres')?.addEventListener('click', async ()=>{
    const ano = uiState.calBimAnoEdit || anoLetivoAlvo();
    const novo = [1,2,3,4].map(b=>{
      const start = document.getElementById(`cal-bim-${b}-start`).value;
      const end = document.getElementById(`cal-bim-${b}-end`).value;
      return (start && end) ? [start, end] : null;
    });
    if(!appData.calendarioBimestres) appData.calendarioBimestres = {};
    appData.calendarioBimestres[ano] = novo;
    await persistImmediate();
    const msg = document.getElementById('cal-bim-saved-msg');
    if(msg){ msg.style.display = 'block'; setTimeout(()=>{ msg.style.display = 'none'; }, 3000); }
  });
  wirePwToggles();
  document.getElementById('btn-save-ia-config')?.addEventListener('click', async ()=>{
    setIAProvider(document.getElementById('ia-provider-select').value);
    setAnthropicKey(document.getElementById('ia-claude-key').value.trim());
    setGeminiKey(document.getElementById('ia-gemini-key').value.trim());
    setGroqKey(document.getElementById('ia-groq-key').value.trim());
    await persistImmediate();
    const msg = document.getElementById('ia-config-saved-msg');
    msg.style.display = 'block';
    setTimeout(()=>{ msg.style.display = 'none'; }, 3000);
  });
  document.getElementById('btn-add-escola')?.addEventListener('click', ()=>{
    const nome = document.getElementById('nova-escola-nome').value.trim();
    const rede = document.getElementById('nova-escola-rede').value;
    if(!nome) return;
    if(appData.escolas.some(e=>e.nome.toLowerCase()===nome.toLowerCase())){ alert('Essa escola já está cadastrada.'); return; }
    appData.escolas.push({id:uid(), nome, rede});
    persist(); renderApp();
  });
  document.getElementById('btn-import-escolas')?.addEventListener('click', ()=>{
    const raw = document.getElementById('import-escolas-texto').value;
    const rede = document.getElementById('import-escolas-rede').value;
    const linhas = raw.split('\n').map(l=>l.trim()).filter(Boolean);
    const existentesLower = new Set(appData.escolas.map(e=>e.nome.toLowerCase()));
    let adicionadas = 0, ignoradas = 0;
    linhas.forEach(nome=>{
      if(existentesLower.has(nome.toLowerCase())){ ignoradas++; return; }
      appData.escolas.push({id:uid(), nome, rede});
      existentesLower.add(nome.toLowerCase());
      adicionadas++;
    });
    persist();
    alert(`${adicionadas} escola(s) importada(s).${ignoradas?` ${ignoradas} já existiam e foram ignoradas.`:''}`);
    renderApp();
  });
  document.querySelectorAll('[data-delete-escola]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      if(!confirm('Excluir esta escola da lista? Contas e alunos já vinculados a ela mantêm o nome, mas ela some das opções de cadastro.')) return;
      appData.escolas = appData.escolas.filter(e=>e.id!==btn.dataset.deleteEscola);
      persist(); renderApp();
    });
  });

  if(!selected) return;

  document.getElementById('select-owner-student')?.addEventListener('change', (e)=>{
    const novoDono = e.target.value || partes.uid, antigoDono = donoDe(selected.id);
    mudarFotosDeDono(selected, antigoDono, novoDono).catch(()=> alert('Os dados mudaram de professor, mas as fotos não. Confira a internet.'));
    selected.criadoPor = novoDono;
    appData.students = appData.students.map(s=> s.id===selected.id ? selected : s);
    persist(); renderApp();
  });

  if(canEdit){
    document.getElementById('btn-edit-student')?.addEventListener('click', ()=> openStudentModal(selected));
    document.getElementById('btn-delete-student')?.addEventListener('click', ()=>{
      if(!confirm('Excluir este aluno e todos os registros do caderno de campo dele? Esta ação não pode ser desfeita.')) return;
      apagarFotos(donoDe(selected.id), nomesFotos(selected));
      delete appData.entries[selected.id];
      appData.students = appData.students.filter(s=>s.id!==selected.id);
      uiState.selectedId=null;
      persist(); renderApp();
    });
    document.getElementById('btn-new-entry')?.addEventListener('click', ()=> openEntryModal(null, todayISO(), selected));
  }
  document.getElementById('btn-print-ficha')?.addEventListener('click', ()=> imprimirComClones());
  document.getElementById('btn-monthly-report')?.addEventListener('click', ()=>{ uiState.view='relatorio'; renderApp(); });
  document.getElementById('btn-pedagogico-report')?.addEventListener('click', ()=>{ uiState.view='pedagogico'; renderApp(); });
  document.getElementById('btn-frequencia-report')?.addEventListener('click', ()=>{ uiState.view='frequencia'; renderApp(); });
  document.getElementById('btn-print-frequencia')?.addEventListener('click', ()=> imprimirComClones());
  document.getElementById('btn-caderno-seduc')?.addEventListener('click', ()=>{ uiState.view='caderno'; renderApp(); });
  if(selected && uiState.view==='caderno'){
    const lerCaderno = ()=>{
      const c = selected.caderno = selected.caderno || {};
      document.querySelectorAll('[data-cad]').forEach(el=>{ c[el.dataset.cad] = el.value; });
      document.querySelectorAll('[data-cadcb]').forEach(el=>{ c[el.dataset.cadcb] = el.checked; });
      const rads = {};
      document.querySelectorAll('[data-cadrad]').forEach(el=>{ if(el.checked) rads[el.dataset.cadrad] = el.dataset.cadval; else if(!(el.dataset.cadrad in rads)) rads[el.dataset.cadrad] = ''; });
      Object.keys(rads).forEach(k=>{ c[k] = rads[k]; });
    };
    document.querySelectorAll('[data-cadrad]').forEach(el=>{
      el.addEventListener('change', ()=>{
        if(el.checked) document.querySelectorAll('[data-cadrad="'+el.dataset.cadrad+'"]').forEach(o=>{ if(o!==el) o.checked=false; });
      });
    });
    document.querySelectorAll('textarea.hand').forEach(t=>{
      const auto = ()=>{ t.style.height='auto'; t.style.height=Math.max(68, t.scrollHeight)+'px'; };
      auto(); t.addEventListener('input', auto);
    });
    const form = document.querySelector('.caderno-seduc');
    form.addEventListener('change', ()=>{ lerCaderno(); persist(); });
    form.addEventListener('input', (e)=>{ if(e.target.matches('[data-cad]')){ lerCaderno(); persist(); } });
    document.getElementById('btn-save-caderno')?.addEventListener('click', async ()=>{ lerCaderno(); await persistImmediate(); alert('Caderno de campo salvo.'); });
    document.getElementById('btn-print-caderno')?.addEventListener('click', ()=>{ lerCaderno(); persist(); imprimirComClones(); });
  }
  document.getElementById('btn-pei')?.addEventListener('click', ()=>{ uiState.view='pei'; renderApp(); });
  document.getElementById('btn-back-pei')?.addEventListener('click', ()=>{ uiState.view='ficha'; renderApp(); });
  document.getElementById('btn-print-pei')?.addEventListener('click', ()=> imprimirComClones());
  document.getElementById('pei-periodicidade')?.addEventListener('change', (e)=>{
    document.getElementById('pei-bim-wrap').style.display = e.target.value==='bimestral' ? 'block' : 'none';
    document.getElementById('pei-data-wrap').style.display = e.target.value!=='bimestral' ? 'block' : 'none';
  });

  function readPeiFormFromDOM(){
    const cidsChecked = Array.from(document.querySelectorAll('[data-cid-check]:checked')).map(el=>el.value);
    return {
      modelo: document.getElementById('pei-modelo').value,
      segmento: document.getElementById('pei-segmento').value,
      componente: document.getElementById('pei-componente').value,
      periodicidade: document.getElementById('pei-periodicidade').value,
      ano: parseInt(document.getElementById('pei-ano').value,10) || (new Date()).getFullYear(),
      bim: parseInt(document.getElementById('pei-bim').value,10) || 1,
      dataInicio: document.getElementById('pei-data-inicio').value || todayISO(),
      cids: cidsChecked,
      cidCustom: document.getElementById('pei-cid-custom').value,
      potencialidades: document.getElementById('pei-potencialidades').value,
      dificuldades: document.getElementById('pei-dificuldades').value,
    };
  }
  function wireIAParecerButton(){
    document.getElementById('btn-ia-parecer')?.addEventListener('click', async ()=>{
      const btn = document.getElementById('btn-ia-parecer');
      const f = uiState.peiForm;
      if(!f) return;
      const cidCodigos = [...f.cids];
      if(f.cidCustom && f.cidCustom.trim()) cidCodigos.push(f.cidCustom.trim().toUpperCase());
      const cidLegendas = cidCodigos.map(c=>{ const found = CID_LIST.find(x=>x.codigo===c); return found?`${found.codigo} — ${found.legenda}`:c; });
      const periodo = peiPeriodo(f.periodicidade, f.ano, f.bim, f.dataInicio);
      const potenc = (f.potencialidades && f.potencialidades.trim()) || GENERIC_POTENCIALIDADE;
      const prompt = montarPromptParecerPEI(selected, potenc, f.dificuldades, periodo.label, cidLegendas);
      btn.disabled = true; btn.textContent = 'Gerando…';
      try{
        const texto = await chamarIA(prompt, (provider, tentativa)=>{ btn.textContent = `Gerando… (${PROVIDER_LABEL[provider]||provider}${tentativa>1?', tentativa '+tentativa:''})`; });
        document.getElementById('pei-parecer-text').value = texto;
      }catch(e){
        if(e.message==='NO_KEY') abrirChaveIA(true);
        else if(e.message && e.message.startsWith('TODOS_FALHARAM')) alert('Nenhum provedor de IA respondeu. Detalhes:\n\n' + (e.detalhes||'(sem detalhes)'));
        else alert('Erro ao gerar com IA: ' + e.message);
      }finally{
        btn.disabled = false; btn.textContent = '🤖 Gerar com IA';
      }
    });
  }

  function wireIAComponenteButtons(){
    document.querySelectorAll('[data-ia-componente]').forEach(btn=>{
      btn.addEventListener('click', async ()=>{
        const uid = btn.dataset.iaComponente;
        const componente = btn.dataset.componenteNome;
        const f = uiState.peiForm;
        if(!f) return;
        const cidCodigos = [...f.cids];
        if(f.cidCustom && f.cidCustom.trim()) cidCodigos.push(f.cidCustom.trim().toUpperCase());
        const cidLegendas = cidCodigos.map(c=>{ const found = CID_LIST.find(x=>x.codigo===c); return found?`${found.codigo} — ${found.legenda}`:c; });
        const potenc = (f.potencialidades && f.potencialidades.trim()) || GENERIC_POTENCIALIDADE;
        const turmaWrap = document.getElementById('turma-'+uid);
        const habilidadesTurmaTexto = turmaWrap ? Array.from(turmaWrap.querySelectorAll('.bncc-chip')).map(chip=>{
          const cod = chip.dataset.codigo;
          const pool = BNCC_SKILLS[componente] || [];
          const found = pool.find(s=>s.codigo===cod);
          return found ? `${found.codigo} — ${found.texto}` : cod;
        }) : [];
        const prompt = montarPromptComponentePEI(componente, cidLegendas, potenc, f.dificuldades, habilidadesTurmaTexto);
        btn.disabled = true; btn.textContent = 'Gerando…';
        try{
          const texto = await chamarIA(prompt, (provider, tentativa)=>{ btn.textContent = `Gerando… (${PROVIDER_LABEL[provider]||provider}${tentativa>1?', tentativa '+tentativa:''})`; });
          const parsed = parseRespostaComponentePEI(texto);
          const objConhEl = document.getElementById('objconh-'+uid);
          const objEl = document.getElementById('objetivos-'+uid);
          const metEl = document.getElementById('metodologia-'+uid);
          const avalEl = document.getElementById('avaliacao-'+uid);
          if(objConhEl && parsed.objetosConhecimento){ objConhEl.value = parsed.objetosConhecimento; objConhEl.dispatchEvent(new Event('input')); }
          if(objEl && parsed.objetivos){ objEl.value = parsed.objetivos; objEl.dispatchEvent(new Event('input')); }
          if(metEl && parsed.metodologia){ metEl.value = parsed.metodologia; metEl.dispatchEvent(new Event('input')); }
          if(avalEl && parsed.avaliacao){ avalEl.value = parsed.avaliacao; avalEl.dispatchEvent(new Event('input')); }
        }catch(e){
          if(e.message==='NO_KEY') abrirChaveIA(true);
          else if(e.message && e.message.startsWith('TODOS_FALHARAM')) alert('Nenhum provedor de IA respondeu. Detalhes:\n\n' + (e.detalhes||'(sem detalhes)'));
        else alert('Erro ao gerar com IA: ' + e.message);
        }finally{
          btn.disabled = false; btn.textContent = '🤖 Gerar conteúdo com IA';
        }
      });
    });
  }

  function wireIADificuldadesButtons(){
    document.querySelectorAll('[data-ia-dificuldades]').forEach(btn=>{
      btn.addEventListener('click', async ()=>{
        const targetId = btn.dataset.iaDificuldades==='dif-estadual' ? 'dificuldades-estadual' : 'dificuldades-municipal';
        const f = uiState.peiForm;
        if(!f) return;
        const cidCodigos = [...f.cids];
        if(f.cidCustom && f.cidCustom.trim()) cidCodigos.push(f.cidCustom.trim().toUpperCase());
        const cidLegendas = cidCodigos.map(c=>{ const found = CID_LIST.find(x=>x.codigo===c); return found?`${found.codigo} — ${found.legenda}`:c; });
        const prompt = montarPromptDificuldadesPEI(cidLegendas);
        btn.disabled = true; btn.textContent = 'Gerando…';
        try{
          const texto = await chamarIA(prompt, (provider, tentativa)=>{ btn.textContent = `Gerando… (${PROVIDER_LABEL[provider]||provider}${tentativa>1?', tentativa '+tentativa:''})`; });
          const el = document.getElementById(targetId);
          if(el){ el.value = texto; el.dispatchEvent(new Event('input')); }
        }catch(e){
          if(e.message==='NO_KEY') abrirChaveIA(true);
          else if(e.message && e.message.startsWith('TODOS_FALHARAM')) alert('Nenhum provedor de IA respondeu. Detalhes:\n\n' + (e.detalhes||'(sem detalhes)'));
          else alert('Erro ao gerar com IA: ' + e.message);
        }finally{
          btn.disabled = false; btn.textContent = '🤖 Gerar com IA';
        }
      });
    });
  }

  function wireIASugerirAdaptadaButtons(){
    document.querySelectorAll('[data-ia-sugerir-adaptada]').forEach(btn=>{
      btn.addEventListener('click', async ()=>{
        const uid = btn.dataset.iaSugerirAdaptada;
        const componente = btn.dataset.componenteSugerir;
        const f = uiState.peiForm;
        if(!f) return;
        const turmaWrap = document.getElementById('turma-'+uid);
        const turmaTextos = turmaWrap ? Array.from(turmaWrap.querySelectorAll('.bncc-chip')).map(chip=>{
          const cod = chip.dataset.codigo;
          const pool = BNCC_SKILLS[componente] || [];
          const found = pool.find(s=>s.codigo===cod);
          return found ? found.texto : cod;
        }) : [];
        if(turmaTextos.length===0){ alert('Selecione primeiro ao menos uma habilidade para a turma — a sugestão usa ela como referência.'); return; }
        const cidCodigos = [...f.cids];
        if(f.cidCustom && f.cidCustom.trim()) cidCodigos.push(f.cidCustom.trim().toUpperCase());
        const cidLegendas = cidCodigos.map(c=>{ const found = CID_LIST.find(x=>x.codigo===c); return found?`${found.codigo} — ${found.legenda}`:c; });
        const prompt = montarPromptSugestaoAdaptada(turmaTextos, cidLegendas, componente);
        btn.disabled = true; btn.textContent = 'Buscando…';
        try{
          const frase = await chamarIA(prompt, (provider, tentativa)=>{ btn.textContent = `Buscando… (${PROVIDER_LABEL[provider]||provider}${tentativa>1?', tentativa '+tentativa:''})`; });
          const adaptWrap = document.getElementById('adaptada-'+uid);
          const searchInput = adaptWrap ? adaptWrap.querySelector('.bncc-search') : null;
          if(searchInput){
            searchInput.value = frase.trim().replace(/["'.]/g,'');
            searchInput.dispatchEvent(new Event('input'));
            searchInput.scrollIntoView({behavior:'smooth', block:'center'});
          }
        }catch(e){
          if(e.message==='NO_KEY') abrirChaveIA(true);
          else if(e.message && e.message.startsWith('TODOS_FALHARAM')) alert('Nenhum provedor de IA respondeu. Detalhes:\n\n' + (e.detalhes||'(sem detalhes)'));
          else alert('Erro ao buscar sugestão: ' + e.message);
        }finally{
          btn.disabled = false; btn.textContent = '🤖 Sugerir com IA (baseado na turma)';
        }
      });
    });
  }

  function autosizeAllTextareas(containerId){
    const container = document.getElementById(containerId) || document;
    container.querySelectorAll('textarea').forEach(ta=>{
      const resize = ()=>{ ta.style.height='auto'; ta.style.height=ta.scrollHeight+'px'; };
      resize();
      ta.addEventListener('input', resize);
    });
  }

  function regenerateOutputIfVisible(){
    const wrap = document.getElementById('pei-output-wrap');
    if(wrap && wrap.style.display==='block'){
      const f = readPeiFormFromDOM();
      uiState.peiForm = f;
      document.getElementById('pei-output').innerHTML = buildPEIHTML(selected, f);
      wireAllBNCCPickers();
      wireAllOptionPickers();
      wireIAParecerButton();
      wireIAComponenteButtons();
      wireIADificuldadesButtons();
      wireIASugerirAdaptadaButtons();
      autosizeAllTextareas('pei-output');
    }
  }

  document.getElementById('pei-modelo')?.addEventListener('change', ()=>{
    regenerateOutputIfVisible();
  });
  document.getElementById('pei-componente')?.addEventListener('change', ()=>{
    regenerateOutputIfVisible();
  });
  document.getElementById('pei-segmento')?.addEventListener('change', (e)=>{
    if(!uiState.peiForm) return;
    uiState.peiForm.segmento = e.target.value;
    uiState.peiForm.componente = 'todas';
    const seg = SEGMENT_AREAS[uiState.peiForm.segmento];
    const componenteSelect = document.getElementById('pei-componente');
    if(componenteSelect){
      componenteSelect.innerHTML = `
        <option value="todas">— Documento completo (todas as áreas) —</option>
        ${seg.areas.map(area=>`
          <optgroup label="${esc(area.nome)}">
            ${area.componentes.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}
          </optgroup>
        `).join('')}
      `;
    }
    regenerateOutputIfVisible();
  });
  document.getElementById('btn-gerar-pei')?.addEventListener('click', ()=>{
    const wrap = document.getElementById('pei-output-wrap');
    if(wrap.style.display==='block' && !confirm('Isso vai substituir o PEI gerado atualmente na tela (as edições feitas nele serão perdidas). Continuar?')) return;
    const f = readPeiFormFromDOM();
    uiState.peiForm = f;
    document.getElementById('pei-output').innerHTML = buildPEIHTML(selected, f);
    wireAllBNCCPickers();
    wireAllOptionPickers();
    wireIAParecerButton();
      wireIAComponenteButtons();
      wireIADificuldadesButtons();
      wireIASugerirAdaptadaButtons();
    autosizeAllTextareas('pei-output');
    wrap.style.display = 'block';
    wrap.scrollIntoView({behavior:'smooth'});
  });
  document.getElementById('btn-back-calendar')?.addEventListener('click', ()=>{ uiState.view='ficha'; renderApp(); });
  document.getElementById('btn-back-calendar-p')?.addEventListener('click', ()=>{ uiState.view='ficha'; renderApp(); });
  document.getElementById('btn-print-report')?.addEventListener('click', ()=> imprimirComClones());
  document.getElementById('btn-print-pedagogico')?.addEventListener('click', ()=> imprimirComClones());

  document.getElementById('f-rel-arquivo')?.addEventListener('change', async (e)=>{
    const file = e.target.files[0];
    if(!file) return;
    const textarea = document.getElementById('f-rel-texto');
    const nome = file.name.toLowerCase();
    textarea.value = 'Lendo arquivo…';
    try{
      if(nome.endsWith('.txt')){
        const texto = await file.text();
        textarea.value = texto;
      } else if(nome.endsWith('.pdf')){
        if(typeof pdfjsLib === 'undefined') throw new Error('Leitor de PDF não carregou. Verifique sua conexão e tente novamente.');
        const buf = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        let texto = '';
        for(let i=1; i<=pdf.numPages; i++){
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          texto += content.items.map(it=>it.str).join(' ') + '\n\n';
        }
        textarea.value = texto.trim() || '(Não foi possível extrair texto deste PDF — ele pode ser uma imagem escaneada. Cole o texto manualmente.)';
      } else if(nome.endsWith('.docx')){
        if(typeof mammoth === 'undefined') throw new Error('Leitor de Word não carregou. Verifique sua conexão e tente novamente.');
        const buf = await file.arrayBuffer();
        const resultado = await mammoth.extractRawText({ arrayBuffer: buf });
        textarea.value = resultado.value.trim();
      } else {
        textarea.value = '';
        alert('Formato não suportado. Envie um arquivo .txt, .pdf ou .docx.');
      }
    }catch(err){
      textarea.value = '';
      alert('Não foi possível ler o arquivo: ' + (err.message||'erro desconhecido'));
    }
  });

  document.getElementById('btn-add-relatorio-anterior')?.addEventListener('click', async ()=>{
    const titulo = document.getElementById('f-rel-titulo').value.trim();
    const data = document.getElementById('f-rel-data').value;
    const texto = document.getElementById('f-rel-texto').value.trim();
    if(!texto){ alert('Cole ou envie o texto do relatório antes de adicionar.'); return; }
    const alvo = appData.students.find(s=>s.id===selected.id) || selected;
    if(!alvo.relatoriosAnteriores) alvo.relatoriosAnteriores = [];
    alvo.relatoriosAnteriores.push({ id: uid(), titulo: titulo||'Relatório anterior', data: data||todayISO(), texto });
    await persistImmediate();
    renderApp();
  });

  document.querySelectorAll('[data-remove-relatorio]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      if(!confirm('Remover este relatório anterior?')) return;
      const alvo = appData.students.find(s=>s.id===selected.id) || selected;
      alvo.relatoriosAnteriores = (alvo.relatoriosAnteriores||[]).filter(r=>r.id!==btn.dataset.removeRelatorio);
      await persistImmediate();
      renderApp();
    });
  });

  document.getElementById('btn-ia-relatorio')?.addEventListener('click', async ()=>{
    const btn = document.getElementById('btn-ia-relatorio');
    const [start,end] = bimestreRange(uiState.bimYear, uiState.bim);
    const entries = (appData.entries[selected.id]||[]).filter(e=> e.data>=start && e.data<=end);
    const prompt = montarPromptRelatorioPedagogico(selected, entries, uiState.bim, uiState.bimYear, start, end, selected.relatoriosAnteriores||[]);
    btn.disabled = true; btn.textContent = 'Gerando…';
    try{
      const texto = await chamarIA(prompt, (provider, tentativa)=>{ btn.textContent = `Gerando… (${PROVIDER_LABEL[provider]||provider}${tentativa>1?', tentativa '+tentativa:''})`; });
      const ta = document.getElementById('pedagogico-text');
      ta.value = texto;
      ta.style.height='auto'; ta.style.height=ta.scrollHeight+'px';
    }catch(e){
      if(e.message==='NO_KEY') abrirChaveIA(true);
      else if(e.message && e.message.startsWith('TODOS_FALHARAM')) alert('Nenhum provedor de IA respondeu. Detalhes:\n\n' + (e.detalhes||'(sem detalhes)'));
        else alert('Erro ao gerar com IA: ' + e.message);
    }finally{
      btn.disabled = false; btn.textContent = '🤖 Gerar com IA (Claude)';
    }
  });
  document.getElementById('bim-prev')?.addEventListener('click', ()=>{
    if(uiState.bim===1){ uiState.bim=4; uiState.bimYear--; } else uiState.bim--;
    renderApp();
  });
  document.getElementById('bim-next')?.addEventListener('click', ()=>{
    if(uiState.bim===4){ uiState.bim=1; uiState.bimYear++; } else uiState.bim++;
    renderApp();
  });
  const pedTextarea = document.getElementById('pedagogico-text');
  if(pedTextarea){
    const autosize = ()=>{ pedTextarea.style.height='auto'; pedTextarea.style.height=pedTextarea.scrollHeight+'px'; };
    autosize();
    pedTextarea.addEventListener('input', autosize);
  }
  if(selected) loadAvatarInto(selected.id);

  if(selected && uiState.view==='ficha'){
    const monthEntriesForThumbs = (appData.entries[selected.id]||[]).filter(e=>{
      const [y,m] = e.data.split('-').map(Number);
      return y===uiState.calYear && m===uiState.calMonth+1;
    });
    loadEntryThumbs(monthEntriesForThumbs);
  }
  document.getElementById('incluir-fotos-mensal')?.addEventListener('change', (e)=>{
    if(!selected) return;
    const monthEntries = (appData.entries[selected.id]||[]).filter(en=>{
      const [y,m] = en.data.split('-').map(Number);
      return y===uiState.calYear && m===uiState.calMonth+1;
    });
    toggleReportPhotos(e.target.checked, monthEntries);
  });
  document.getElementById('incluir-fotos-pedagogico')?.addEventListener('change', (e)=>{
    if(!selected) return;
    const [start,end] = bimestreRange(uiState.bimYear, uiState.bim);
    const bimEntries = (appData.entries[selected.id]||[]).filter(en=> en.data>=start && en.data<=end);
    const section = document.getElementById('pedagogico-photos-section');
    if(section) section.style.display = e.target.checked ? 'block' : 'none';
    toggleReportPhotos(e.target.checked, bimEntries);
  });

  document.getElementById('cal-prev')?.addEventListener('click', ()=>{
    if(uiState.calMonth===0){ uiState.calMonth=11; uiState.calYear--; } else uiState.calMonth--;
    renderApp();
  });
  document.getElementById('cal-next')?.addEventListener('click', ()=>{
    if(uiState.calMonth===11){ uiState.calMonth=0; uiState.calYear++; } else uiState.calMonth++;
    renderApp();
  });
  if(canEdit){
    document.querySelectorAll('[data-pick-day]').forEach(el=>{
      el.addEventListener('click', ()=>{
        const iso = el.dataset.pickDay;
        const existing = (appData.entries[selected.id]||[]).find(e=>e.data===iso);
        openEntryModal(existing||null, iso, selected);
      });
    });
    document.querySelectorAll('[data-edit-entry]').forEach(el=>{
      el.addEventListener('click', ()=>{
        const entry = (appData.entries[selected.id]||[]).find(e=>e.id===el.dataset.editEntry);
        openEntryModal(entry, entry.data, selected);
      });
    });
    document.querySelectorAll('[data-delete-entry]').forEach(el=>{
      el.addEventListener('click', ()=>{
        if(!confirm('Excluir este registro do dia?')) return;
        apagarFotos(donoDe(selected.id), ['dia-'+el.dataset.deleteEntry]);
        appData.entries[selected.id] = (appData.entries[selected.id]||[]).filter(e=>e.id!==el.dataset.deleteEntry);
        persist(); renderApp();
      });
    });
  }
}

/* ============ student modal ============ */
function openStudentModal(existing){
  const mr = document.getElementById('modal-root');
  const defaultEscola = currentUser() && currentUser().escola ? currentUser().escola : '';
  const f = existing || {nome:'',serie:'',cids:[],horarioEstudo:'',escola:defaultEscola,responsavel:''};
  const cidsIniciais = (f.cids && f.cids.length) ? f.cids : [''];
  const escolas = [...new Set(appData.escolas.map(e=>e.nome).concat(appData.students.map(s=>s.escola)).filter(Boolean))];
  let pendingPhoto = null; // dataURL if user picked a new photo this session
  let removePhoto = false;

  mr.innerHTML = `
    <div class="overlay" id="ov-student">
      <div class="modal" style="max-width:480px;">
        <h3 class="serif">${existing?'Editar aluno':'Novo aluno'}</h3>
        <div class="photo-picker" style="margin-bottom:16px;">
          <div id="photo-preview-wrap"><div class="avatar-placeholder">${svg("pessoa")}</div></div>
          <div>
            <input type="file" id="f-foto" accept="image/*" style="display:none;">
            <button type="button" class="btn" id="btn-pick-photo">Escolher foto</button>
            <button type="button" class="btn btn-danger" id="btn-remove-photo" style="margin-left:6px; display:none;">Remover</button>
          </div>
        </div>
        <div class="grid2">
          <label class="field full"><span>Nome completo</span><input id="f-nome" value="${esc(f.nome)}" placeholder="Nome do aluno"></label>
          <label class="field"><span>Série / turma</span><input id="f-serie" value="${esc(f.serie)}" placeholder="Ex: 5º Ano H"></label>
          <label class="field"><span>Escola</span><input id="f-escola" value="${esc(f.escola)}" placeholder="Ex: E.E.C.M. Joaquim Nunes Rocha" list="escolas-list"></label>
          <datalist id="escolas-list">${escolas.map(e=>`<option value="${esc(e)}">`).join('')}</datalist>
          <datalist id="cid-list-datalist">${CID_LIST.map(c=>`<option value="${esc(c.codigo)}">${esc(c.codigo)} — ${esc(c.legenda)}</option>`).join('')}</datalist>
          <div class="field full">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span>CID(s)</span>
              <button type="button" class="btn" id="btn-add-cid" style="padding:4px 10px; font-size:11.5px;">+ Adicionar CID</button>
            </div>
            <div id="cids-container" style="margin-top:8px; display:flex; flex-direction:column; gap:10px;">
              ${cidsIniciais.map(x=>cidRowHTML(x, uid())).join('')}
            </div>
          </div>
          <label class="field"><span>Horário de estudo</span><input id="f-horario" value="${esc(f.horarioEstudo)}" placeholder="Ex: Vespertino, 13h–17h"></label>
          <label class="field full"><span>Responsável pelo acompanhamento</span><input id="f-resp" value="${esc(f.responsavel)}" placeholder="Ex: Assistente de Educação Especial"></label>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:18px;">
          <button class="btn" id="btn-cancel-student">Cancelar</button>
          <button class="btn btn-gold" id="btn-save-student">Salvar aluno</button>
        </div>
      </div>
    </div>
  `;
  const close = ()=>{ mr.innerHTML=''; };
  document.getElementById('btn-cancel-student').addEventListener('click', close);
  document.getElementById('ov-student').addEventListener('click', (e)=>{ if(e.target.id==='ov-student') close(); });

  const cidsContainer = document.getElementById('cids-container');
  const updateCidDescFor = (rowEl)=>{
    const input = rowEl.querySelector('[data-cid-input]');
    const descWrap = rowEl.querySelector('[data-cid-desc-wrap]');
    const descText = rowEl.querySelector('[data-cid-desc-text]');
    const val = (input.value||'').trim();
    if(!val){ descWrap.style.display='none'; return; }
    const found = CID_LIST.find(c=>c.codigo.toUpperCase()===val.toUpperCase());
    descText.textContent = (found?`${found.legenda}. `:'') + cidContext(val);
    descWrap.style.display = 'block';
  };
  cidsContainer.querySelectorAll('.cid-row').forEach(row=> updateCidDescFor(row));
  cidsContainer.addEventListener('input', (e)=>{ if(e.target.matches('[data-cid-input]')) updateCidDescFor(e.target.closest('.cid-row')); });
  cidsContainer.addEventListener('change', (e)=>{ if(e.target.matches('[data-cid-input]')) updateCidDescFor(e.target.closest('.cid-row')); });
  cidsContainer.addEventListener('click', (e)=>{ const b = e.target.closest('[data-remove-cid]'); if(b) b.closest('.cid-row').remove(); });
  document.getElementById('btn-add-cid').addEventListener('click', ()=>{
    const w = document.createElement('div'); w.innerHTML = cidRowHTML('', uid()); cidsContainer.appendChild(w.firstElementChild);
  });

  const previewWrap = document.getElementById('photo-preview-wrap');
  const removeBtn = document.getElementById('btn-remove-photo');
  if(existing && existing.hasPhoto){
    getStudentPhoto(existing.id).then(dataUrl=>{
      if(dataUrl){ previewWrap.innerHTML = `<img src="${dataUrl}" class="avatar">`; removeBtn.style.display='inline-block'; }
    });
  }
  document.getElementById('btn-pick-photo').addEventListener('click', ()=> document.getElementById('f-foto').click());
  document.getElementById('f-foto').addEventListener('change', async (e)=>{
    const file = e.target.files[0];
    if(!file) return;
    pendingPhoto = await readAndResizeImage(file);
    removePhoto = false;
    previewWrap.innerHTML = `<img src="${pendingPhoto}" class="avatar">`;
    removeBtn.style.display='inline-block';
  });
  removeBtn.addEventListener('click', ()=>{
    pendingPhoto = null; removePhoto = true;
    previewWrap.innerHTML = `<div class="avatar-placeholder">${svg("pessoa")}</div>`;
    removeBtn.style.display='none';
  });

  document.getElementById('btn-save-student').addEventListener('click', async ()=>{
    const nome = document.getElementById('f-nome').value.trim();
    if(!nome) return;
    const form = {
      ...(existing ? (appData.students.find(s=>s.id===existing.id) || existing) : {}),
      id: existing?existing.id:uid(),
      nome, serie: document.getElementById('f-serie').value,
      escola: document.getElementById('f-escola').value,
      cids: [...new Set(Array.from(document.querySelectorAll('#cids-container [data-cid-input]')).map(el=>el.value.trim()).filter(Boolean))],
      horarioEstudo: document.getElementById('f-horario').value,
      responsavel: document.getElementById('f-resp').value,
      hasPhoto: existing ? (removePhoto ? false : (pendingPhoto ? true : !!existing.hasPhoto)) : !!pendingPhoto,
      criadoPor: existing ? (existing.criadoPor || currentUser().id) : currentUser().id,
    };
    if(existing){
      appData.students = appData.students.map(s=> s.id===form.id?form:s);
    } else {
      appData.students.push(form);
      appData.entries[form.id] = [];
      uiState.selectedId = form.id;
    }
    if(pendingPhoto) await saveStudentPhoto(form.id, pendingPhoto);
    if(removePhoto) await saveStudentPhoto(form.id, null);
    persist(); close(); renderApp();
  });
}

/* ============ entry modal ============ */
function activityRowHTML(a){
  return `
    <div class="activity-row" data-aid="${a.id}">
      <div class="top">
        <input type="text" class="a-desc" value="${esc(a.descricao)}" placeholder="Descrição da atividade" style="flex:1;">
        <input type="time" class="a-horario" value="${esc(a.horario||'')}" style="width:110px;" title="Horário da atividade">
        <select class="a-status" style="width:150px;">
          ${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${a.status===k?'selected':''}>${v.label}</option>`).join('')}
        </select>
        <button type="button" class="btn" data-remove-activity="${a.id}" style="color:var(--red); padding:6px 10px;">✕</button>
      </div>
      <div class="row-input">
        <input type="text" class="a-obs" value="${esc(a.obs)}" placeholder="Observação sobre a atividade (opcional)">
        ${micBtn('mic-a-obs-'+a.id)}
      </div>
    </div>
  `;
}

function openEntryModal(existing, defaultDate, student){
  const mr = document.getElementById('modal-root');
  const dataNovo = defaultDate||todayISO();
  const esp = infoDia(dataNovo, redeDe(student.escola));
  const semAula = !existing && esp && (esp.tipo==='feriado'||esp.tipo==='conselho') ? esp : null;
  const anteriorPresente = (existing||semAula) ? null : (appData.entries[student.id]||[]).filter(x=> x.presente && x.data < dataNovo).sort((a,b)=> a.data<b.data?1:-1)[0] || null;
  const f = existing ? JSON.parse(JSON.stringify(existing)) : semAula
    ? { data:dataNovo, presente:false, chegada:'', saida:'', atividades:[], tipoFalta:semAula.tipo, motivoFalta:semAula.nome, desenvolvimento:`Não houve aula no dia ${fmtDateBR(dataNovo)}: ${semAula.nome}.`, alimentacao:'', higienizacao:'', locomocao:'' }
    : (anteriorPresente
    ? { ...JSON.parse(JSON.stringify(anteriorPresente)), data: dataNovo, presente:true, tipoFalta:'', motivoFalta:'' }
    : { data: dataNovo, presente:true, chegada:'', saida:'', atividades:[], desenvolvimento:'', tipoFalta:'', motivoFalta:'', alimentacao:'', higienizacao:'', locomocao:'' });

  mr.innerHTML = `
    <div class="overlay" id="ov-entry">
      <div class="modal" style="max-width:640px;">
        <h3 class="serif">${existing?'Editar registro do dia':'Novo registro do dia'} — ${esc(student.nome)}</h3>
        ${!existing && esp ? `<div class="nota">${esc(fmtDateBR(dataNovo))}: ${esc(esp.nome)}.${semAula?' O registro já vem como dia sem aula. Se houve aula, mude para Presente.':' Confirme se houve aula antes de registrar.'}</div>`:''}
        ${anteriorPresente?`<div style="font-size:12px; background:#FBF1DA; border:1px solid #E9D9A8; color:#6B4A00; border-radius:7px; padding:8px 10px; margin-bottom:10px;">Preenchido com as informações do último dia registrado (${fmtDateBR(anteriorPresente.data)}). Revise e ajuste antes de salvar.</div>`:''}
        <div class="grid3">
          <label class="field"><span>Data</span><input type="date" id="f-data" value="${f.data}"></label>
          <label class="field"><span>Presença</span>
            <select id="f-presente">
              <option value="sim" ${f.presente?'selected':''}>Presente</option>
              <option value="nao" ${!f.presente?'selected':''}>Faltou</option>
            </select>
          </label>
          <div></div>
        </div>
        <div id="absence-block" style="display:${f.presente?'none':'block'}; margin-top:12px;">
          <div class="grid3">
            <label class="field"><span>Tipo de falta</span>
              <select id="f-tipo-falta">
                <option value="" ${!f.tipoFalta?'selected':''}>Não justificada</option>
                <option value="atestado" ${f.tipoFalta==='atestado'?'selected':''}>Atestado médico</option>
                <option value="justificada" ${f.tipoFalta==='justificada'?'selected':''}>Falta justificada (ex: CAPS, terapia)</option>
                <option value="feriado" ${f.tipoFalta==='feriado'?'selected':''}>Feriado</option>
                <option value="facultativo" ${f.tipoFalta==='facultativo'?'selected':''}>Ponto facultativo</option>
                <option value="conselho" ${f.tipoFalta==='conselho'?'selected':''}>Conselho de classe</option>
              </select>
            </label>
            <label class="field full" style="grid-column:span 2;"><span>Motivo / observação</span><input id="f-motivo-falta" value="${esc(f.motivoFalta||'')}" placeholder="Ex: Tratamento no CAPS em horário de aula"></label>
          </div>
        </div>
        <div id="presence-block" style="display:${f.presente?'block':'none'};">
          <div class="grid3" style="margin-top:12px;">
            <label class="field"><span>Horário de chegada</span><input type="time" id="f-chegada" value="${esc(f.chegada)}"></label>
            <label class="field"><span>Horário de saída</span><input type="time" id="f-saida" value="${esc(f.saida)}"></label>
            <div></div>
          </div>
          <div style="margin-top:18px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="label-mini" style="color:var(--titulo);">Atividades do dia</span>
              <button type="button" class="btn" id="btn-add-activity">+ Adicionar atividade</button>
            </div>
            <div id="activities-container" style="margin-top:10px;">
              ${f.atividades.length===0?'<div id="no-activities" style="font-size:13px;color:var(--dim);font-style:italic;">Nenhuma atividade adicionada ainda.</div>':f.atividades.map(activityRowHTML).join('')}
            </div>
          </div>
          <div style="margin-top:20px;">
            <span class="label-mini" style="color:var(--titulo);">Recreio</span>
            <div class="grid3" style="margin-top:10px;">
              <label class="field"><span>Início do recreio</span><input type="time" id="f-recreio-inicio" value="${esc(f.recreioInicio||'')}"></label>
              <label class="field"><span>Fim do recreio</span><input type="time" id="f-recreio-fim" value="${esc(f.recreioFim||'')}"></label>
              <div></div>
            </div>
            <div class="grid3" style="margin-top:10px;">
              <label class="field"><span>Participação</span>
                <select id="f-recreio-participacao">
                  <option value="" ${!f.recreioParticipacao?'selected':''}>Não registrado</option>
                  ${Object.entries(RECREIO_LABELS.participacao).map(([k,v])=>`<option value="${k}" ${f.recreioParticipacao===k?'selected':''}>${v}</option>`).join('')}
                </select>
              </label>
              <label class="field"><span>Interação</span>
                <select id="f-recreio-interacao">
                  <option value="" ${!f.recreioInteracao?'selected':''}>Não registrado</option>
                  ${Object.entries(RECREIO_LABELS.interacao).map(([k,v])=>`<option value="${k}" ${f.recreioInteracao===k?'selected':''}>${v}</option>`).join('')}
                </select>
              </label>
              <div></div>
            </div>
          </div>
          <div style="margin-top:20px;">
            <span class="label-mini" style="color:var(--titulo);">Cuidados diários</span>
            <div class="grid3" style="margin-top:10px;">
              <label class="field"><span>Alimentação</span>
                <select id="f-alimentacao">
                  <option value="" ${!f.alimentacao?'selected':''}>Não registrado</option>
                  <option value="realizou" ${f.alimentacao==='realizou'?'selected':''}>Realizou alimentação</option>
                  <option value="nao_realizou" ${f.alimentacao==='nao_realizou'?'selected':''}>Não realizou alimentação</option>
                  <option value="parcial" ${f.alimentacao==='parcial'?'selected':''}>Realizou parcialmente</option>
                </select>
              </label>
              <label class="field"><span>Higienização</span>
                <select id="f-higienizacao">
                  <option value="" ${!f.higienizacao?'selected':''}>Não registrado</option>
                  <option value="sozinho" ${f.higienizacao==='sozinho'?'selected':''}>Consegue realizar sozinho(a)</option>
                  <option value="com_ajuda" ${f.higienizacao==='com_ajuda'?'selected':''}>Consegue com ajuda</option>
                  <option value="nao_consegue" ${f.higienizacao==='nao_consegue'?'selected':''}>Não consegue realizar</option>
                </select>
              </label>
              <label class="field"><span>Locomoção</span>
                <select id="f-locomocao">
                  <option value="" ${!f.locomocao?'selected':''}>Não registrado</option>
                  <option value="sozinho" ${f.locomocao==='sozinho'?'selected':''}>Anda/locomove-se sozinho(a)</option>
                  <option value="com_auxilio" ${f.locomocao==='com_auxilio'?'selected':''}>Anda/locomove-se com auxílio</option>
                  <option value="nao_anda" ${f.locomocao==='nao_anda'?'selected':''}>Não anda / não se locomove</option>
                  <option value="rotas_especificas" ${f.locomocao==='rotas_especificas'?'selected':''}>Segue apenas rotas específicas conhecidas</option>
                </select>
              </label>
            </div>
          </div>
        </div>
        <div style="margin-top:16px;">
          <label class="field"><span>Desenvolvimento do aluno no dia</span></label>
          <div class="row-input" style="margin-top:4px;">
            <textarea id="f-dev" style="min-height:80px; resize:vertical;" placeholder="O que aconteceu de relevante no dia: avanços, dificuldades, higiene, alimentação, mobilidade, interação social, intercorrências...">${esc(f.desenvolvimento)}</textarea>
            ${micBtn('mic-dev')}
          </div>
        </div>
        <div style="margin-top:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="label-mini" style="color:var(--titulo);">Fotos das atividades do dia</span>
            <button type="button" class="btn" id="btn-add-photos">+ Adicionar fotos</button>
          </div>
          <input type="file" id="f-fotos-input" accept="image/*" multiple style="display:none;">
          <div id="entry-photos-grid" style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;"></div>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:18px;">
          <button class="btn" id="btn-cancel-entry">Cancelar</button>
          <button class="btn btn-gold" id="btn-save-entry">Salvar registro</button>
        </div>
      </div>
    </div>
  `;

  const close = ()=>{ mr.innerHTML=''; };
  document.getElementById('btn-cancel-entry').addEventListener('click', close);
  document.getElementById('ov-entry').addEventListener('click', (e)=>{ if(e.target.id==='ov-entry') close(); });

  let entryPhotos = [];
  const photosGrid = document.getElementById('entry-photos-grid');
  function renderPhotosGrid(){
    photosGrid.innerHTML = entryPhotos.map((p,i)=>`
      <div style="position:relative; width:72px; height:72px;">
        <img src="${p}" style="width:100%; height:100%; object-fit:cover; border-radius:6px; border:1px solid var(--border-soft);">
        <button type="button" data-remove-photo="${i}" style="position:absolute; top:-6px; right:-6px; width:20px; height:20px; border-radius:50%; background:#B23A2E; color:#fff; border:2px solid #fff; font-size:11px; line-height:1; cursor:pointer;">✕</button>
      </div>
    `).join('');
    photosGrid.querySelectorAll('[data-remove-photo]').forEach(btn=>{
      btn.addEventListener('click', ()=>{ entryPhotos.splice(parseInt(btn.dataset.removePhoto),1); renderPhotosGrid(); });
    });
  }
  if(existing){
    getEntryPhotos(existing.id).then(photos=>{ entryPhotos = photos.slice(); renderPhotosGrid(); });
  }
  document.getElementById('btn-add-photos').addEventListener('click', ()=> document.getElementById('f-fotos-input').click());
  document.getElementById('f-fotos-input').addEventListener('change', async (e)=>{
    const files = Array.from(e.target.files||[]);
    for(const file of files){
      const dataUrl = await readAndResizeImage(file);
      entryPhotos.push(dataUrl);
    }
    renderPhotosGrid();
    e.target.value = '';
  });

  const devEl = document.getElementById('f-dev');
  const dataEl = document.getElementById('f-data');
  const tipoEl = document.getElementById('f-tipo-falta');
  const textoFalta = ()=> semAulaTipo(tipoEl.value) ? `Não houve aula no dia ${fmtDateBR(dataEl.value)}: ${labelTipoFalta(tipoEl.value).toLowerCase()}.` : `O aluno faltou no dia ${fmtDateBR(dataEl.value)}.`;
  let devAntesDaFalta = null;
  let textoFaltaAtual = null;
  document.getElementById('f-presente').addEventListener('change', (e)=>{
    document.getElementById('presence-block').style.display = e.target.value==='sim' ? 'block':'none';
    document.getElementById('absence-block').style.display = e.target.value==='nao' ? 'block':'none';
    if(e.target.value==='nao'){
      devAntesDaFalta = devEl.value;
      textoFaltaAtual = textoFalta();
      devEl.value = textoFaltaAtual;
    } else {
      if(textoFaltaAtual!==null && devEl.value===textoFaltaAtual) devEl.value = devAntesDaFalta || '';
      textoFaltaAtual = null;
    }
  });
  tipoEl.addEventListener('change', ()=>{
    if(textoFaltaAtual!==null && devEl.value===textoFaltaAtual){ textoFaltaAtual = textoFalta(); devEl.value = textoFaltaAtual; }
  });
  dataEl.addEventListener('change', ()=>{
    if(textoFaltaAtual!==null && devEl.value===textoFaltaAtual){
      textoFaltaAtual = textoFalta();
      devEl.value = textoFaltaAtual;
    }
  });

  attachMic(document.getElementById('mic-dev'), document.getElementById('f-dev'));
  f.atividades.forEach(a=>{
    const micEl = document.getElementById('mic-a-obs-'+a.id);
    const obsEl = document.querySelector(`[data-aid="${a.id}"] .a-obs`);
    if(micEl && obsEl) attachMic(micEl, obsEl);
  });

  function wireRemoveButtons(){
    document.querySelectorAll('[data-remove-activity]').forEach(btn=>{
      btn.onclick = ()=>{
        const row = document.querySelector(`[data-aid="${btn.dataset.removeActivity}"]`);
        row.remove();
        if(document.querySelectorAll('#activities-container .activity-row').length===0){
          document.getElementById('activities-container').innerHTML = '<div id="no-activities" style="font-size:13px;color:var(--dim);font-style:italic;">Nenhuma atividade adicionada ainda.</div>';
        }
      };
    });
  }
  wireRemoveButtons();

  document.getElementById('btn-add-activity').addEventListener('click', ()=>{
    const noAct = document.getElementById('no-activities');
    if(noAct) noAct.remove();
    const newA = {id:uid(), descricao:'', horario:'', status:'realizada', obs:''};
    const container = document.getElementById('activities-container');
    container.insertAdjacentHTML('beforeend', activityRowHTML(newA));
    const micEl = document.getElementById('mic-a-obs-'+newA.id);
    const obsEl = document.querySelector(`[data-aid="${newA.id}"] .a-obs`);
    attachMic(micEl, obsEl);
    wireRemoveButtons();
  });

  document.getElementById('btn-save-entry').addEventListener('click', async ()=>{
    const presente = document.getElementById('f-presente').value==='sim';
    const atividades = [];
    document.querySelectorAll('#activities-container .activity-row').forEach(row=>{
      atividades.push({
        id: row.dataset.aid,
        descricao: row.querySelector('.a-desc').value,
        horario: row.querySelector('.a-horario').value,
        status: row.querySelector('.a-status').value,
        obs: row.querySelector('.a-obs').value,
      });
    });
    const entry = {
      id: existing?existing.id:uid(),
      data: document.getElementById('f-data').value,
      presente,
      chegada: presente ? document.getElementById('f-chegada').value : '',
      saida: presente ? document.getElementById('f-saida').value : '',
      atividades: presente ? atividades : [],
      tipoFalta: !presente ? document.getElementById('f-tipo-falta').value : '',
      motivoFalta: !presente ? document.getElementById('f-motivo-falta').value.trim() : '',
      alimentacao: presente ? document.getElementById('f-alimentacao').value : '',
      higienizacao: presente ? document.getElementById('f-higienizacao').value : '',
      locomocao: presente ? document.getElementById('f-locomocao').value : '',
      recreioInicio: presente ? document.getElementById('f-recreio-inicio').value : '',
      recreioFim: presente ? document.getElementById('f-recreio-fim').value : '',
      recreioParticipacao: presente ? document.getElementById('f-recreio-participacao').value : '',
      recreioInteracao: presente ? document.getElementById('f-recreio-interacao').value : '',
      desenvolvimento: (!presente && !document.getElementById('f-dev').value.trim()) ? textoFalta() : document.getElementById('f-dev').value,
      fotosCount: entryPhotos.length,
    };
    const list = appData.entries[student.id] || [];
    appData.entries[student.id] = existing ? list.map(e=> e.id===entry.id?entry:e) : [...list, entry];
    await saveEntryPhotos(entry.id, entryPhotos);
    persist(); close(); renderApp();
  });
}

/* ============ impressão: troca textareas por texto comum (textarea não quebra de página) ============ */
function removerClonesImpressao(){
  document.querySelectorAll('.print-clone').forEach(el=> el.remove());
  document.querySelectorAll('textarea.has-print-clone').forEach(el=> el.classList.remove('has-print-clone'));
}
function prepararClonesImpressao(){
  removerClonesImpressao();
  document.querySelectorAll('textarea').forEach(ta=>{
    if(ta.closest('.no-print')) return;
    if(!ta.closest('.printable-area')) return;
    if(!ta.value || !ta.value.trim()) return;
    const cs = getComputedStyle(ta);
    const div = document.createElement('div');
    div.className = 'print-clone' + (ta.classList.contains('hand') ? ' hand' : '');
    div.textContent = ta.value;
    div.style.fontFamily = cs.fontFamily;
    div.style.fontSize = cs.fontSize;
    div.style.lineHeight = cs.lineHeight;
    div.style.padding = cs.padding;
    div.style.border = cs.border;
    div.style.borderRadius = cs.borderRadius;
    div.style.color = cs.color;
    ta.classList.add('has-print-clone');
    ta.insertAdjacentElement('afterend', div);
  });
}
function imprimirComClones(){
  prepararClonesImpressao();
  window.print();
}
window.addEventListener('beforeprint', prepararClonesImpressao);
window.addEventListener('afterprint', removerClonesImpressao);

/* ============ init ============ */
initApp();
