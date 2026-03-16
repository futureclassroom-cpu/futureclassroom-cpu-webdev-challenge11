const FIELDS = [
    {id:1,name:'Football Pitch',        type:'Grass · Full Size',   icon:'⚽',color:'#4ade80'},
    {id:2,name:'Basketball Court',      type:'Hard Court · Indoor', icon:'🏀',color:'#60a5fa'},
    {id:3,name:'Volleyball Court',      type:'Indoor · Regulation', icon:'🏐',color:'#f59e0b'},
    {id:4,name:'Badminton Court',       type:'Indoor · 4 Lines',    icon:'🏸',color:'#a78bfa'},
    {id:5,name:'Futsal Field',          type:'Synthetic · 5-a-side',icon:'⚪',color:'#fb7185'},
];
const SLOTS = ['07:30','08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30',
    '12:00','12:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30'];

const bookings = {};
let selField=null, selDate=today(), selSlots=[];

function today(){ return new Date().toISOString().slice(0,10); }
function uid()  { return Math.random().toString(36).slice(2,9); }
function bkey(f,d){ return `${f}_${d}`; }
function getB(f,d)  { return bookings[bkey(f,d)]||[]; }
function getBS(f,d) { return getB(f,d).flatMap(b=>b.slots); }
function getStatus(f,d){ const n=getBS(f,d).length; return n===0?'available':n>=SLOTS.length?'full':'partial'; }

function seed(fid,date,data){ const k=bkey(fid,date); bookings[k]=(bookings[k]||[]); bookings[k].push(data); }
function seedAll(){
    const d=today();
    seed(1,d,{id:uid(),class:'Year 9 Boys',    teacher:'Mr. Bowo',  activity:'Football',     slots:['09:00','09:30','10:00','10:30']});
    seed(1,d,{id:uid(),class:'After School FC', teacher:'Ms. Mega',   activity:'Training',     slots:['15:30','16:00','16:30','17:00']});
    seed(2,d,{id:uid(),class:'Year 7 PE',       teacher:'Mr. Joko',activity:'Basketball',   slots:['08:30','09:00','09:30']});
    seed(3,d,{id:uid(),class:'Volleyball Squad', teacher:'Ms. Puan',  activity:'Volleyball',   slots:['12:00','12:30','13:00']});
    seed(4,d,{id:uid(),class:'Badminton Club',  teacher:'Ms. Owi',  activity:'Badminton',    slots:['11:00','11:30','12:00']});
    seed(5,d,{id:uid(),class:'Futsal Team',     teacher:'Mr. Roni',   activity:'Football',     slots:['14:00','14:30','15:00','15:30']});
}

function renderSidebar(){
    document.getElementById('fieldList').innerHTML = FIELDS.map(f=>{
        const s=getStatus(f.id,selDate);
        const dot=s==='available'?'success':s==='partial'?'warning':'danger';
        return `<div class="field-card rounded-3 p-2 mb-2 d-flex align-items-center gap-2 ${selField?.id===f.id?'active':''}" style="background:#222636" onclick="selectField(${f.id})">
        <div class="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0" style="width:38px;height:38px;background:${f.color}22;font-size:18px">${f.icon}</div>
            <div class="flex-grow-1 overflow-hidden">\
                <div class="fw-semibold text-truncate" style="font-size:13px">${f.name}</div>
                <div class="text-secondary" style="font-size:11px">${f.type}</div>
            </div>
            <span class="rounded-circle bg-${dot} flex-shrink-0" style="width:8px;height:8px;display:inline-block"></span>
        </div>`;
    }).join('');
}

function selectField(id){ selField=FIELDS.find(f=>f.id===id); selSlots=[]; renderSidebar(); renderDetail(); }

function renderDetail(){
    if(!selField) return;
    const booked=getBS(selField.id,selDate), allB=getB(selField.id,selDate);
    const dateStr=new Date(selDate+'T00:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    document.getElementById('detailPanel').innerHTML = `
        <div class="d-flex align-items-start justify-content-between flex-wrap gap-3 mb-4">
            <div>
                <h4 class="mono mb-1">${selField.icon} ${selField.name}</h4>
                <small class="text-secondary">${selField.type} · ${dateStr}</small>
            </div>
            <button class="btn btn-success btn-sm" onclick="openModal()" ${selSlots.length===0?'disabled':''}>+ Book Selected (${selSlots.length})</button>
        </div>

    <div class="row g-3 mb-4">
        ${[['Free',SLOTS.length-booked.length,'success'],['Booked',booked.length,'danger'],['Bookings',allB.length,'info'],['Total',SLOTS.length,'secondary']].map(([l,v,c])=>`
        <div class="col-6 col-md-3">
            <div class="rounded-3 p-3" style="background:#1a1d27;border:1px solid #2e3248">
                <div class="mono fw-bold fs-4 text-${c}">${v}</div>
                <div class="text-secondary small">${l}</div>
            </div>
        </div>`).join('')}
    </div>

    <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="mono text-secondary" style="font-size:10px;letter-spacing:1.5px">TIME SLOTS — CLICK TO SELECT</span>
        <button class="btn btn-sm btn-outline-secondary py-0 px-2" style="font-size:11px" onclick="clearSel()">Clear</button>
    </div>
    <div class="row g-2 mb-4">
        ${SLOTS.map(t=>{
        const cls=booked.includes(t)?'booked':selSlots.includes(t)?'selected':'available';
        return `<div class="col-3 col-sm-2" style="min-width:70px">
            <div class="slot ${cls}" onclick="${booked.includes(t)?'':'toggleSlot(`'+t+'`)'}">${t}<div style="font-size:9px;opacity:.6">${parseInt(t)<12?'AM':'PM'}</div></div>
        </div>`;
        }).join('')}
    </div>

    <div class="mono text-secondary mb-3" style="font-size:10px;letter-spacing:1.5px">TODAY'S BOOKINGS</div>
    ${allB.length===0?`<div class="text-center text-secondary py-4"><div style="font-size:36px">📋</div><div class="mt-2 small">No bookings for this field today.</div></div>`:`
    <div class="table-responsive rounded-3" style="background:#1a1d27;border:1px solid #2e3248">
        <table class="table table-dark table-hover mb-0" style="background:transparent;font-size:13px">
        <thead><tr>
            ${['CLASS','TEACHER','ACTIVITY','TIME','STATUS',''].map(h=>`<th class="mono text-secondary fw-normal" style="font-size:10px;letter-spacing:1px">${h}</th>`).join('')}
        </tr></thead>
        <tbody>${allB.map(b=>`<tr>
            <td class="fw-semibold">${b.class}</td>
            <td class="text-secondary">${b.teacher}</td>
            <td><span class="badge bg-primary bg-opacity-25 text-info">${b.activity}</span></td>
            <td class="mono text-secondary" style="font-size:11px">${b.slots[0]}–${nextSlot(b.slots.at(-1))} <span class="text-muted">(${b.slots.length})</span></td>
            <td><span class="badge bg-success bg-opacity-25 text-success">Confirmed</span></td>
            <td><button class="btn btn-danger btn-sm py-0 px-2" style="font-size:11px" onclick="cancelBooking('${b.id}')">Cancel</button></td>
        </tr>`).join('')}</tbody>
        </table>
    </div>`}`;
}

function nextSlot(s){ const i=SLOTS.indexOf(s); return i<SLOTS.length-1?SLOTS[i+1]:s; }
function toggleSlot(t){ selSlots.includes(t)?selSlots=selSlots.filter(x=>x!==t):(selSlots.push(t),selSlots.sort()); renderDetail(); }
function clearSel(){ selSlots=[]; renderDetail(); }

let bsModal;
function openModal(){
    if(!selSlots.length) return;
    document.getElementById('bookingClass').value='';
    document.getElementById('bookingTeacher').value='';
    const d=new Date(selDate+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
    document.getElementById('modalSubtitle').textContent=`${selField.name} · ${d}`;
    document.getElementById('selectedTimesDisplay').textContent=selSlots.join(', ')+` (${selSlots.length} slot${selSlots.length>1?'s':''})`;
    bsModal.show();
}

function confirmBooking(){
    const cls=document.getElementById('bookingClass').value.trim();
    const teacher=document.getElementById('bookingTeacher').value.trim();
    if(!cls||!teacher){ showToast('Please fill in all fields.','danger'); return; }
    const k=bkey(selField.id,selDate);
    bookings[k]=(bookings[k]||[]);
    bookings[k].push({id:uid(),class:cls,teacher,activity:document.getElementById('bookingActivity').value,slots:[...selSlots]});
    bsModal.hide(); selSlots=[]; renderSidebar(); renderDetail();
    showToast(`✓ Booking confirmed for ${cls}`,'success');
}

function cancelBooking(id){
    const k=bkey(selField.id,selDate);
    bookings[k]=(bookings[k]||[]).filter(b=>b.id!==id);
    renderSidebar(); renderDetail();
    showToast('Booking cancelled.','warning');
}

function showToast(msg,type='success'){
    const el=document.getElementById('toast');
    el.className=`toast align-items-center text-bg-${type} border-0`;
    document.getElementById('toastMsg').textContent=msg;
    bootstrap.Toast.getOrCreateInstance(el,{delay:3000}).show();
}

document.getElementById('todayDisplay').textContent=new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
document.getElementById('globalDate').value=selDate;
document.getElementById('globalDate').addEventListener('change',e=>{ selDate=e.target.value; selSlots=[]; renderSidebar(); if(selField) renderDetail(); });
bsModal=new bootstrap.Modal(document.getElementById('bookingModal'));
seedAll(); renderSidebar();