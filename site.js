{
const $ = id => document.getElementById(id);
// Evan (Dec 3): animations play for every visitor, including phones with Reduce Motion turned on
const reduce = false;
const fine = matchMedia('(pointer: fine)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clean = s => String(s || '').replace(/[{}<>]/g, '').trim();
const ICON = {
  lead: 'M13 2L4 14h7l-1 8 9-12h-7z',
  cal: 'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4',
  star: 'M12 3l2.8 5.9 6.2.8-4.6 4.3 1.2 6.2L12 17.3 6.4 20.2l1.2-6.2L3 9.7l6.2-.8z',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  q: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  chat: 'M4 5h16v11H8l-4 4z',
  web: 'M3 5h18v14H3zM3 9h18M7 7h.01',
  send: 'M4 12l16-8-6 16-2-7z'
};
const ico = k => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[k] + '"/></svg>';

/* ---------- channels strip ---------- */
if ($('chan')) $('chan').innerHTML = [['chat','Instagram DMs'],['web','Website forms'],['send','Text messages'],['star','Google reviews'],['phone','Phone calls'],['cal','Your calendar']].map(c => '<li>' + ico(c[0]) + c[1] + '</li>').join('');

/* ---------- demos: you play the customer ---------- */
const IND = {
  home:{cat:'home', label:'Contractors and trades', sample:'Northside Roofing', color:'#E8590C', icon:'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', desc:'Asks what the job is and when, then books a free estimate.', steps:['Free estimate','Site visit','Consultation'], svc:['Repair','Replacement or install','Free estimate','General question'], q2:'When do you need it done?', o:['As soon as possible','This month','Just planning ahead','Not sure yet'], q2l:'Timing', ask:'Hi! Do you do free estimates?', visit:'job', price:'Every job is a little different, so the team quotes after a quick look. Estimates are free.'},
  hvac:{cat:'home', label:'Plumbing, heating and cooling', sample:'Bluewater Plumbing & Heating', color:'#1E19C2', icon:'M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z', desc:'Sorts emergencies from quotes and books the service call.', steps:['Service call','Free quote','Maintenance visit'], svc:['Repair or emergency','New install','Maintenance','General question'], q2:'How urgent is it?', o:["Today, it's urgent",'This week','Whenever works','Just getting a quote'], q2l:'Urgency', ask:'Hi, my furnace stopped working. Can someone come out?', visit:'service call', price:'Service calls start at $129, and the tech quotes any repair before starting.'},
  landscape:{cat:'home', label:'Landscaping and lawn care', sample:'Greenline Landscaping', color:'#2F9E44', icon:'M12 21V11M12 11c-4 0-7-3-7-7 4 0 7 3 7 7zM12 14c4 0 7-3 7-7-4 0-7 3-7 7z', desc:'Asks about the property and service, then books a free quote.', steps:['Free quote','Site visit','Consultation'], svc:['Lawn care','Landscape design','Snow removal','General question'], q2:'How big is the property?', o:['Small yard','Average home','Large lot','Commercial'], q2l:'Property size', ask:'Hi! Are you taking new lawn care customers?', visit:'job', price:'Weekly lawn care starts at $45 a visit for an average yard.'},
  cleaning:{cat:'home', label:'Cleaning services', sample:'Sparkle & Co. Cleaning', color:'#0C8599', icon:'M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM19 15l.8 1.7 1.7.8-1.7.8L19 20l-.8-1.7-1.7-.8 1.7-.8z', desc:'Asks the size and how often, then books the first cleaning.', steps:['Free quote','Walkthrough','First cleaning'], svc:['Home cleaning','Deep clean','Office cleaning','General question'], q2:'How often would you like it?', o:['One time','Every week','Every two weeks','Monthly'], q2l:'Frequency', ask:'Hi! How much is a cleaning for a 3-bedroom house?', visit:'cleaning', price:'A standard clean for a 3-bedroom home starts at $140.'},
  gym:{cat:'health', label:'Gym or fitness studio', sample:'Harbour Fitness Studio', color:'#C8102E', icon:'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12', desc:'Asks their interest and goal, then books a trial or tour.', steps:['Free trial','Tour','Consultation','First class'], svc:['Membership','Personal training','Classes','General question'], q2:"What's your main goal right now?", o:['Building strength','Improving fitness','Staying active','General health'], q2l:'Goal', ask:'Hey, do you do personal training?', visit:'first session', price:'Memberships start at $49 a month, and your first week is free.'},
  salon:{cat:'health', label:'Salon, barber or spa', sample:'Willow Hair & Spa', color:'#B5179E', icon:'M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M8.6 7.6L20 18M8.6 16.4L20 6', desc:'Asks which service and when works best, then books it.', steps:['Appointment','Consultation'], svc:['Haircut and styling','Colour','Spa or skin care','General question'], q2:'When works best for you?', o:['Weekdays','Evenings','Weekends','Flexible'], q2l:'Preferred time', ask:'Hi! Do you have any openings this week?', visit:'appointment', price:'Cuts start at $45, and colour is priced after a quick consultation.'},
  clinic:{cat:'health', label:'Physio, chiro or clinic', sample:'Canal Street Physio', color:'#0CA678', icon:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8v8M8 12h8', desc:"Asks what it's for and books a consultation or assessment.", steps:['Consultation','Assessment','Appointment'], svc:['New patient','Treatment or therapy','Consultation','General question'], q2:"What's it for?", o:['Injury or pain','Ongoing care','Check-up','Not sure yet'], q2l:'Reason', ask:'Hi, are you taking new patients?', visit:'appointment', price:'An initial assessment is $95, and follow-up visits are shorter.'},
  dental:{cat:'health', label:'Dental office', sample:'Brightside Dental', color:'#7048E8', icon:'M7 3C4 3 3 6 4 9c1 2 1 4 2 8 .5 2 2 4 3 1l1-4h4l1 4c1 3 2.5 1 3-1 1-4 1-6 2-8 1-3 0-6-3-6-2 0-3 1-5 1S9 3 7 3z', desc:'Asks what they need and about coverage, then books the visit.', steps:['New patient exam','Cleaning','Consultation'], svc:['New patient','Cleaning and check-up','Tooth pain','General question'], q2:'Do you have dental coverage?', o:['Yes','No','Not sure','Prefer to discuss'], q2l:'Coverage', ask:'Hi, are you accepting new patients?', visit:'appointment', price:'A new patient exam with X-rays is $180, and the front desk can check your coverage.'},
  pet:{cat:'health', label:'Pet grooming and care', sample:'Paws & Co. Grooming', color:'#D6336C', icon:'M12 12c-3 0-5 3-5 5 0 2 2 3 5 3s5-1 5-3c0-2-2-5-5-5zM8 4.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6M16 4.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6M4.5 9.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6M19.5 9.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6', desc:'Asks the pet size and service, then books the appointment.', steps:['Grooming appointment','Meet and greet','Consultation'], svc:['Full groom','Bath and tidy','Nail trim','General question'], q2:'What size is your dog?', o:['Small','Medium','Large','Extra large'], q2l:'Dog size', ask:'Hi! Do you have any grooming spots next week?', visit:'groom', price:'A full groom for a medium dog starts at $70.'},
  restaurant:{cat:'local', label:'Restaurant, café or catering', sample:'Lockside Kitchen', color:'#E67700', icon:'M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10', desc:'Takes reservations and catering requests with party size.', steps:['Reservation','Catering quote','Event booking'], svc:['Reservation','Catering','Private event','General question'], q2:'How many people?', o:['1 to 2','3 to 6','7 to 12','More than 12'], q2l:'Party size', ask:'Hi! Do you have a table for 4 this Saturday?', visit:'visit', price:'Catering starts at $22 a person, and the team sends a full menu.'},
  auto:{cat:'local', label:'Auto repair and detailing', sample:'Lakeshore Auto Care', color:'#495057', icon:'M3 13l2-6h14l2 6v5H3zM3 13h18M7 18v2M17 18v2M7 15.5h.01M17 15.5h.01', desc:'Gets the vehicle and the problem, then books the bay.', steps:['Appointment','Free inspection','Quote'], svc:['Repair or diagnostic','Oil change and maintenance','Detailing','General question'], q2:'What are you driving?', o:['Car','SUV or truck','Van','Something else'], q2l:'Vehicle', ask:'Hi, my check engine light is on. Can you take a look this week?', visit:'service', price:'Diagnostics are $89, and that goes toward the repair if you go ahead.'},
  events:{cat:'local', label:'Photography and events', sample:'Golden Hour Photography', color:'#F08C00', icon:'M4 7h4l2-3h4l2 3h4v13H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7', desc:'Checks the date and type of shoot, then books a call.', steps:['Consultation call','Quote','Booking'], svc:['Wedding','Family or portraits','Business or event','General question'], q2:"What's the date?", o:['This season','Next season','Next year','Not set yet'], q2l:'Date', ask:'Hi! Are you available for a wedding next June?', visit:'shoot', price:'Portrait sessions start at $250, and wedding packages are quoted on a quick call.'},
  realestate:{cat:'pro', label:'Real estate', sample:'Northgate Realty', color:'#C92A2A', icon:'M4 21V10l8-6 8 6v11zM9 21v-5h6v5', desc:'Sorts buyers from sellers and books a showing or evaluation.', steps:['Showing','Home evaluation','Consultation'], svc:['Buying','Selling','Home evaluation','General question'], q2:"What's your timeline?", o:['Next 3 months','3 to 6 months','6 months or more','Just looking'], q2l:'Timeline', ask:'Hi! Is the 3-bedroom listing still available?', visit:'showing', price:"Home evaluations are free, and there's no obligation to list."},
  pro:{cat:'pro', label:'Accounting, legal or insurance', sample:'Clearview Accounting', color:'#6D36C7', icon:'M4 7h16v13H4zM9 7V4h6v3M4 12h16', desc:'Qualifies the request and books a consultation.', steps:['Consultation','Discovery call','Quote'], svc:['Personal taxes','Business services','Bookkeeping','General question'], q2:'When do you need help?', o:['Right away','This month','Before tax season','Just exploring'], q2l:'Timing', ask:'Hi, are you taking new clients this tax season?', visit:'appointment', price:'Personal returns start at $150, and business work is quoted after a short call.'},
  other:{cat:'pro', label:'Other local business', sample:'Lakeside Services', color:'#5B6B88', icon:'M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6', desc:'Asks what they need and when, then books a call, quote or visit.', steps:['Consultation','Quote','Appointment'], svc:['Book a service','Get a quote','Pricing info','General question'], q2:'When are you looking to get started?', o:['This week','This month','Just researching','Not sure yet'], q2l:'Timing', ask:'Hi! Can I get some info on your services?', visit:'appointment', price:'Pricing depends on what you need, and I can text you our current rates.'}
};
const CATS = {home:'Home and property', health:'Health, beauty and pets', local:'Food, auto and events', pro:'Professional and other'};
function fillIndSelect(sel){
  sel.innerHTML = '';
  Object.keys(CATS).forEach(c => { const g = el('optgroup'); g.label = CATS[c]; Object.keys(IND).filter(k => IND[k].cat === c).forEach(k => { const o = el('option', null, IND[k].label); o.value = k; g.appendChild(o); }); sel.appendChild(g); });
}
const G = {name:'', handle:'', step:'', ind:'home'};
const art = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const initialsOf = s => s.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
function handoff(o){ try { sessionStorage.setItem('bm-demo', JSON.stringify(o)); } catch (e) {} }
const DEMOS = [
 {name:'Instagram DM intake', sub:'{handleDot}Instagram · sample', src:'Instagram', f0:{name:'Jordan T.'}, show:['Interested in','Details','Follow-Up Requested','Question'], labels:{Details:'{q2l}'},
  nodes:{
   start:{bot:[['sys','Saturday 10:14 PM']], ask:{type:'text', ph:'Message {gym}…', suggest:'{ask}', to:'menu'}, hint:'Send the business a message, like a real customer would.', on:{note:'Waiting for a message…'}},
   menu:{bot:[['bot',"Thanks for reaching out to {gym}! 👋 I'm the virtual assistant. What can we help with?"]], ask:{type:'chips', field:'Interested in', opts:[['{s0}','d2'],['{s1}','d2'],['{s2}','d2'],['{s3}','q']]}, hint:'Tap what you need.', on:{note:'Replied in seconds. Answers save to the contact as you go.'}},
   d2:{bot:[['bot','Got it. {q2}']], ask:{type:'chips', field:'Details', opts:[['{o0}','fu'],['{o1}','fu'],['{o2}','fu'],['{o3}','fu']]}, hint:'Pick an answer.'},
   fu:{bot:[['bot','Would you like someone from our team to reach out{stepAbout}?']], ask:{type:'chips', field:'Follow-Up Requested', opts:[['Yes, please','yes'],['Just browsing','browse'],['I have a question','q']]}, hint:'Each answer goes a different way. Try them all.'},
   yes:{bot:[['bot','Awesome! Someone from the team will be in touch soon.']], on:{alert:{ic:'lead', t:'New lead: {name}', rows:[['Source','Instagram inquiry'],['Interested in','{Interested in}'],['{q2l}','{Details}'],['Follow-up','Yes, please']]}, note:'One alert with everything the owner needs.'}, end:true},
   browse:{bot:[['bot','No problem at all! If anything comes up, just message us here.']], on:{note:"No alert. Browsers don't interrupt the owner."}, end:true},
   q:{pre:{alert:{ic:'q', t:'Question waiting: {name}', rows:[['Source','Instagram'],['Interested in','{Interested in|General question}']]}}, bot:[['bot','Got it! Type your question and a real person from {gym} will get back to you.']], ask:{type:'text', ph:'Type your question…', suggest:'Do you serve the Pelham area?', to:'qd', field:'Question'}, hint:'Ask anything. It goes to a real person.', on:{note:'The owner was alerted first, then the customer got a reply.'}},
   qd:{bot:[['sys','Handed to the {gym} team']], on:{note:'The question is saved on the contact for whoever replies.'}, end:true}
  }},
 {name:'Website form → booking', sub:'Website + text · sample', src:'Website form', f0:{}, show:['Interest','Booked','Status'],
  nodes:{
   start:{bot:[['sys','Website form · 9:42 PM']], ask:{type:'form', title:'Book {stepArt}', btn:'Send request', to:'tx', fields:[{k:'name', l:'First name', ph:'Sam', def:'Sam'},{k:'Interest', l:'Interested in', opts:['{stepCap}','{s0}','{s1}']}]}, hint:'Fill in the form, then send it.', on:{note:'Waiting for a form…'}},
   tx:{bot:[['sys','Text message · just now'],['bot','Hi {name}! Thanks for reaching out to {gym}. Pick a time for your {stepLower}:']], ask:{type:'chips', field:'Booked', opts:[['Thu 6:00 PM','bk'],['Fri 9:00 AM','bk'],['Sat 10:00 AM','bk']]}, hint:'Pick a time.', on:{alert:{ic:'lead', t:'New lead: {name}', rows:[['Source','Website form'],['Interested in','{Interest}'],['First reply','Instant text']]}}},
   bk:{bot:[['bot',"You're all set for {Booked}. See you then!"]], ask:{type:'chips', opts:[['Skip to the day before','rm']]}, hint:'Jump ahead to the reminder.', on:{set:{Status:'Booked'}, alert:{ic:'cal', t:'Booked: {name}', rows:[['When','{Booked}'],['For','{Interest}']]}}},
   rm:{bot:[['sys','The day before · 4:00 PM'],['bot',"Reminder: you're booked for {Booked}. Reply C to confirm or R to reschedule."]], ask:{type:'chips', opts:[['C','ok'],['R','rs']]}, hint:'Confirm, or try rescheduling.'},
   rs:{bot:[['bot','No problem! Pick a new time:']], ask:{type:'chips', field:'Booked', opts:[['Fri 9:00 AM','bk'],['Sat 10:00 AM','bk'],['Mon 5:30 PM','bk']]}, hint:'Pick a new time.', on:{set:{Status:'Rescheduling'}}},
   ok:{bot:[['bot','Confirmed. See you soon, {name}!']], on:{set:{Status:'Confirmed'}, alert:{ic:'check', t:'Confirmed: {name}', rows:[['When','{Booked}']]}, note:'Afterwards, the team marks it done so the monthly report is accurate.'}, end:true}
  }},
 {name:'Google review request', sub:'Text messages · sample', src:'Customer', f0:{name:'Priya K.'}, show:['Tag','Rating'], stats:{'Requests sent':17,'Reviews received':6},
  nodes:{
   start:{bot:[['sys',"Wed 4:30 PM · Priya's {visit} just wrapped up"]], ask:{type:'chips', where:'owner', log:'{visitCap} marked complete', opts:[['Mark {visit} complete','req']]}, hint:"You're the owner. Mark Priya's {visit} complete in the owner view.", on:{note:"Priya's {visit} just finished."}},
   req:{pre:{set:{Tag:'Visit completed'}}, bot:[['sys','Thursday 10:00 AM'],['bot',"Thanks for choosing {gym}, Priya! If you have a minute, we'd love your honest feedback on Google."]], ask:{type:'chips', opts:[['Leave a review','st'],['Not right now','no']]}, hint:"Now you're Priya. Leave a review, or don't.", on:{count:'Requests sent', note:'The same request for every eligible customer. No incentives.'}},
   st:{bot:[['sys','Google · {gym}']], ask:{type:'chips', field:'Rating', opts:[['★','dn'],['★★','dn'],['★★★','dn'],['★★★★','dn'],['★★★★★','dn']]}, hint:'Pick any rating.'},
   dn:{bot:[['sys','Review posted on Google']], on:{count:'Reviews received', note:'Every rating goes to Google. Nothing is filtered out.'}, end:true},
   no:{bot:[['sys','No reply']], on:{note:'Counted as a request sent. One ask, no pressure.'}, end:true}
  }},
 {name:'AI receptionist', sub:'Phone call · sample', src:'Missed call', title:'{Caller|Unknown caller}', f0:{}, show:['Caller','Asked about'],
  nodes:{
   start:{bot:[['sys','Mon 7:48 PM · closed for the day']], ask:{type:'chips', opts:[['Call {gym}','gr']]}, hint:'Call the business after hours.', on:{note:'Nobody is available to answer.'}},
   gr:{bot:[['sys','Call connected · AI receptionist'],['bot',"Thanks for calling {gym}. We're closed right now, but I can answer questions or take a message. What can I help with?"]], ask:{type:'chips', opts:[['How much does it cost?','pr'],['What are your hours?','hr'],['Can someone call me back?','nm']]}, hint:'Ask it something.', on:{note:'Missed call answered.'}},
   pr:{pre:{add:{'Asked about':'Pricing'}}, bot:[['bot','{priceLine} Anything else?']], ask:{type:'chips', opts:[['What are your hours?','hr'],['Can someone call me back?','nm'],["That's all, thanks",'by']]}, hint:'Ask another question, or ask for a callback.'},
   hr:{pre:{add:{'Asked about':'Hours'}}, bot:[['bot','{hoursLine} Anything else?']], ask:{type:'chips', opts:[['How much does it cost?','pr'],['Can someone call me back?','nm'],["That's all, thanks",'by']]}, hint:'Ask another question, or ask for a callback.'},
   nm:{bot:[['bot',"Sure! What's your name and number?"]], ask:{type:'text', ph:'Your name and number', suggest:'Chris, 905-555-0142', to:'cb', field:'Caller'}, hint:'Leave your name and number.'},
   cb:{bot:[['bot','Thanks! Someone from {gym} will call you back in the morning.'],['sys','Call ended · 1:52']], on:{alert:{ic:'phone', t:'Callback request', rows:[['Caller','{Caller}'],['Asked about','{Asked about|General}'],['Called','Mon 7:48 PM']]}, note:'The team calls back already knowing what they want.'}, end:true},
   by:{bot:[['bot','Thanks for calling. Have a great night!'],['sys','Call ended']], on:{note:'Call summary saved. No callback needed.'}, end:true}
  }}
];

if ($('chat')){
let di = 0, st = null, gen = 0;
const chat = $('chat'), comp = $('comp'), owner = $('owner');
const D = () => DEMOS[di];
const N = () => D().nodes[st.node];
const fmt = s => String(s).replace(/\{([^}|]+)(?:\|([^}]*))?\}/g, (m, k, f) => (st.f[k] != null && st.f[k] !== '') ? st.f[k] : (f || ''));
const scroll = () => chat.scrollTo({top: chat.scrollHeight, behavior: (reduce || st.instant) ? 'auto' : 'smooth'});
const initials = s => s.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

function tokens(d){
  const I = IND[G.ind], custom = !!G.name, step = G.step || I.steps[0], sl = step.toLowerCase(), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  return {
    gym: G.name || I.sample, color: I.color,
    handleDot: G.handle ? '@' + G.handle + ' · ' : '',
    s0: I.svc[0], s1: I.svc[1], s2: I.svc[2], s3: I.svc[3],
    q2: I.q2, q2l: I.q2l, o0: I.o[0], o1: I.o[1], o2: I.o[2], o3: I.o[3], ask: I.ask,
    stepCap: step, stepLower: sl, stepArt: art(sl), stepAbout: ' about booking ' + art(sl),
    visit: I.visit, visitCap: cap(I.visit),
    priceLine: custom ? 'I can text you our current pricing right now.' : I.price,
    hoursLine: custom ? "I can text you this week's hours right now." : "We're open weekdays 8 AM to 6 PM and Saturdays 9 AM to 2 PM."
  };
}
function addMsg(kind, text, raw){
  const m = el('div', 'm ' + kind + (st.instant ? ' now' : ''), raw ? text : fmt(text));
  chat.appendChild(m); scroll(); return m;
}
async function deliver(list, g){
  for (const [k, t] of list){
    if (!st.instant && !reduce){
      if (k === 'bot'){
        const ty = el('div', 'm bot typing'); ty.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(ty); scroll();
        await sleep(650 + Math.min(900, t.length * 8)); ty.remove();
      } else await sleep(250);
      if (g !== gen) return false;
    }
    addMsg(k, t);
  }
  return true;
}
function renderFields(){
  const d = D(), dl = $('ofields'), prev = st.shown || {};
  const nm = fmt(d.title || '{name|New contact}');
  $('ocname').textContent = nm;
  const known = nm && !/^(New|Unknown)/.test(nm);
  $('oav').textContent = known ? nm.trim().charAt(0).toUpperCase() : '?';
  $('oav').style.background = known ? 'var(--blue)' : 'var(--edge)';
  $('ocsrc').textContent = d.src;
  dl.innerHTML = '';
  const shown = {};
  d.show.forEach(k => {
    if (st.f[k] == null || st.f[k] === '') return;
    shown[k] = st.f[k];
    dl.append(el('dt', null, fmt((d.labels || {})[k] || k)), el('dd', prev[k] !== st.f[k] && !st.instant ? 'flash' : null, st.f[k]));
  });
  if (!dl.children.length) dl.appendChild(el('dd', 'empty', 'Answers appear here as they come in.'));
  st.shown = shown;
}
function renderStats(bump){
  const s = $('ostats');
  if (!D().stats){ s.hidden = true; return; }
  s.hidden = false; s.innerHTML = '';
  Object.keys(st.stats).forEach(k => {
    const t = el('div', 'stat' + (k === bump && !st.instant ? ' bump' : ''));
    t.append(el('b', null, String(st.stats[k])), el('span', null, k + ' this month (sample)'));
    s.appendChild(t);
  });
}
function fly(from, to){
  if (st.instant || reduce || !from) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  if (b.top > innerHeight || b.bottom < 0) return;
  const x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, dx = b.left + 26 - x1, dy = b.top + 24 - y1;
  const f = el('div', 'flyer'); f.style.left = x1 + 'px'; f.style.top = y1 + 'px'; document.body.appendChild(f);
  const anim = f.animate([
    {transform:'translate(-50%,-50%) scale(.5)', opacity:0},
    {transform:'translate(calc(-50% + ' + dx*.5 + 'px), calc(-50% + ' + (dy*.5 - 90) + 'px)) scale(1.3)', opacity:1, offset:.5},
    {transform:'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(.4)', opacity:.3}
  ], {duration:720, easing:'cubic-bezier(.5,0,.3,1)'});
  anim.onfinish = () => { f.remove(); owner.classList.remove('ping'); void owner.offsetWidth; owner.classList.add('ping'); };
}
function addAlert(a, from){
  const c = el('div', 'alert' + (st.instant ? ' now' : ''));
  c.innerHTML = '<div class="ah">' + ico(a.ic || 'lead') + '<b></b><small>now</small></div><dl class="rows"></dl>';
  c.querySelector('b').textContent = fmt(a.t);
  const dl = c.querySelector('dl');
  (a.rows || []).forEach(r => dl.append(el('dt', null, fmt(r[0])), el('dd', null, fmt(r[1]))));
  if (!dl.children.length) dl.remove();
  const box = $('oalerts'); box.prepend(c);
  while (box.children.length > 2) box.lastElementChild.remove();
  fly(from, c);
}
function apply(fx, from){
  if (!fx) return;
  if (fx.set) Object.assign(st.f, fx.set);
  if (fx.add) for (const k in fx.add){ const v = fx.add[k], o = st.f[k]; st.f[k] = o && !o.includes(v) ? o + ', ' + v : v; }
  renderFields();
  if (fx.count){ st.stats[fx.count]++; renderStats(fx.count); }
  if (fx.alert) addAlert(fx.alert, from);
  if (fx.note) $('onote').textContent = fx.note;
}
function idle(t){ comp.innerHTML = ''; comp.appendChild(el('div', 'idle', t)); }
function clearAsk(){ comp.innerHTML = ''; $('oacts').innerHTML = ''; chat.querySelectorAll('.qr,.fcard').forEach(e => e.remove()); }
function renderAsk(n){
  clearAsk();
  if (n.end){
    const bar = el('div', 'endbar');
    const b1 = el('button', null, 'Undo last answer'); b1.type = 'button'; b1.onclick = back;
    const b2 = el('button', 'go', 'Next demo →'); b2.type = 'button'; b2.onclick = () => { di = (di + 1) % DEMOS.length; start(); };
    bar.append(b1, b2); comp.appendChild(bar); return;
  }
  const a = n.ask; if (!a) return;
  if (a.type === 'chips'){
    const box = el('div', 'qr');
    a.opts.forEach(o => { const b = el('button', 'chip', fmt(o[0])); b.type = 'button'; b.onclick = () => act(o[0]); box.appendChild(b); });
    if (a.where === 'owner'){ $('oacts').appendChild(box); idle('Waiting on the front desk…'); }
    else { chat.appendChild(box); scroll(); idle('Tap an option above'); }
  } else if (a.type === 'text'){
    const sg = fmt(a.suggest);
    const sug = el('button', 'sug', 'Try: “' + sg + '”'); sug.type = 'button'; sug.onclick = () => act(sg);
    const f = el('form', 'cform'); f.innerHTML = '<input id="cin" autocomplete="off" maxlength="140" aria-label="Type a message"><button type="submit" aria-label="Send">' + ico('send') + '</button>';
    const i = f.querySelector('input'); i.placeholder = fmt(a.ph);
    f.onsubmit = e => { e.preventDefault(); act(i.value.trim() || sg); };
    comp.append(sug, f);
  } else if (a.type === 'form'){
    const c = el('form', 'fcard'); c.appendChild(el('b', null, fmt(a.title)));
    a.fields.forEach(fd => {
      const lb = el('label', null, fd.l); let inp;
      if (fd.opts){ inp = el('select'); [...new Set(fd.opts.map(fmt))].forEach(o => inp.appendChild(el('option', null, o))); }
      else { inp = el('input'); inp.placeholder = fd.ph; inp.value = fd.def || ''; inp.maxLength = 30; }
      inp.id = 'f-' + fd.k; inp.name = fd.k; lb.appendChild(inp); c.appendChild(lb);
    });
    const sb = el('button', null, a.btn); sb.type = 'submit'; c.appendChild(sb);
    c.onsubmit = e => { e.preventDefault(); const v = {}; a.fields.forEach(fd => { v[fd.k] = clean(c.elements[fd.k].value) || fd.def || fmt(fd.opts[0]); }); act(v); };
    chat.appendChild(c); scroll(); idle('Fill in the form above');
  }
}
async function enter(id){
  st.node = id; const n = N(), g = gen;
  st.busy = true; clearAsk(); if (!st.instant) idle('…');
  apply(n.pre, chat.lastElementChild);
  if (!(await deliver(n.bot || [], g)) || g !== gen) return;
  apply(n.on, chat.lastElementChild);
  st.busy = false; renderAsk(n); status();
}
function act(v){
  const n = N(), a = n.ask; if (st.busy || !a) return Promise.resolve();
  if (a.type === 'chips'){
    const o = a.opts.find(x => x[0] === v) || a.opts[0];
    st.hist.push(o[0]);
    if (a.where === 'owner') addAlert({ic:'check', t:a.log || o[0]}, null); else addMsg('me', fmt(o[0]), true);
    if (a.field){ st.f[a.field] = fmt(o[0]); renderFields(); }
    return enter(o[1]);
  }
  if (a.type === 'text'){
    const t = clean(v).slice(0, 140) || fmt(a.suggest); st.hist.push(t); addMsg('me', t, true);
    if (a.field){ st.f[a.field] = t; renderFields(); }
    return enter(a.to);
  }
  if (a.type === 'form'){
    st.hist.push(v); Object.assign(st.f, v); renderFields();
    addMsg('me', 'Form sent: ' + Object.values(v).join(' · '), true);
    return enter(a.to);
  }
}
function status(){
  const n = N();
  $('count').textContent = 'Step ' + (st.hist.length + 1);
  $('hint').textContent = st.busy ? '' : n.end ? 'End of this path. Undo to try a different answer, or try the next demo.' : 'Your turn: ' + fmt(n.hint || '');
}
function fresh(){
  gen++;
  const d = D();
  st = {node:'start', hist:[], f:Object.assign({}, d.f0, tokens(d)), stats:Object.assign({}, d.stats || {}), instant:false, busy:false, shown:{}};
  chat.innerHTML = ''; comp.innerHTML = ''; $('oalerts').innerHTML = ''; $('oacts').innerHTML = ''; $('onote').textContent = ''; $('hint').textContent = '';
  $('phead').innerHTML = '<div class="avatar"></div><div><b></b><small></small></div>';
  const av = $('phead').querySelector('.avatar'); av.style.background = st.f.color; av.textContent = initials(st.f.gym);
  $('phead').querySelector('b').textContent = st.f.gym; $('phead').querySelector('small').textContent = fmt(d.sub);
  if ($('dprof')){ const dp = $('dprof'), sub = fmt(d.sub); dp.innerHTML = '<div class="avatar"></div><b></b><small></small><span></span>'; const a2 = dp.querySelector('.avatar'); a2.style.background = st.f.color; a2.textContent = initials(st.f.gym); dp.querySelector('b').textContent = st.f.gym; dp.querySelector('small').textContent = sub + ' · Local business'; dp.querySelector('span').textContent = /instagram/i.test(sub) ? 'View profile' : 'Sample business'; }
  [...$('tabs').children].forEach((b, i) => b.setAttribute('aria-selected', i === di));
  renderFields(); renderStats();
}
function start(){ fresh(); enter('start'); }
async function replay(h){
  fresh(); st.instant = true;
  await enter('start');
  for (const x of h) await act(x);
  st.instant = false; renderAsk(N()); status();
}
function back(){ if (st.hist.length) replay(st.hist.slice(0, -1)); }
function persona(){
  const p = $('persona'); p.hidden = false; p.innerHTML = '';
  const lb = el('label', null, 'Business type'), sel = el('select'); sel.id = 'indSel';
  fillIndSelect(sel);
  sel.value = G.ind; sel.onchange = () => { G.ind = sel.value; G.step = ''; persona(); start(); };
  lb.appendChild(sel); p.appendChild(lb);
  const nm = el('input'); nm.id = 'pName'; nm.placeholder = 'Your business name'; nm.maxLength = 40; nm.value = G.name; nm.setAttribute('aria-label', 'Your business name');
  const ap = el('button', 'ap', 'Use my name'); ap.type = 'button';
  const applyName = () => { G.name = clean(nm.value).slice(0, 40); if (!G.name) G.handle = ''; persona(); start(); };
  ap.onclick = applyName; nm.onkeydown = e => { if (e.key === 'Enter'){ e.preventDefault(); applyName(); } };
  p.append(nm, ap);
  p.appendChild(el('span', null, G.name ? 'Personalized for ' + G.name + (G.handle ? ' (@' + G.handle + ')' : '') : 'Sample business: ' + IND[G.ind].sample));
  if (G.name){ const r = el('button', null, 'Use a sample business'); r.type = 'button'; r.onclick = () => { G.name = G.handle = ''; persona(); start(); }; p.appendChild(r); }
}
$('tabs').innerHTML = DEMOS.map(x => '<button type="button" role="tab">' + x.name + '</button>').join('');
[...$('tabs').children].forEach((b, i) => b.onclick = () => { di = i; start(); });
$('back').onclick = back;
$('restart').onclick = start;
const stage = $('stage'), phone = $('phone');
if (fine && !reduce){
  stage.addEventListener('pointermove', e => {
    if (phone.contains(e.target)){ phone.style.transform = ''; return; }
    const r = phone.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width)), y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height));
    phone.style.transform = 'perspective(1100px) rotateY(' + (x * 9).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
  });
  stage.addEventListener('pointerleave', () => { phone.style.transform = ''; });
}
function readHandoff(){
  let o = null;
  try { o = JSON.parse(sessionStorage.getItem('bm-demo') || 'null'); sessionStorage.removeItem('bm-demo'); } catch (e) {}
  const h = location.hash.match(/^#ind-([a-z]+)$/);
  if (!o && h && IND[h[1]]) o = {ind: h[1]};
  if (!o) return;
  if (o.ind && IND[o.ind]) G.ind = o.ind;
  G.name = clean(o.name).slice(0, 40);
  G.handle = G.name ? clean(o.handle).replace(/^@+/, '').replace(/\s+/g, '').slice(0, 30) : '';
  G.step = IND[G.ind].steps.includes(o.step) ? o.step : '';
  if (typeof o.ch === 'number' && DEMOS[o.ch]) di = o.ch;
}
readHandoff(); persona(); start();
}
document.querySelectorAll('.spot').forEach(s => s.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); s.style.setProperty('--mx', (e.clientX - r.left) + 'px'); s.style.setProperty('--my', (e.clientY - r.top) + 'px'); }));

/* ---------- 3D tilt on hover for cards marked data-tilt ---------- */
function bindTilt(root){
  if (!fine || reduce) return;
  root.querySelectorAll('[data-tilt]').forEach(c => {
    if (c.dataset.tb) return; c.dataset.tb = '1';
    const m = +c.dataset.tilt || 6;
    c.addEventListener('pointermove', e => {
      if (c.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){ c.style.transform = ''; return; }
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = 'perspective(1000px) rotateX(' + (-y * m).toFixed(2) + 'deg) rotateY(' + (x * m).toFixed(2) + 'deg)';
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* ---------- home: build-your-demo card sends you to the demo page ---------- */
if ($('hcard')){
  let heroDemo = 0;
  const gInd = $('gInd'), gStep = $('gStep');
  fillIndSelect(gInd);
  const fillSteps = () => { gStep.innerHTML = ''; IND[gInd.value].steps.forEach(s => gStep.appendChild(el('option', null, s))); };
  gInd.value = G.ind; fillSteps(); gInd.onchange = fillSteps;
  const htabs = [...document.querySelectorAll('.htabs button')];
  htabs.forEach(b => b.onclick = () => { heroDemo = +b.dataset.demo; htabs.forEach(x => x.setAttribute('aria-selected', x === b)); $('handleWrap').hidden = heroDemo !== 0; });
  $('hcard').onsubmit = e => {
    e.preventDefault();
    handoff({name: clean($('gName').value).slice(0, 40), handle: clean($('gHandle').value), ind: gInd.value, step: gStep.value, ch: heroDemo});
    markInternal(); location.href = 'demo.html#ind-' + gInd.value;
  };
}

/* ---------- who it's for: industry cards with category filters ---------- */
if ($('inds')){
  const indsEl = $('inds'), indf = $('indf');
  let cat = 'all';
  const renderInds = () => {
    indsEl.innerHTML = '';
    Object.keys(IND).filter(k => cat === 'all' || IND[k].cat === cat).forEach((k, n) => {
      const I = IND[k], a = el('article', 'ind spot flip'); a.dataset.tilt = '7'; a.style.setProperty('--k', n);
      a.innerHTML = '<span class="fi"><svg viewBox="0 0 24 24"><path d="' + I.icon + '"/></svg></span><h3></h3><p></p><small></small><a class="tryit" href="demo.html#ind-' + k + '">Try it <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>';
      a.querySelector('.fi').style.background = I.color; a.querySelector('.fi').style.color = I.color;
      a.querySelector('.fi svg').style.color = '#fff';
      a.querySelector('h3').textContent = I.label; a.querySelector('p').textContent = I.desc; a.querySelector('small').textContent = 'Books: ' + I.steps[0].toLowerCase();
      a.querySelector('.tryit').onclick = () => handoff({ind: k});
      indsEl.appendChild(a);
    });
    bindTilt(indsEl);
  };
  [['all', 'All']].concat(Object.entries(CATS)).forEach(([k, lbl]) => {
    const b = el('button', null, lbl); b.type = 'button'; b.setAttribute('aria-pressed', k === cat);
    b.onclick = () => { cat = k; [...indf.children].forEach(x => x.setAttribute('aria-pressed', x === b)); renderInds(); };
    indf.appendChild(b);
  });
  renderInds();
}
bindTilt(document);

/* ---------- 3D phone: a chat plays on its own, the phone turns with scroll and mouse ---------- */
if ($('evis')){
  const ev = $('evis'), p3 = $('p3d'), flip = $('p3flip'), lc = $('loopChat'), fa = $('f3a'), fb = $('f3b');
  let spin = 0;
  const turn = async () => { spin += 180; flip.style.setProperty('--spin', spin + 'deg'); await sleep(1450); };
  const ORDER = ['home', 'salon', 'restaurant', 'auto', 'dental', 'gym', 'hvac', 'realestate', 'pet', 'cleaning'];
  let oi = 0, SCRIPT = [];
  const head = $('p3d').querySelector('.eh');
  function setup(k){
    const I = IND[k], st0 = I.steps[0].toLowerCase();
    head.querySelector('i').style.background = I.color; head.querySelector('i').textContent = initialsOf(I.sample); head.querySelector('b').textContent = I.sample;
    const lp = $('lprof'); if (lp){ lp.querySelector('i').style.background = I.color; lp.querySelector('i').textContent = initialsOf(I.sample); lp.querySelector('b').textContent = I.sample; }
    SCRIPT = [['me', I.ask], ['bot', 'Hi! Thanks for reaching out 👋 What can we help with?'], ['chips', I.svc.slice(0, 3), 0], ['bot', 'Got it. ' + I.q2], ['chips', I.o.slice(0, 2), 1, 'lead'],
      ['bot', 'Perfect. Want to pick a time for your ' + st0 + '?'], ['chips', ['Thu 4:30 PM', 'Fri 10:00 AM'], 0], ['bot', "You're booked ✓ Thu 4:30 PM. We'll text you a reminder the day before.", 'booked'],
      ['me', 'Perfect, thank you!'], ['bot', 'Anytime! Just reply here if anything changes.']];
    fa.querySelector('.fs').textContent = I.svc[0] + ' · ' + I.o[1];
    fb.querySelector('b').textContent = I.steps[0] + ' booked';
  }
  setup(ORDER[0]);
  // new messages land at the bottom and the chat scrolls, like a real one
  const keep = () => lc.scrollTo({top: lc.scrollHeight, behavior: reduce ? 'auto' : 'smooth'});
  const bubble = (k, txt) => { const b = el('div', 'lb ' + k, txt); lc.appendChild(b); keep(); return b; };
  const chips = (list, sel) => { const c = el('div', 'lch'); list.forEach((x, i) => c.appendChild(el('span', i === sel ? 'sel' : null, x))); lc.appendChild(c); keep(); };
  const renderAll = () => { lc.innerHTML = ''; SCRIPT.forEach(s => s[0] === 'chips' ? chips(s[1], s[2]) : bubble(s[0], s[1])); fa.classList.add('on'); fb.classList.add('on'); };
  let visible = false, running = false;
  async function loop(){
    if (running) return; running = true;
    while (visible){
      lc.classList.remove('fade'); lc.innerHTML = ''; fa.classList.remove('on'); fb.classList.remove('on');
      setup(ORDER[oi++ % ORDER.length]);
      if (spin % 360 !== 0) await turn();
      for (const s of SCRIPT){
        if (s[0] === 'bot'){ const t = bubble('bot typing', ''); t.innerHTML = '<i></i><i></i><i></i>'; await sleep(450); t.remove(); bubble('bot', s[1]); if (s[2] === 'booked') fb.classList.add('on'); }
        else if (s[0] === 'me'){ bubble('me', s[1]); }
        else { chips(s[1], s[2]); if (s[3] === 'lead') fa.classList.add('on'); }
        await sleep(s[0] === 'chips' ? 420 : s[0] === 'me' ? 450 : 600);
      }
      await sleep(2600); lc.classList.add('fade'); fa.classList.remove('on'); fb.classList.remove('on'); await sleep(400);
      if (!reduce){ spin += 360; flip.style.setProperty('--spin', spin + 'deg'); await sleep(1300); }
    }
    running = false;
  }
  // the chat plays for everyone (with Reduce Motion: no spinning or tilting, messages just appear)
  flip.style.setProperty('--spin', '0deg');
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }, {threshold: .2}).observe(ev);
  if (!reduce){
    ev.addEventListener('pointermove', e => { const r = ev.getBoundingClientRect(); p3.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 30).toFixed(2) + 'deg'); p3.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - .5) * 18).toFixed(2) + 'deg'); });
    ev.addEventListener('pointerleave', () => { p3.style.setProperty('--ry', '0deg'); p3.style.setProperty('--rx', '0deg'); });
    let tk = false;
    const tilt = () => { const r = ev.getBoundingClientRect(), c = (r.top + r.height / 2) / innerHeight; p3.style.setProperty('--sy', Math.max(-30, Math.min(30, (Math.max(-1, Math.min(1.5, c)) - .5) * -56)).toFixed(2) + 'deg'); tk = false; };
    addEventListener('scroll', () => { if (!tk){ tk = true; requestAnimationFrame(tilt); } }, {passive: true});
    tilt();
  }
}

/* ---------- 3D layer stack: spreads apart as it scrolls into view, turns with the mouse ---------- */
if ($('stack3d')){
  const box = $('stack3d'), iso = $('iso');
  if (reduce) iso.style.setProperty('--spread', '.6');
  else {
    let tk = false;
    const upd = () => { const r = box.getBoundingClientRect(), c = (r.top + r.height / 2) / innerHeight; iso.style.setProperty('--spread', Math.max(0, Math.min(1, 1.15 - Math.abs(c - .5) * 1.9)).toFixed(3)); tk = false; };
    addEventListener('scroll', () => { if (!tk){ tk = true; requestAnimationFrame(upd); } }, {passive: true});
    upd();
    if (fine){
      box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); iso.style.setProperty('--rz', (((e.clientX - r.left) / r.width - .5) * 22).toFixed(2) + 'deg'); });
      box.addEventListener('pointerleave', () => iso.style.setProperty('--rz', '0deg'));
    }
  }
}

/* ---------- website designs: 3D stack that cycles, with picker and mouse tilt ---------- */
if ($('wstage')){
  const cards = [...document.querySelectorAll('.wcard')], picks = [...document.querySelectorAll('#wpick button')], stage = $('wstage'), rig = $('wrig');
  let front = 0, timer = null, seen = false;
  const show = f => { front = f; cards.forEach((c, i) => c.style.setProperty('--p', (i - f + cards.length) % cards.length)); picks.forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === f)); };
  const auto = () => { clearInterval(timer); if (reduce) return; timer = setInterval(() => { if (seen && !document.hidden) show((front + 1) % cards.length); }, 3400); };
  picks.forEach(b => b.onclick = () => { show(+b.dataset.w); auto(); });
  new IntersectionObserver(es => seen = es[0].isIntersecting).observe(stage);
  auto();
  if (fine && !reduce){
    stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); rig.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 16).toFixed(2) + 'deg'); rig.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - .5) * 10).toFixed(2) + 'deg'); });
    stage.addEventListener('pointerleave', () => { rig.style.setProperty('--ry', '0deg'); rig.style.setProperty('--rx', '0deg'); });
  }
}

/* ---------- services showcase: pinned 3D phone that flips to each service ---------- */
if ($('svstage')){
  const I2 = {bars: 'M4 20V10M10 20V4M16 20v-7M22 20H2'};
  const ic = k => ICON[k] ? ico(k) : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + I2[k] + '"/></svg>';
  const head = (col, ini, name, sub) => '<div class="eh"><i style="background:' + col + '">' + ini + '</i><div><b>' + name + '</b><small>' + sub + '</small></div></div>';
  const d = n => ' style="--d:' + (0.75 + n * 0.32).toFixed(2) + 's"';
  const SCREENS = [
    {h: head('#E8590C', 'NR', 'Northside Roofing', 'Instagram'), b: '<div class="lb me sx"' + d(0) + '>Hi! Do you do free estimates?</div><div class="lb bot sx"' + d(1) + '>Thanks for reaching out! 👋 What can we help with?</div><div class="lch sx"' + d(2) + '><span>Repair</span><span>Replacement</span><span class="sel">Free estimate</span></div><div class="lb bot sx"' + d(3) + '>Got it. When do you need it done?</div><div class="lch sx"' + d(4) + '><span>ASAP</span><span class="sel">This month</span></div>',
     a: ['lead', 'New lead: Jordan T.', 'Free estimate · This month'], b2: ['check', 'Replied instantly', 'Any hour, every day', '#0CA678']},
    {h: head('#E8590C', 'NR', 'Northside Roofing', 'Website + text'), b: '<div class="mf sx"' + d(0) + '><b>Book a free estimate</b><div class="in">Sam R.</div><div class="in">Roof repair</div><div class="bt">Request sent ✓</div></div><div class="lb bot sx"' + d(2) + '>Hi Sam! Thanks for reaching out to Northside Roofing. Pick a time for your free estimate:</div><div class="lch sx"' + d(3) + '><span>Thu 4:30 PM</span><span class="sel">Fri 9:00 AM</span></div>',
     a: ['lead', 'New lead: Sam R.', 'Website form · Roof repair'], b2: ['chat', 'Instant text sent', 'With a booking link', '#0CA678']},
    {h: head('#B5179E', 'WH', 'Willow Hair & Spa', 'Bookings'), b: '<div class="nb"' + d(4) + '><i>✓</i><div><b>Reminder sent</b>Tomorrow 5:30 PM · Colour</div></div><div class="cal sx"' + d(0) + '><div class="mo">December</div><div class="days"><span>M<b>7</b></span><span>T<b>8</b></span><span>W<b class="sel">9</b></span><span>T<b>10</b></span><span>F<b>11</b></span><span>S<b>12</b></span><span>S<b>13</b></span></div></div><div class="slots sx"' + d(1) + '><span>Wed 2:00 PM</span><span class="sel">Wed 5:30 PM · Booked</span><span>Wed 7:00 PM</span></div><div class="lb bot sx"' + d(2) + '>You\'re all set for Wed 5:30 PM. See you then!</div>',
     a: ['cal', 'Appointment booked', 'Wed 5:30 PM · Colour'], b2: ['check', 'Reminder confirmed', 'Day-before text', '#0CA678']},
    {h: head('#E67700', 'LK', 'Lockside Kitchen', 'Text message'), b: '<div class="lb bot sx"' + d(0) + '>Thanks for dining with Lockside Kitchen! If you have a minute, we\'d love your honest feedback on Google.</div><div class="lb me sx"' + d(1) + '>Leave a review</div><div class="stars sx"' + d(2) + '>★★★★★</div><div class="lb bot sx"' + d(3) + ' style="align-self:center;background:#0CA67833">Review posted on Google ✓</div>',
     a: ['star', 'Review request sent', 'After a completed visit'], b2: ['bars', 'Requests and reviews tracked', 'No filtering, no incentives', '#F08C00']},
    {h: head('#1E19C2', 'BP', 'Bluewater Plumbing', 'Phone · AI receptionist'), b: '<div class="callui sx"' + d(0) + '><div class="av">BP</div><b>Call connected</b><small>AI receptionist · 01:12</small></div><div class="lb bot sx"' + d(1) + '>Thanks for calling Bluewater. We\'re closed, but I can help or take a message.</div><div class="lb me sx"' + d(2) + '>My furnace stopped working.</div><div class="lb bot sx"' + d(3) + '>Sorry to hear that. What\'s the best number to reach you?</div>',
     a: ['phone', 'Callback request', 'Furnace not working'], b2: ['chat', 'Missed-call text sent', 'Sorry we missed you…', '#0CA678']},
    {h: head('#5B3DF5', 'BM', 'Monthly report', 'Sample numbers'), b: '<div class="rep"><div class="tl sx"' + d(0) + '><div><b>24</b>Inquiries</div><div><b>9</b>Booked</div><div><b>7</b>Showed up</div></div><div class="br sx"' + d(1) + '><div>Instagram<i style="width:100%;--d:1.4s"></i></div><div>Website form<i style="width:62%;--d:1.6s"></i></div><div>Phone<i style="width:38%;--d:1.8s"></i></div></div><div class="lb bot sx"' + d(3) + '>Next month: add review requests after every visit.</div></div>',
     a: ['bars', 'December report ready', 'Sample numbers shown'], b2: ['check', 'Only confirmed numbers', 'Bookings and show-ups', '#0CA678']}
  ];
  const card = (el2, c, col) => { el2.innerHTML = '<span class="ic"' + (col ? ' style="background:' + col + '"' : '') + '>' + ic(c[0]) + '</span><div><b></b><span></span></div>'; el2.querySelector('b').textContent = c[1]; el2.querySelector(':scope > div > span').textContent = c[2]; };
  const blocks = [...document.querySelectorAll('.svb')], scr = $('svscreen'), flip = $('svflip'), fa = $('svfa'), fb = $('svfb'), progEl = $('svprog'), stg = $('svstage'), p3 = $('svp3d');
  const names = ['Instagram', 'Website', 'Booking', 'Reviews', 'Phone', 'Report'];
  progEl.innerHTML = names.map((n, i) => '<button type="button" data-i="' + i + '">' + n + '</button>').join('');
  [...progEl.children].forEach(b => b.onclick = () => blocks[+b.dataset.i].scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'center'}));
  const fill = i => { const S = SCREENS[i]; scr.innerHTML = S.h + '<div class="svbody">' + S.b + '</div>'; card(fa, S.a); card(fb, S.b2, S.b2[3]); };
  // phones for small screens, one per block
  blocks.forEach((bl, i) => { const S = SCREENS[i], m = bl.querySelector('.svmini'); m.innerHTML = '<div class="mph"><div class="sv-scr">' + S.h + '<div class="svbody">' + S.b + '</div></div></div><div class="f3"></div>'; card(m.querySelector('.f3'), S.a); });
  let cur = -1, want = 0, busy = false, spin = 0;
  const mark = i => { blocks.forEach((b, k) => b.classList.toggle('on', k === i)); [...progEl.children].forEach((b, k) => b.setAttribute('aria-current', k === i)); };
  async function go(i){
    want = i; mark(i);
    if (busy) return; busy = true;
    while (cur !== want){
      const target = want;
      fa.classList.remove('on'); fb.classList.remove('on');
      if (cur === -1 || reduce){ fill(target); cur = target; break; }
      spin += 180; flip.style.setProperty('--spin', spin + 'deg'); await sleep(700);
      fill(target); cur = target;
      spin += 180; flip.style.setProperty('--spin', spin + 'deg'); await sleep(650);
    }
    setTimeout(() => { if (cur === want) fa.classList.add('on'); }, 500);
    setTimeout(() => { if (cur === want) fb.classList.add('on'); }, 1100);
    busy = false;
    if (cur !== want) go(want);
  }
  go(0);
  const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) go(+e.target.dataset.s); }), {rootMargin: '-45% 0px -45% 0px'});
  blocks.forEach(b => obs.observe(b));
  if (fine && !reduce){
    stg.addEventListener('pointermove', e => { const r = stg.getBoundingClientRect(); p3.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 30).toFixed(2) + 'deg'); p3.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - .5) * 18).toFixed(2) + 'deg'); });
    stg.addEventListener('pointerleave', () => { p3.style.setProperty('--ry', '0deg'); p3.style.setProperty('--rx', '0deg'); });
  }
}

/* ---------- home: business-type icon cloud on the "Who it's for" card ---------- */
if ($('xicons')){
  $('xicons').innerHTML = ['home', 'salon', 'restaurant', 'gym', 'dental', 'auto', 'hvac', 'pet', 'realestate', 'cleaning'].map((k, n) => '<i style="background:' + IND[k].color + ';--d:' + (n * .35).toFixed(2) + 's"><svg viewBox="0 0 24 24"><path d="' + IND[k].icon + '"/></svg></i>').join('');
}

/* ---------- service tile loops ---------- */
document.querySelectorAll('.viz[data-loop]').forEach(v => {
  const items = [...v.querySelectorAll('[data-k]')], n = Math.max(...items.map(i => +i.dataset.k));
  let s = n, on = false;
  const show = () => items.forEach(i => i.classList.toggle('on', +i.dataset.k <= s));
  show();
  if (reduce) return;
  new IntersectionObserver(es => on = es[0].isIntersecting).observe(v);
  setInterval(() => { if (!on || document.hidden) return; s = s >= n + 3 ? 0 : s + 1; show(); }, 950);
});

/* ---------- scroll progress + current section in nav ---------- */
const prog = $('progress');
let ticking = false;
const navEl = document.querySelector('nav');
const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')'; navEl.classList.toggle('solid', scrollY > 40); ticking = false; };
addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(onScroll); }, {passive: true});
onScroll();
const pageName = (document.querySelector('meta[name="bm-page"]') || {}).content || 'home';
document.querySelectorAll('nav .links a, .mmenu a[data-page]').forEach(a => a.setAttribute('aria-current', a.dataset.page === pageName));
/* phone menu: opens a panel with every page (Home included); closes on a link, Escape, or a tap outside */
if ($('mbtn')){
  const mb = $('mbtn'), mm = $('mmenu');
  const setOpen = o => { mm.hidden = !o; mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); document.querySelector('nav').classList.toggle('open', o); };
  mb.onclick = () => setOpen(mm.hidden);
  mm.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mm.hidden){ setOpen(false); mb.focus(); } });
  document.addEventListener('click', e => { if (!mm.hidden && !e.target.closest('nav')) setOpen(false); });
}
function markInternal(){ try { sessionStorage.setItem('bm-int', '1'); } catch (e) {} }
document.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.host === location.host && !a.target) markInternal(); });

/* ---------- particle field behind the hero, kept clear of text and the card ---------- */
let lit = .45;
if (!reduce && $('sky')){
  const cv = $('sky'), cx = cv.getContext('2d'), hero = cv.parentElement;
  const txt = [...document.querySelectorAll('.hcopy > *, .hcard, .phero-copy > *, .part .pc, nav .wrap')];
  const BLUE = '57,123,255', DEEP = '0,99,255', WHITE = '255,255,255';
  let W = 0, H = 0, run = true, glow = .45, mx = -1e4, my = -1e4, t = 0, zones = [];
  const dots = [];
  const grow = (r, n) => ({x1: r.x1 - n, y1: r.y1 - n, x2: r.x2 + n, y2: r.y2 + n});
  const rel = (e, r) => { const b = e.getBoundingClientRect(); return {x1: b.left - r.left, y1: b.top - r.top, x2: b.right - r.left, y2: b.bottom - r.top}; };
  const measure = () => { const r = hero.getBoundingClientRect(); zones = txt.map(e => grow(rel(e, r), 16)); };
  function size(){ const dpr = Math.min(devicePixelRatio || 1, 2), r = hero.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); measure(); }
  function fade(x, y){ let f = 1; for (const z of zones){ const dx = Math.max(z.x1 - x, 0, x - z.x2), dy = Math.max(z.y1 - y, 0, y - z.y2); f = Math.min(f, Math.hypot(dx, dy) / 60); if (f <= 0) return 0; } return Math.min(1, f); }
  function dot(x, y, r, c, a){
    if (a <= .01) return;
    if (r > 1.1){ cx.fillStyle = 'rgba(' + c + ',' + (a * .16).toFixed(3) + ')'; cx.beginPath(); cx.arc(x, y, r * 3.4, 0, 6.283); cx.fill(); }
    cx.fillStyle = 'rgba(' + c + ',' + a.toFixed(3) + ')'; cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.fill();
  }
  const pick = () => { const q = Math.random(); return q < .3 ? WHITE : q < .65 ? BLUE : DEEP; };
  function seed(){
    dots.length = 0;
    const n = Math.max(50, Math.min(190, Math.round(W * H / 6500)));
    for (let i = 0; i < n; i++){ const vx = (Math.random() - .5) * .16, vy = -(.04 + Math.random() * .18); dots.push({x: Math.random() * W, y: Math.random() * H, vx, vy, bx: vx, by: vy, r: .5 + Math.random() ** 2 * 1.9, ph: Math.random() * 6.28, sp: .012 + Math.random() * .03, c: pick()}); }
  }
  function tick(){
    if (!run || document.hidden) return;
    t++; glow += (lit - glow) * .04;
    if (t % 6 === 0) measure();
    cx.clearRect(0, 0, W, H);
    for (const d of dots){
      const dx = d.x - mx, dy = d.y - my, dd = dx * dx + dy * dy;
      let boost = 0;
      if (dd < 25600){ const q = Math.sqrt(dd) || 1, k = 1 - q / 160; d.vx += dx / q * k * .22; d.vy += dy / q * k * .22; boost = k; }
      d.vx += (d.bx - d.vx) * .03; d.vy += (d.by - d.vy) * .03; d.x += d.vx; d.y += d.vy;
      if (d.y < -12){ d.y = H + 12; d.x = Math.random() * W; } else if (d.y > H + 12) d.y = -12;
      if (d.x < -12) d.x = W + 12; else if (d.x > W + 12) d.x = -12;
      const f = fade(d.x, d.y); if (!f) continue;
      const tw = .5 + .5 * Math.sin(t * d.sp + d.ph);
      dot(d.x, d.y, d.r * (1 + boost * .9), d.c, Math.min(1, (.4 + .6 * tw) * f * glow * (.8 + boost * 1.4)));
    }
    requestAnimationFrame(tick);
  }
  size(); seed();
  new ResizeObserver(() => { const w = W; size(); if (Math.abs(W - w) > 80) seed(); }).observe(hero);
  if (document.fonts) document.fonts.ready.then(measure);
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -1e4; });
  new IntersectionObserver(es => { run = es[0].isIntersecting; if (run) requestAnimationFrame(tick); }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && run) requestAnimationFrame(tick); });
  requestAnimationFrame(tick);
}

/* ---------- page ready: hero entrance, alert toast loop ---------- */
function ready(){ document.body.classList.add('ready'); lit = 1; }

/* ---------- logo intro: plays full screen, shines, then lands in the nav ---------- */
const splash = $('splash'), svid = $('introVid'), sland = $('sland'), navlogo = $('navlogo');
let landing = false, flown = false;
function land(){
  if (landing) return; landing = true;
  splash.classList.add('lit');
  setTimeout(flyHome, 250);
}
function flyHome(){
  if (flown) return; flown = true;
  const a = sland.getBoundingClientRect(), b = navlogo.getBoundingClientRect();
  splash.classList.add('out'); ready();
  if (reduce){ // Reduce Motion: no fly-across, just a short fade into the page
    const fd = splash.animate([{opacity: 1}, {opacity: 0}], {duration: 450, easing: 'ease', fill: 'forwards'});
    fd.onfinish = () => { document.body.classList.remove('intro'); splash.hidden = true; fd.cancel(); };
    return;
  }
  const move = [{transform:'none'}, {transform:'translate(' + (b.left - a.left) + 'px,' + (b.top - a.top) + 'px) scale(' + (b.width / a.width) + ')'}], timing = {duration:700, easing:'cubic-bezier(.65,0,.25,1)', fill:'forwards'};
  const an = sland.animate(move, timing), dk = $('slandD');
  // the page is light now: crossfade the white-text logo into the dark-text one while it flies to the nav
  sland.animate([{opacity:1}, {opacity:1, offset:.35}, {opacity:0}], {duration:700, fill:'forwards'});
  const an2 = dk ? dk.animate(move, timing) : null;
  if (dk) dk.animate([{opacity:0}, {opacity:0, offset:.35}, {opacity:1}], {duration:700, fill:'forwards'});
  an.onfinish = () => { document.body.classList.remove('intro'); splash.hidden = true; document.getAnimations().forEach(x => { if (x.effect && (x.effect.target === sland || x.effect.target === dk)) x.cancel(); }); };
}
function runIntro(replaying){
  landing = false; flown = false;
  splash.classList.remove('lit', 'out', 'boot'); splash.hidden = false;
  document.body.classList.add('intro');
  // the intro is an animated image (plays everywhere, even where phones block video autoplay)
  const me = ++introRun, ANIM = 2250;
  const begin = at => setTimeout(() => { if (me === introRun && !landing) land(); }, Math.max(0, ANIM - (performance.now() - at)));
  const waitLoad = () => { svid.onload = () => begin(performance.now()); svid.onerror = () => { if (me === introRun) land(); }; };
  if (replaying){ waitLoad(); svid.src = 'logo-intro.webp?r=' + Date.now(); }
  else if (window.__introAt) begin(window.__introAt);
  else { waitLoad(); if (!svid.getAttribute('src')) svid.src = 'logo-intro.webp'; }
  setTimeout(() => { if (me === introRun && !landing) land(); }, 7000);
}
let introRun = 0;
$('replayIntro').onclick = () => { scrollTo(0, 0); runIntro(true); };
// the home page opens with its own 3D hero animation instead of the full-screen logo intro
if (!splash){ ready(); $('replayIntro').onclick = () => { scrollTo(0, 0); document.dispatchEvent(new CustomEvent('bm:replay')); }; }
else if (document.documentElement.classList.contains('skip-intro')){ splash.hidden = true; document.body.classList.remove('intro'); ready(); }
else runIntro();
}

/* ---------- websites page: homepage design gallery lightbox ---------- */
if (document.getElementById('hlb')){
  const dlg = document.getElementById('hlb'), dI = document.getElementById('hlbD'), mI = document.getElementById('hlbM'), cap = document.getElementById('hlbC');
  document.querySelectorAll('.hg').forEach(a => a.addEventListener('click', e => {
    if (typeof dlg.showModal !== 'function') return;
    e.preventDefault();
    dI.src = a.getAttribute('href'); dI.alt = a.querySelector('.hgb img').alt;
    mI.src = a.dataset.m; mI.alt = 'The same homepage on a phone';
    cap.textContent = a.querySelector('.hgc b').textContent;
    const full = document.getElementById('hlbF'); if (full){ full.hidden = !a.dataset.full; if (a.dataset.full) full.href = a.dataset.full; }
    dlg.showModal();
  }));
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.hlx')) dlg.close(); });
}
