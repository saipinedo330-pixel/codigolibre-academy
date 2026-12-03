const $ = (id) => document.getElementById(id);
const storeKey = "codigolibre-academy-v2";
const defaults = {completed:[],projects:[],resources:[],endpoint:"",lite:false};
let data = {...defaults, ...JSON.parse(localStorage.getItem(storeKey) || "{}")};
function persist(){localStorage.setItem(storeKey,JSON.stringify(data));updateDashboard();}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300);}
const views=["home","academy","labs","tutor","tools","library","settings"];
const titles={home:"Inicio",academy:"Academia",labs:"Laboratorios",tutor:"Tutor inteligente",tools:"Matemáticas y economía",library:"Biblioteca",settings:"Configuración"};
function navigate(name){views.forEach(v=>$(`view-${v}`).classList.toggle("active",v===name));document.querySelectorAll(".nav-item[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("page-title").textContent=titles[name]||"Inicio";$("sidebar").classList.remove("open");if(name==="labs")renderProjects();if(name==="library")renderResources();window.scrollTo(0,0);}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
$("menu-toggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
function updateDashboard(){$("completed-count").textContent=data.completed.length;$("projects-count").textContent=data.projects.length;}
const courses=[
 ["⌘","Programación","Desde lógica y algoritmos hasta desarrollo de software.","blue"],
 ["∑","Matemáticas","Álgebra, funciones, cálculo, estadística y modelación.","purple"],
 ["◈","Economía","Microeconomía, macroeconomía e ingeniería económica.","green"],
 ["⚛","Ciencias","Fundamentos científicos y pensamiento experimental.","orange"],
 ["▦","Investigación","Metodología, análisis de datos y escritura académica.","blue"],
 ["✧","Inteligencia artificial","Fundamentos, uso responsable y aplicaciones de IA.","purple"]
];
$("course-grid").innerHTML=courses.map((c,i)=>`<article class="course-card"><div class="course-symbol ${c[3]}">${c[0]}</div><h3>${c[1]}</h3><p>${c[2]}</p><button class="secondary-btn" data-course="${i}">${data.completed.includes(c[1])?"Repasar materia":"Marcar como iniciada"} →</button></article>`).join("");
$("course-grid").addEventListener("click",e=>{const b=e.target.closest("[data-course]");if(!b)return;const name=courses[+b.dataset.course][1];if(!data.completed.includes(name))data.completed.push(name);persist();b.textContent="En progreso ✓";toast(`${name}: progreso actualizado`);});
const examples={
 javascript:'// Tu primer programa\nconst nombre = "CódigoLibre";\nconsole.log("Hola desde " + nombre);\n\nfor (let i = 1; i <= 3; i++) {\n  console.log("Práctica " + i);\n}',
 python:'# Tu primer programa en Python\nnombre = "CódigoLibre"\nprint("Hola desde", nombre)\n\nfor i in range(1, 4):\n    print("Práctica", i)',
 html:'<!doctype html>\n<html>\n<body>\n  <h1>Mi primera página</h1>\n  <p>Estoy aprendiendo con CódigoLibre.</p>\n</body>\n</html>',
 css:'body {\n  font-family: Arial, sans-serif;\n  background: #f2f5ff;\n  padding: 2rem;\n}\nh1 { color: #4267d5; }'
};
function setLanguage(){const lang=$("language-select").value;$("code-editor").value=examples[lang];$("editor-language").textContent=lang.toUpperCase();$("python-note").style.display=lang==="python"?"block":"none";$("code-output").textContent="La salida de tu programa aparecerá aquí.";}
$("language-select").addEventListener("change",setLanguage);setLanguage();
$("run-code").addEventListener("click",async()=>{
 const lang=$("language-select").value,src=$("code-editor").value,out=$("code-output");$("run-status").textContent="EJECUTANDO…";out.textContent="";
 try{
  if(lang==="javascript"){
   const logs=[];const safeConsole={log:(...a)=>logs.push(a.map(String).join(" ")),warn:(...a)=>logs.push("Aviso: "+a.join(" ")),error:(...a)=>logs.push("Error: "+a.join(" "))};
   const fn=new Function("console",`"use strict";\n${src}`);fn(safeConsole);out.textContent=logs.join("\n")||"Ejecución finalizada sin salida.";
  }else if(lang==="python"){
   if(!window.loadPyodide){out.textContent="No se pudo cargar el intérprete. Comprueba tu conexión e inténtalo de nuevo.";throw new Error("Pyodide no disponible");}
   const py=await window.loadPyodide();let lines=[];py.setStdout({batched:s=>lines.push(s)});await py.runPythonAsync(src);out.textContent=lines.join("\n")||"Ejecución finalizada sin salida.";
  }else if(lang==="html"){
   const blob=new Blob([src],{type:"text/html"}),url=URL.createObjectURL(blob);const w=window.open(url,"_blank","noopener");out.textContent=w?"Vista HTML abierta en otra pestaña.":"El navegador bloqueó la ventana emergente.";setTimeout(()=>URL.revokeObjectURL(url),60000);
  }else{out.textContent="CSS guardado para tu proyecto. Para visualizarlo, úsalo dentro de un documento HTML.";}
  $("run-status").textContent="FINALIZADO";
 }catch(err){if(!out.textContent)out.textContent=err.message;$("run-status").textContent="REVISAR";}
});
$("clear-output").addEventListener("click",()=>{$("code-output").textContent="";$("run-status").textContent="LISTO";});
function renderProjects(){const el=$("project-list");if(!data.projects.length){el.innerHTML='<p class="muted">Todavía no has guardado proyectos.</p>';return;}el.innerHTML=data.projects.map((p,i)=>`<div class="project-row"><span><b>${escapeHtml(p.name)}</b> · ${p.lang}</span><span><button data-open-project="${i}">Abrir</button> <button data-delete-project="${i}">Eliminar</button></span></div>`).join("");}
$("save-project").addEventListener("click",()=>{const p={name:$("project-name").value.trim()||"Proyecto sin nombre",lang:$("language-select").value,code:$("code-editor").value,updated:new Date().toISOString()};data.projects.unshift(p);persist();renderProjects();toast("Proyecto guardado en este dispositivo.");});
$("project-list").addEventListener("click",e=>{const open=e.target.closest("[data-open-project]"),del=e.target.closest("[data-delete-project]");if(open){const p=data.projects[+open.dataset.openProject];$("project-name").value=p.name;$("language-select").value=p.lang;setLanguage();$("code-editor").value=p.code;navigate("labs");}if(del){data.projects.splice(+del.dataset.deleteProject,1);persist();renderProjects();}});
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function localTutor(q){
 const s=q.toLowerCase();
 if(/python|program/.test(s))return "Podemos abordarlo desde lo básico:\n1. Identifica qué quieres que haga el programa.\n2. Divide el problema en pasos pequeños.\n3. Escribe una instrucción por paso.\n4. Ejecuta el código con un ejemplo sencillo.\n5. Revisa el resultado y corrige los errores.\n\nSi compartes tu código o el mensaje de error, puedo orientarte sobre cómo revisarlo.";
 if(/deriv|funcion|función|calculo|cálculo/.test(s))return "Para estudiar funciones y derivadas, empieza identificando la expresión y qué representa cada variable. Después revisa la regla matemática aplicable, desarrolla cada paso y comprueba el resultado. Comparte un ejercicio concreto y podemos analizarlo paso a paso.";
 if(/econom|oferta|demanda|elasticidad/.test(s))return "En economía conviene separar tres elementos: el concepto, las variables que intervienen y la relación entre ellas. Por ejemplo, en oferta y demanda se analiza cómo cambia la cantidad ante variaciones del precio, manteniendo constantes los demás factores. Dime qué parte estás estudiando y la desglosamos.";
 if(/estad|media|promedio|graf/.test(s))return "En estadística, primero identifica el tipo de datos y la pregunta que quieres responder. Puedes comenzar con medidas descriptivas (media, mediana, mínimo y máximo), revisar la dispersión y luego elegir un gráfico que represente los datos con claridad.";
 if(/investig|tesis|metod/.test(s))return "Una investigación sólida suele partir de un problema delimitado, una pregunta clara, objetivos coherentes, revisión de fuentes confiables, método adecuado y análisis transparente. Podemos trabajar cada apartado sin saltarnos la justificación.";
 return "Vamos a ordenar tu consulta. Primero identifica qué concepto no está claro; después lo dividimos en partes pequeñas, construimos un ejemplo y finalmente comprobamos si puedes aplicarlo por tu cuenta. ¿Puedes compartir el tema, ejercicio o fragmento que estás revisando?";
}
function addMessage(text,who){const el=document.createElement("div");el.className=`message ${who}`;el.textContent=text;$("chat-messages").appendChild(el);$("chat-messages").scrollTop=$("chat-messages").scrollHeight;}
const chatHistory = [];
async function askTutor(question){
  const endpoint = (data.endpoint || "").trim();
  if (!endpoint) return localTutor(question);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({message:question, history:chatHistory.slice(-12), app:"CodigoLibre Academy"})
    });
    if (!response.ok) throw new Error(`El servicio respondió ${response.status}.`);
    const payload = await response.json();
    const answer = payload.reply || payload.answer || payload.message ||
      payload.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) throw new Error("El servicio no devolvió una respuesta reconocible.");
    $("tutor-mode").textContent = "Tutor IA conectado";
    return answer.trim();
  } catch (err) {
    $("tutor-mode").textContent = "Tutor local disponible";
    return `No pude contactar con el tutor IA (${err.message}). Te dejo una orientación local mientras revisamos la conexión:\\n\\n${localTutor(question)}`;
  }
}
$("chat-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const q=$("chat-input").value.trim();if(!q)return;
  addMessage(q,"user");chatHistory.push({role:"user",content:q});
  $("chat-input").value="";$("chat-input").disabled=true;
  const waiting=document.createElement("div");waiting.className="message assistant";waiting.textContent="Estoy preparando una respuesta…";$("chat-messages").appendChild(waiting);
  const answer=await askTutor(q);waiting.textContent=answer;chatHistory.push({role:"assistant",content:answer});
  $("chat-input").disabled=false;$("chat-input").focus();
});
$("calculate-function").addEventListener("click",()=>{try{const x=Number($("function-x").value);let expr=$("function-expression").value.replace(/\bx\b/g,`(${x})`);if(!/^[\d+\-*/().\s]+$/.test(expr))throw Error("Usa solo números y operaciones básicas.");const result=Function(`"use strict";return (${expr})`)();if(!Number.isFinite(result))throw Error("Resultado no definido.");$("function-result").textContent=`Resultado: ${result}`;}catch(e){$("function-result").textContent=`Revisa la expresión: ${e.message}`;}});
$("calculate-change").addEventListener("click",()=>{const a=Number($("initial-value").value),b=Number($("final-value").value);if(!Number.isFinite(a)||!Number.isFinite(b)||a===0){$("change-result").textContent="Ingresa valores válidos y un valor inicial distinto de cero.";return;}const p=(b-a)/Math.abs(a)*100;$("change-result").textContent=`Variación: ${p.toFixed(2)}% (${p>=0?"aumento":"disminución"})`;});
$("calculate-stats").addEventListener("click",()=>{const a=$("stat-values").value.split(",").map(v=>Number(v.trim()));if(!a.length||a.some(v=>!Number.isFinite(v))){$("stats-result").textContent="Introduce números separados por comas.";return;}const sorted=[...a].sort((x,y)=>x-y),mean=a.reduce((s,v)=>s+v,0)/a.length;const med=sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;$("stats-result").textContent=`n = ${a.length} · Media = ${mean.toFixed(2)} · Mediana = ${med} · Mín. = ${sorted[0]} · Máx. = ${sorted.at(-1)}`;});
function renderResources(){const el=$("resource-list");if(!data.resources.length){el.innerHTML='<p class="muted">Tu biblioteca está lista para recibir recursos.</p>';return;}el.innerHTML=data.resources.map((r,i)=>`<div class="resource-row"><span><b>${escapeHtml(r.title)}</b> <small>· ${escapeHtml(r.category)}</small></span><span><a href="${escapeHtml(r.url)}" target="_blank" rel="noopener">Abrir ↗</a> <button data-remove-resource="${i}">Quitar</button></span></div>`).join("");}
$("resource-form").addEventListener("submit",e=>{e.preventDefault();const url=$("resource-url").value;if(!/^https?:\/\//i.test(url)){toast("El enlace debe comenzar con http:// o https://");return;}data.resources.push({title:$("resource-title").value.trim(),url,category:$("resource-category").value});persist();renderResources();e.target.reset();toast("Recurso agregado.");});
$("resource-list").addEventListener("click",e=>{const b=e.target.closest("[data-remove-resource]");if(b){data.resources.splice(+b.dataset.removeResource,1);persist();renderResources();}});
$("lite-mode").checked=!!data.lite;document.body.classList.toggle("lite-mode",!!data.lite);$("lite-mode").addEventListener("change",e=>{data.lite=e.target.checked;document.body.classList.toggle("lite-mode",data.lite);persist();});
$("ai-endpoint").value=data.endpoint||"";
$("save-endpoint").addEventListener("click",()=>{data.endpoint=$("ai-endpoint").value.trim();persist();$("endpoint-status").textContent=data.endpoint?"Dirección guardada. El tutor intentará utilizar este servicio en la próxima consulta.":"Tutor local activo."; $("tutor-mode").textContent=data.endpoint?"Servicio IA configurado":"Tutor local disponible";toast("Configuración guardada.");});
$("export-data").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="codigolibre-academy-datos.json";a.click();URL.revokeObjectURL(url);});
$("reset-data").addEventListener("click",()=>{if(!confirm("¿Seguro que deseas borrar proyectos, recursos y progreso de este navegador?"))return;data={...defaults};persist();renderProjects();renderResources();$("ai-endpoint").value="";$("lite-mode").checked=false;document.body.classList.remove("lite-mode");toast("Datos locales restablecidos.");});
function connection(){const online=navigator.onLine;$("connection-label").textContent=online?"Conexión disponible":"Modo sin conexión";$("connection-label").previousElementSibling.style.background=online?"#34c79b":"#e5a34f";}
window.addEventListener("online",connection);window.addEventListener("offline",connection);connection();updateDashboard();renderProjects();renderResources();
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
let pyodidePromise = null;
function loadPythonRuntime(){
  if (window.loadPyodide) return window.loadPyodide();
  if (!pyodidePromise) {
    pyodidePromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js";
      script.onload = () => window.loadPyodide ? resolve(window.loadPyodide()) : reject(new Error("El intérprete no quedó disponible."));
      script.onerror = () => reject(new Error("No se pudo descargar Pyodide. Comprueba tu conexión."));
      document.head.appendChild(script);
    });
  }
  return pyodidePromise;
}
const ua=navigator.userAgent;$("device-tag").textContent=/Android|iPhone|iPad/i.test(ua)?"Modo móvil adaptable":"Modo escritorio adaptable";

$("import-data").addEventListener("change",async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{
    const imported=JSON.parse(await file.text());
    if(!imported || typeof imported!=="object" || !Array.isArray(imported.projects) || !Array.isArray(imported.resources) || !Array.isArray(imported.completed)) throw new Error("El archivo no parece una copia válida de CódigoLibre Academy.");
    if(!confirm("¿Importar esta copia? Se reemplazarán los datos locales actuales.")) return;
    data={...defaults,...imported};
    persist();renderProjects();renderResources();
    $("ai-endpoint").value=data.endpoint||"";$("lite-mode").checked=!!data.lite;document.body.classList.toggle("lite-mode",!!data.lite);
    toast("Copia importada correctamente.");
  }catch(err){toast(err.message||"No se pudo importar el archivo.");}
  finally{e.target.value="";}
});
