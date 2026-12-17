(() => {
"use strict";
const $ = id => document.getElementById(id);
const today = () => new Date().toISOString().slice(0,10);
const uid = prefix => prefix + "_" + Date.now() + "_" + Math.random().toString(36).slice(2,7);
const escapeHTML = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const state = { books:[], members:[], loans:[], waiting:[] };
let supabaseClient = null;
let toastTimer;
// Paste the Supabase Project URL and anon/public key here.
const config = {
  url: "",
  anonKey: ""
};

function loadLocal(){ try { const data=JSON.parse(localStorage.getItem("libraryTrackerData")||"{}"); ["books","members","loans","waiting"].forEach(k=>state[k]=Array.isArray(data[k])?data[k]:[]); } catch(e){ console.warn(e); } }
function saveLocal(){ localStorage.setItem("libraryTrackerData",JSON.stringify(state)); }
async function initDatabase(){
  if(config.url && config.anonKey && window.supabase){ try { supabaseClient=window.supabase.createClient(config.url,config.anonKey); const tables=["books","members","loans","waiting_list"]; const results=await Promise.all(tables.map(t=>supabaseClient.from(t).select("*"))); if(results.some(r=>r.error)) throw results.find(r=>r.error).error;
    state.books=results[0].data||[]; state.members=results[1].data||[]; state.loans=results[2].data||[]; state.waiting=results[3].data||[]; $("connectionLabel").textContent="SUPABASE CONNECTED"; $("connectionLabel").previousElementSibling.style.background="var(--green)";
  } catch(err){ console.error(err); loadLocal(); $("connectionLabel").textContent="LOCAL MODE · DB ERROR"; toast("Не удалось подключить Supabase — включён локальный режим."); } }
  else { loadLocal(); $("connectionLabel").textContent="LOCAL MODE"; }
  render();
}
async function persist(table,row,operation="insert"){
  if(supabaseClient){ const {error}=await supabaseClient.from(table).upsert(row); if(error) throw error; }
  saveLocal();
}
function toast(message){ const el=$("toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2600); }
function switchTab(name){ document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name)); document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id==="panel-"+name)); }
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.tab)));
function render(){
  const active=state.loans.filter(x=>!x.returned_at);
  $("statBooks").textContent=state.books.reduce((n,b)=>n+Number(b.copies||0),0);
  $("statMembers").textContent=state.members.length; $("statLoans").textContent=active.length;
  $("statWaiting").textContent=state.waiting.filter(x=>!x.fulfilled_at).length;
  $("tabBookCount").textContent=state.books.length; $("tabWaitCount").textContent=state.waiting.filter(x=>!x.fulfilled_at).length;
  $("todayLabel").textContent=new Date().toLocaleDateString("ru-RU",{weekday:"short",day:"2-digit",month:"long",year:"numeric"}).toUpperCase();
  renderBooks(); renderMembers(); renderLoans(); renderWaiting();
}
function renderBooks(){
 const q=$("bookSearch").value.toLowerCase(); const list=state.books.filter(b=>(b.title+" "+b.author).toLowerCase().includes(q));
 $("bookCountLabel").textContent=list.length+" книг"; $("booksEmpty").classList.toggle("show",list.length===0);
 $("booksBody").innerHTML=list.map(b=>{const available=LibraryLogic.availableCopies(b,state.loans), waiting=state.waiting.filter(w=>w.book_id===b.id&&!w.fulfilled_at).length;
 return `<tr><td><span class="book-title">${escapeHTML(b.title)}</span><span class="book-author">${escapeHTML(b.author)}</span></td><td><span class="stock ${available===0?"low":""}">${available} шт.</span></td><td>${b.copies}</td><td><span class="queue-count">${waiting} чел.</span></td><td><button class="mini-btn" data-borrow="${b.id}">Выдать / очередь</button></td></tr>`}).join("");
 document.querySelectorAll("[data-borrow]").forEach(b=>b.addEventListener("click",()=>openLoanModal(b.dataset.borrow)));
}
function renderMembers(){
 const q=$("memberSearch").value.toLowerCase(); const list=state.members.filter(m=>m.name.toLowerCase().includes(q));
 $("memberCountLabel").textContent=list.length+" читателей"; $("membersEmpty").classList.toggle("show",list.length===0);
 $("membersGrid").innerHTML=list.map(m=>{const n=LibraryLogic.activeLoansForMember(state.loans,m.id).length;return `<article class="member-card"><div class="avatar">${escapeHTML(m.name.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase())}</div><div class="member-info"><b>${escapeHTML(m.name)}</b><small>${escapeHTML(m.email||"Читатель библиотеки")}</small></div><span class="member-load">${n}/3</span></article>`}).join("");
}
function renderLoans(){
 const list=state.loans.filter(x=>!x.returned_at).sort((a,b)=>a.due_date.localeCompare(b.due_date));
 $("loanCountLabel").textContent=list.length+" активных выдач"; $("loansEmpty").classList.toggle("show",list.length===0);
 $("loansBody").innerHTML=list.map(l=>{const book=state.books.find(b=>b.id===l.book_id), member=state.members.find(m=>m.id===l.member_id), overdue=LibraryLogic.isOverdue(l,today());
 return `<tr><td><span class="book-title">${escapeHTML(book?.title||"Книга удалена")}</span><span class="book-author">${escapeHTML(book?.author||"")}</span></td><td>${escapeHTML(member?.name||"Читатель")}</td><td>${l.borrowed_at}</td><td class="${overdue?"late":""}">${l.due_date}</td><td><span class="status-pill ${overdue?"overdue":""}">${overdue?"ПРОСРОЧЕНО":"НА РУКАХ"}</span></td><td><button class="mini-btn" data-return="${l.id}">Вернуть</button></td></tr>`}).join("");
 document.querySelectorAll("[data-return]").forEach(b=>b.addEventListener("click",()=>returnLoan(b.dataset.return)));
}
function renderWaiting(){
 const list=state.waiting.filter(w=>!w.fulfilled_at).sort((a,b)=>a.requested_at.localeCompare(b.requested_at));
 $("waitEmpty").classList.toggle("show",list.length===0);
 $("waitlistList").innerHTML=list.map((w,i)=>{const book=state.books.find(b=>b.id===w.book_id), member=state.members.find(m=>m.id===w.member_id), first=LibraryLogic.nextWaiting(w.book_id,state.waiting)?.id===w.id && LibraryLogic.availableCopies(book||{id:w.book_id,copies:0},state.loans)>0;
 return `<div class="wait-card"><span class="wait-number">#${String(i+1).padStart(2,"0")}</span><div class="wait-details"><b>${escapeHTML(member?.name||"Читатель")}</b><small>Запрос: ${new Date(w.requested_at).toLocaleDateString("ru-RU")}</small></div><span class="wait-book">${escapeHTML(book?.title||"Книга")}</span>${first?'<span class="wait-ready">СЛЕДУЮЩИЙ</span>':""}</div>`}).join("");
}
function openModal(title,fields,onSubmit){
 $("modalTitle").textContent=title; $("modalError").textContent=""; $("modalFields").innerHTML=fields;
 $("appDialog").showModal(); $("modalFields").querySelector("input,select")?.focus();
 $("modalForm").onsubmit=async e=>{e.preventDefault();$("modalError").textContent="";try{const data=Object.fromEntries(new FormData(e.currentTarget).entries());await onSubmit(data);$("appDialog").close();render();}catch(err){$("modalError").textContent=err.message||"Не удалось сохранить данные.";}}
}
function field(name,label,placeholder="",type="text",required=true){return `<div class="field"><label for="f_${name}">${label}</label><input id="f_${name}" name="${name}" type="${type}" placeholder="${placeholder}" ${required?"required":""}></div>`}
function selectField(name,label,options){return `<div class="field"><label for="f_${name}">${label}</label><select id="f_${name}" name="${name}" required>${options}</select></div>`}
function addBook(){openModal("Добавить книгу",field("title","НАЗВАНИЕ КНИГИ","Например, История Кыргызстана")+field("author","АВТОР","Имя автора")+field("copies","КОЛИЧЕСТВО ЭКЗЕМПЛЯРОВ","1","number"),async d=>{if(!LibraryLogic.validateBook(d.title,d.author,d.copies))throw Error("Заполните название, автора и укажите количество от 1.");const row={id:uid("book"),title:d.title.trim(),author:d.author.trim(),copies:Number(d.copies)};state.books.push(row);await persist("books",row);toast("Книга добавлена в каталог.");});}
function addMember(){openModal("Новый читатель",field("name","ИМЯ И ФАМИЛИЯ","Например, Айжан Осмонова")+field("email","EMAIL (НЕОБЯЗАТЕЛЬНО)","reader@example.com","email",false),async d=>{if(!d.name.trim())throw Error("Введите имя читателя.");const row={id:uid("member"),name:d.name.trim(),email:d.email.trim()};state.members.push(row);await persist("members",row);toast("Читатель зарегистрирован.");});}
function openLoanModal(bookId=""){
 if(!state.books.length||!state.members.length){toast("Сначала добавьте книгу и читателя.");return;}
 const bookOptions=state.books.map(b=>`<option value="${b.id}" ${b.id===bookId?"selected":""}>${escapeHTML(b.title)} · свободно ${LibraryLogic.availableCopies(b,state.loans)}</option>`).join("");
 const memberOptions=state.members.map(m=>`<option value="${m.id}">${escapeHTML(m.name)}</option>`).join("");
 openModal("Выдать книгу",selectField("book_id","КНИГА",bookOptions)+selectField("member_id","ЧИТАТЕЛЬ",memberOptions),async d=>{
 const book=state.books.find(x=>x.id===d.book_id), member=state.members.find(x=>x.id===d.member_id);
 const check=LibraryLogic.canBorrow(book,member,state.loans);
 if(!check.ok){if(book && LibraryLogic.availableCopies(book,state.loans)===0){const yes=confirm("Нет свободных экземпляров. Добавить читателя в лист ожидания?");if(yes){const row=LibraryLogic.enqueue(book,member,state.waiting);state.waiting.push(row);await persist("waiting_list",row);toast("Читатель добавлен в очередь.");return;}}throw Error(check.reason);}
 const row=LibraryLogic.makeLoan(book,member,state.loans,today());state.loans.push(row);await persist("loans",row);
 const queued=LibraryLogic.nextWaiting(book.id,state.waiting);
 if(queued && queued.member_id===member.id){queued.fulfilled_at=new Date().toISOString();if(supabaseClient){const {error}=await supabaseClient.from("waiting_list").update({fulfilled_at:queued.fulfilled_at}).eq("id",queued.id);if(error)throw error;}}
 saveLocal();toast("Книга выдана до "+row.due_date+".");
 });
}
async function returnLoan(id){
 const loan=state.loans.find(x=>x.id===id);if(!loan)return;loan.returned_at=today();
 try{if(supabaseClient){const {error}=await supabaseClient.from("loans").update({returned_at:loan.returned_at}).eq("id",id);if(error)throw error;}
 const next=LibraryLogic.nextWaiting(loan.book_id,state.waiting);saveLocal();render();
 if(next){toast("Книга возвращена. Следующий в очереди: "+(state.members.find(m=>m.id===next.member_id)?.name||"читатель")+".");}
 else toast("Книга успешно возвращена.");
 }catch(e){loan.returned_at=null;toast("Ошибка сохранения возврата.");}
}
$("addBookBtn").addEventListener("click",addBook);$("addMemberBtn").addEventListener("click",addMember);$("newLoanBtn").addEventListener("click",()=>openLoanModal());
$("bookSearch").addEventListener("input",renderBooks);$("memberSearch").addEventListener("input",renderMembers);
$("closeModal").addEventListener("click",()=>$("appDialog").close());$("cancelModal").addEventListener("click",()=>$("appDialog").close());
$("waitInfoBtn").addEventListener("click",()=>alert("Если все экземпляры заняты, выберите «Выдать / очередь» и подтвердите добавление читателя. После возврата книги система покажет первого ожидающего."));
initDatabase();
})();