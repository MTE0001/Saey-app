// plan.js: the eight tracks, their daily items, targets and points, the 30-day cycle and the
// foundation projects. Pure data and date helpers; loads after i18n.js and before everything else.
document.documentElement.setAttribute('dir','rtl');
const CYCLE=30;
const TRACKS=['الإيمان والروحانية','الصحة والطاقة','الأسرة والعلاقات','العمل والمسار المهني','الحياة المالية','العقل والنمو الشخصي','العطاء والأثر','الترفيه والاستجمام'];
const GOALS=['أن تصبح العبادة اليومية ثابتة لا تحتاج قرارًا كل يوم.','نوم كافٍ وحركة منتظمة ضمن التوصيات العلمية لعمرك.','حضور حقيقي مع الأسرة، وتواصل منتظم مع المقربين.','وضوح الأولويات، والتحكم في العمل بدل أن يتحكم فيك.','معرفة دقيقة بأين يذهب المال، وادخار تلقائي.','عادة قراءة وتعلم ثابتة دون ضغط.','عطاء منتظم ولو بسيط.','راحة مقصودة بلا شعور بالذنب.'];
const MINOR='13–17';
const isMinorAge=a=>a===MINOR;
const AGES=['13–17','18–25','26–39','40–49','50–59','60–64','65+'];
const DAYN=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

// ---------- science-based targets ----------
const older=p=>p.age==='60–64'||p.age==='65+';
const SCI={
  sleep:p=>isMinorAge(p.age)?{v:8,range:'8–10',why:'الأكاديمية الأمريكية لطب النوم: 8 إلى 10 ساعات يوميًا لمن هم بين 13 و18 عامًا.'}:({v:7,range:p.age==='65+'?'7–8':'7–9',why:'توصية المؤسسة الوطنية للنوم: '+(p.age==='65+'?'7–8 ساعات لمن تجاوز 65.':'7–9 ساعات للبالغين من 18 إلى 64.')+' الهدف هنا الحد الأدنى من التوصية.'}),
  steps:p=>isMinorAge(p.age)?{v:10000,why:'منظمة الصحة العالمية: 60 دقيقة نشاط بدني متوسط إلى قوي يوميًا لمن هم دون 18، وتعادل تقريبًا 10,000 إلى 11,700 خطوة للمراهقين (مراجعة Tudor-Locke وآخرين 2011).'}:older(p)?{v:6000,why:'تحليل جمع 15 دراسة (Lancet Public Health 2022): لمن عمره 60 فأكثر تستقر الفائدة الصحية بين 6,000 و8,000 خطوة يوميًا. نبدأ بـ6,000.'}:{v:7000,why:'تحليل جمع 15 دراسة (Lancet Public Health 2022): لمن دون 60 تستقر الفائدة بين 8,000 و10,000 خطوة. نبدأ الشهر الأول بـ7,000 ونرفعها الشهر القادم.'},
  water:p=>p.sex==='f'?{v:7,why:'الاحتياج الكلي للمرأة نحو 2 لتر يوميًا (الهيئة الأوروبية لسلامة الأغذية)، 80% منه من الشرب، أي قرابة 7 أكواب. أضف كوبين في الحر أو مع الرياضة.'}:{v:8,why:'الاحتياج الكلي للرجل نحو 2.5 لتر يوميًا (الهيئة الأوروبية لسلامة الأغذية)، 80% منه من الشرب، أي 8 أكواب. أضف كوبين في الحر أو مع الرياضة.'},
  sugar:p=>isMinorAge(p.age)?{v:25,why:'جمعية القلب الأمريكية: أقل من 25 غرامًا من السكر المضاف يوميًا للأطفال والمراهقين، أي 6 ملاعق صغيرة. يمكنك جعل هدفك صفرًا.'}:p.sex==='f'?{v:25,why:'الحد الأعلى للسكر المضاف للمرأة 25 غرامًا يوميًا، أي 6 ملاعق صغيرة (جمعية القلب الأمريكية). اليوم المحقق هو يوم بقيت فيه تحت الحد.'}:{v:36,why:'الحد الأعلى للسكر المضاف للرجل 36 غرامًا يوميًا، أي 9 ملاعق صغيرة (جمعية القلب الأمريكية). اليوم المحقق هو يوم بقيت فيه تحت الحد.'},
  strength:p=>isMinorAge(p.age)?{v:3,why:'منظمة الصحة العالمية: أنشطة تقوي العضلات والعظام 3 أيام أسبوعيًا على الأقل لمن هم دون 18.'}:p.age==='65+'?{v:3,why:'منظمة الصحة العالمية: تمارين قوة يومين أسبوعيًا على الأقل، ولمن تجاوز 65 تمارين توازن 3 أيام. الهدف 3 جلسات تجمع القوة والتوازن.'}:{v:2,why:'منظمة الصحة العالمية: تمارين تقوية العضلات يومين أسبوعيًا على الأقل لكل البالغين. 15–20 دقيقة تكفي في البداية.'},
  screen:p=>isMinorAge(p.age)?{v:120,why:'توصية شائعة لدى أطباء الأطفال: ألا يتجاوز وقت الشاشة الترفيهي ساعتين يوميًا، خارج وقت الدراسة.'}:({v:120,why:'لا يوجد حد علمي محدد لوقت الشاشة الترفيهي للبالغين. ساعتان حد شخصي معقول، عدّله حسب واقعك.'})
};
function checkupTips(p){
  if(isMinorAge(p.age))return['فحص الأسنان كل 6 أشهر','فحص النظر','متابعة الطول والوزن','التطعيمات حسب جدول وزارة الصحة'];
  const t=['قياس ضغط الدم','السكر التراكمي','الدهون والكوليسترول','صورة دم كاملة'];
  if(['40–49','50–59','60–64','65+'].includes(p.age))t.push('فحص النظر');
  if(['50–59','60–64','65+'].includes(p.age)||p.age==='40–49')t.push('سؤال الطبيب عن فحص القولون (يبدأ عادة من 45)');
  if(p.sex==='f'&&p.age!=='18–25'&&p.age!=='26–39')t.push('سؤال الطبيب عن فحص الثدي الدوري');
  if(p.sex==='m'&&(p.age==='50–59'||older(p)))t.push('مناقشة فحص البروستاتا مع الطبيب');
  if(older(p))t.push('كثافة العظام حسب تقدير الطبيب');
  return t;
}

// ---------- habits ----------
// k: num (daily number), bool (daily yes/no), wk (weekly occurrences with a detail), mo (monthly count with a detail)
// days: all | work | off   per: times per week (wk) or per month (mo), or days per week for num/bool
const HABITS=[
 {id:'f1',tr:0,slot:'day',k:'multi',days:'all',t:'الصلوات الخمس في أوقاتها',parts:['الفجر','الظهر','العصر','المغرب','العشاء'],p0:20},
 // Ramadan only (day.js): they add to the day and never lower it, so an excuse costs nothing
 {id:'rf',tr:0,slot:'day',k:'bool',days:'all',t:'صيام اليوم',o:1,rm:1,subFn:()=>L('إن كان لك عذر، فلا ينقص يومك','If you have an excuse, your day is not lowered'),p0:20},
 {id:'rt',tr:0,slot:'pm',k:'bool',days:'all',t:'صلاة التراويح',o:1,rm:1,p0:15},
 {id:'rq',inc:1,tr:0,slot:'day',k:'num',days:'all',t:'ختمة رمضان',unit:'جزء',step:.5,quick:[.5,1,2],tgt:()=>1,dir:'min',o:1,rm:1,p0:15},
 {id:'f2',inc:5,tr:0,slot:'am',k:'num',days:'all',t:'الورد اليومي',unit:'دقيقة',step:5,quick:[5,10,15],tgt:()=>10,dir:'min',p0:10},
 {id:'f3',inc:1,tr:0,slot:'am',k:'num',days:'work',t:'ذكر أثناء التنقل للعمل',unit:'مرة',step:1,quick:[],tgt:()=>2,dir:'min',o:1,p0:10},
 {id:'x3',inc:1,tr:0,slot:'am',k:'num',days:'all',t:'أذكار الصباح والمساء',unit:'ورد',step:1,quick:[],tgt:()=>2,dir:'min',o:1,p0:10},
 {id:'x2',tr:0,slot:'pm',k:'bool',days:'all',t:'قيام الليل',o:1,p0:5},
 {id:'x5',tr:0,slot:'day',k:'wk',days:'all',t:'صيام تطوع',tgtW:()=>1,o:1,p0:100},
 {id:'s1',inc:1,tr:1,slot:'am',k:'num',days:'all',t:'ساعات نوم الليلة الماضية',unit:'ساعة',step:0.5,quick:[6,6.5,7,7.5,8],tgt:p=>SCI.sleep(p).v,dir:'min',sci:'sleep',p0:15},
 {id:'s2',inc:1000,tr:1,slot:'pm',k:'num',days:'all',t:'الخطوات',unit:'خطوة',step:500,quick:[1000,2000,3000],add:true,tgt:p=>SCI.steps(p).v,dir:'min',sci:'steps',hint:'انقل الرقم من تطبيق الصحة في جوالك',p0:15},
 {id:'s3',inc:1,tr:1,slot:'day',k:'num',days:'all',t:'أكواب الماء (250 مل)',unit:'كوب',step:1,quick:[1],add:true,tgt:p=>SCI.water(p).v,dir:'min',sci:'water',p0:5},
 {id:'s4',tr:1,slot:'pm',k:'bool',days:'all',t:'يوم ضمن حد السكر المضاف',sci:'sugar',unit:'غرام',dir:'max',tgt:p=>SCI.sugar(p).v,subFn:()=>{const t=tgt(HB.s4);return t===0?'هدفك: بدون سكر مضاف':'الحد الأعلى '+un(t,'غرام')},p0:15},
 {id:'s5',tr:1,slot:'pm',k:'wk',days:'all',t:'تمارين القوة',tgtW:p=>SCI.strength(p).v,sci:'strength',o:1,p0:30},
 {id:'x6',tr:1,slot:'day',k:'bool',days:'all',t:'قيلولة 20 دقيقة',o:1,p0:5},
 {id:'x7',inc:5,tr:1,slot:'pm',k:'num',days:'all',t:'تمارين إطالة',unit:'دقيقة',step:5,quick:[],tgt:()=>10,dir:'min',o:1,p0:15},
 {id:'r1',inc:15,tr:2,slot:'pm',k:'num',days:'all',t:'وقت مع الأسرة دون هاتف',unit:'دقيقة',step:5,quick:[15,30,45],tgt:()=>30,dir:'min',p0:20},
 {id:'r2',tr:2,slot:'day',k:'wk',days:'all',per:1,t:'نشاط عائلي',p0:30},
 {id:'r3',tr:2,slot:'day',k:'wk',days:'all',per:1,t:'اتصال بالأهل',p0:10},
 {id:'r4',tr:2,slot:'day',k:'mo',days:'all',per:2,t:'تواصل مع صديق',p0:20},
 {id:'w2',inc:30,tr:3,slot:'day',k:'num',days:'work',t:'العمل العميق',unit:'دقيقة',step:15,quick:[30,60,90,120],tgt:()=>120,dir:'min',hint:'احجزه في التقويم مسبقًا',p0:15},
 {id:'w3',tr:3,slot:'day',k:'bool',days:'off',t:'عطلة بلا بريد أو رسائل عمل',since:'2026-10-22',p0:10},
 {id:'x9',tr:3,slot:'day',k:'bool',days:'work',t:'تعلم شيء جديد في العمل',o:1,p0:10},
 {id:'m1',tr:4,slot:'pm',k:'sv',days:'all',t:'الالتزام بميزانية الشهر',get unit(){return curU()},step:100,tgt:p=>budget0(isMinorAge(p.age)),dir:'max',p0:100},
 {id:'m2',tr:4,slot:'pm',k:'bool',days:'all',t:'يوم بلا شراء غير ضروري',since:'2026-10-22',p0:10},
 {id:'g1',inc:10,tr:5,slot:'pm',k:'num',days:'all',t:'القراءة',unit:'صفحة',step:1,quick:[5,10,20],tgt:()=>20,dir:'min',p0:10},
 {id:'g2',tr:5,slot:'day',k:'wk',days:'all',per:1,t:'جلسة مهارة (30 دقيقة)',p0:20},
 {id:'c2',tr:6,slot:'day',k:'wk',days:'all',per:1,t:'عمل خير أو مساعدة',p0:15},
 {id:'x12',tr:6,slot:'day',k:'bool',days:'all',t:'صدقة اليوم',subFn:()=>'ولو قليلة، والكلمة الطيبة صدقة',optTill:'2026-10-21',p0:5},
 {id:'e3',inc:10,tr:7,slot:'pm',k:'num',days:'all',t:'هواية أو استجمام بعيدًا عن الشاشة',unit:'دقيقة',step:5,quick:[10,20,30],tgt:()=>20,dir:'min',since:'2026-10-22',p0:10},
 {id:'e2',inc:15,tr:7,slot:'pm',k:'num',days:'all',t:'وقت الشاشة الترفيهي',unit:'دقيقة',step:15,quick:[30,60,90,120],tgt:p=>SCI.screen(p).v,dir:'max',sci:'screen',hint:'من إعدادات وقت الشاشة في الجوال',p0:10},
 {id:'e1',tr:7,slot:'day',k:'wk',days:'all',per:1,t:'نصف يوم للراحة',p0:15},
 {id:'x13',tr:7,slot:'day',k:'wk',days:'all',per:1,t:'وقت في الطبيعة',o:1,p0:15}
];
const HB={};HABITS.forEach(h=>HB[h.id]=h);
const trOn=ti=>!(P()&&P().trOff&&P().trOff[ti]);
const TRK=()=>TRACKS.map((t,i)=>i).filter(trOn);
const ON=x=>trOn(x.tr)&&!(P()&&P().off&&P().off[x.id])&&!(x.till&&x.till<TODAY)&&!(x.rm&&!ramK(TODAY));
const HL=()=>HABITS.filter(ON);
const PL=()=>PROJECTS.filter(ON);
const isDaily=h=>h.k==='num'||h.k==='bool'||h.k==='multi';
const ICONS=['M12 3c3 2 5 4.5 5 8H7c0-3.5 2-6 5-8zM5 11h14v9H5zM10 20v-4a2 2 0 0 1 4 0v4','M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z','M4 11l8-7 8 7v9H4zM10 20v-5h4v5','M4 8h16v11H4zM9 8V5h6v3M4 13h16','M12 5c4 0 7 1.3 7 3s-3 3-7 3-7-1.3-7-3 3-3 7-3zM5 8v4c0 1.7 3 3 7 3s7-1.3 7-3V8M5 12v4c0 1.7 3 3 7 3s7-1.3 7-3v-4','M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z','M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1-3-5-3-5 0M12 7c1-3 5-3 5 0','M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'];
const tc=ti=>'var(--c'+ti+')';
// lvl: 0 none, 1 day, 2 week, 3 month
function badge(ti,lvl){
  const c=tc(ti);const on=lvl>0;
  let g='<svg class="bd" viewBox="0 0 48 48" aria-hidden="true">';
  if(lvl>=3)g+='<path d="M15 34l-4 12 6-3 4 5 3-11M33 34l4 12-6-3-4 5-3-11" fill="var(--gold)"/>';
  if(lvl>=2)g+='<circle cx="24" cy="22" r="21" fill="none" stroke="'+(lvl>=3?'var(--gold)':c)+'" stroke-width="2.5" stroke-dasharray="'+(lvl>=3?'0':'4 3')+'"/>';
  g+='<circle cx="24" cy="22" r="17" fill="'+(on?c:'var(--bg)')+'" stroke="'+(on?c:'var(--line)')+'" stroke-width="2"/>';
  g+='<g transform="translate(13 11) scale(.9)" fill="none" stroke="'+(on?'#fff':'var(--muted)')+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+ICONS[ti]+'"/></g>';
  return g+'</svg>';
}
const LVN=['','اليوم','الأسبوع','الشهر'];
// optional bonus tasks: extra points only, never part of the day's percentage
const EXTRAS=[];
const XB={};EXTRAS.forEach(x=>XB[x.id]=x);
const xOn=(x,p)=>{p=p||P();return !!p&&!(p.trOff&&p.trOff[x.tr])&&!(p.xoff&&p.xoff[x.id])};
const extrasOn=()=>EXTRAS.filter(x=>xOn(x));
const prayed=(k)=>{const v=V(k,'f1');return Array.isArray(v)?v.filter(Boolean).length:0};

// configurable choices (actualization)
const CFG={
  wird:{t:'محتوى الورد',opts:['قراءة متتابعة: صفحتان يوميًا','حفظ ومراجعة مقطع قصير','قراءة مع شرح أو تفسير','أذكار وأدعية الصباح']},
  strength:{t:'روتين تمارين القوة',opts:['تمارين وزن الجسم 15 دقيقة (ضغط، قرفصاء، بلانك)','أوزان خفيفة في المنزل','النادي الرياضي','تمارين قوة وتوازن خفيفة']},
  family:{t:'من تتصل بهم',opts:['الوالدان','الإخوة','الأقارب','الوالدان والإخوة بالتناوب']},
  money:{t:'وسيلة تسجيل المصروفات',opts:['تطبيق البنك','ملاحظات الجوال','تطبيق مصروفات','جدول بسيط']},
  book:{t:'الكتاب الحالي',opts:['العادات الذرية — جيمس كلير','العمل العميق — كال نيوبورت','الإنسان يبحث عن المعنى — فيكتور فرانكل','التفكير السريع والبطيء — دانيال كانمان'],pages:true},
  skill:{t:'مهارة هذا الربع',opts:['تحليل البيانات (Excel / Power BI)','الكتابة المقنعة للعروض التجارية','التحدث أمام الجمهور','الذكاء الاصطناعي في العمل','لغة جديدة']}
};

// monthly details: what exactly the user plans to do (multi-select), then picks from it when logging
const DET={};
const uniq=a=>a.filter((x,i)=>x&&a.indexOf(x)===i);
function detOpts(h){const d=DET[h.id];if(!d)return[];let o=d.opts||[];if(h.cfg&&CFG[h.cfg])o=CFG[h.cfg].opts.concat(o);if(h.sug&&h.id!=='g2')o=o.concat(h.sug);return uniq(o)}
function selOf(h,p){p=p||P();const s=p&&p.sel&&p.sel[h.id];if(s&&s.length)return s;const c=h.cfg&&p&&p.cfg&&p.cfg[h.cfg];return c&&c.name?[c.name]:[]}
const hasDet=h=>!!DET[h.id];
const dailyDet=h=>hasDet(h)&&DET[h.id].daily!==false;
const nTxt=n=>Array.isArray(n)?n.join('، '):(n||'');
// keep the legacy single choice (cfg) in step with the first selected detail
function syncCfg(p,sel){const out=Object.assign({},p.cfg||{});HABITS.forEach(h=>{if(!h.cfg||!sel[h.id])return;const f=sel[h.id][0];if(!f){return}const old=out[h.cfg]||{};out[h.cfg]=Object.assign({},old,{name:f});if(old.name&&old.name!==f&&h.cfg==='book')delete out[h.cfg].pages});return out}

// money log: in/out transactions per day with grouped types
// the currency and the starting monthly budget (adult, under 18) follow the country of the chosen city; the user sets the real budget
const CURS={qa:['ر.ق','QAR',5000,200],sa:['ر.س','SAR',5000,200],ae:['د.إ','AED',5000,200],kw:['د.ك','KWD',400,15],bh:['د.ب','BHD',500,20],om:['ر.ع','OMR',500,20],eg:['ج.م','EGP',10000,500],jo:['د.أ','JOD',500,25],xx:['','',1000,50]};
const curC=()=>CURS[cityRow(cityNow())[0]]||CURS.xx;
const curU=()=>curC()[LANG==='en'?1:0];
const budget0=minor=>curC()[minor?3:2];
const TX=k=>(S.days[k]&&S.days[k].t)||[];
const txSum=(keys,dir)=>keys.reduce((a,k)=>a+TX(k).filter(t=>t.d===dir).reduce((x,t)=>x+(+t.a||0),0),0);
const money=n=>{const c=curU();return fmtN(n)+(c?' '+c:'')};

// one-off tasks broken into steps, with a suggested week
const PROJECTS=[
 {id:'p1',tr:1,t:'الفحص الطبي الدوري',week:2,steps:['اختيار المركز أو الطبيب','الحجز','الحضور وإجراء التحاليل','مراجعة النتائج مع الطبيب'],tips:true},
 {id:'p2',tr:3,t:'الهدف المهني للسنة',week:2,steps:['تحديد الاتجاه: ترقية أو تخصص أو شهادة','كتابة الهدف بصيغة قابلة للقياس','تحديد 3 خطوات للربع القادم']},
 {id:'p3',tr:3,t:'مهام تحتاج انتباهك',week:1,steps:['كتابة قائمة بما يحتاج انتباهك','إغلاق أو تفويض 3 مهام — الأسبوع 1','إغلاق أو تفويض 3 مهام — الأسبوع 2','إغلاق أو تفويض 3 مهام — الأسبوع 3','إغلاق أو تفويض 3 مهام — الأسبوع 4']},
 {id:'p4',tr:4,t:'الصورة المالية الشاملة',week:1,steps:['حصر الدخل','حصر الالتزامات الثابتة والأقساط','حصر المدخرات','تحديد الفائض الشهري']},
 {id:'p5',tr:4,t:'الادخار التلقائي',week:1,steps:['تحديد النسبة (المقترح 10% من الدخل)','ضبط تحويل ثابت في البنك بعد الراتب']},
 {id:'p6',tr:4,t:'الاشتراكات',week:2,steps:['حصر كل الاشتراكات','إلغاء الاشتراكات غير المستخدمة']},
 {id:'p7',tr:5,t:'إعداد القراءة والمهارة',week:1,steps:['اختيار الكتاب الحالي','اختيار مهارة الربع']},
 {id:'p8',tr:6,t:'الصدقة الشهرية',week:1,steps:['اختيار الجهة والمبلغ','ضبط تحويل شهري ثابت']},
 {id:'p9',tr:7,t:'نشاط ترفيهي مميز',week:2,steps:['اختيار النشاط','الحجز أو التخطيط','التنفيذ (الأسبوع 3 أو 4)']}
];

// ---------- under-18 variant ----------
const MV={
 tracks:{3:'الدراسة والتعلم',4:'المصروف والادخار'},
 goals:{3:'وضوح أولويات الدراسة وتنظيم الوقت.',4:'معرفة أين يذهب المصروف، وادخار جزء منه.'},
 habits:{w2:{t:'مذاكرة مركزة',hint:'بعيدًا عن الجوال',tgt:()=>60},w3:{t:'مراجعة خفيفة لدروس الأسبوع'},x9:{t:'تعلم شيء جديد خارج المنهج'},m1:{t:'الالتزام بميزانية مصروفك'},f3:{t:'ذكر في الطريق إلى المدرسة'},r1:{t:'وقت مع الأسرة دون جوال'},g1:{tgt:()=>10}},
 projects:{p2:{t:'هدف دراسي لهذا الفصل',steps:['تحديد المواد التي تحتاج تحسينًا','كتابة هدف بدرجة محددة','خطة مذاكرة أسبوعية']},p3:{t:'واجبات تحتاج انتباهك',steps:['كتابة قائمة بما يحتاج انتباهك','إنجاز 3 مهام — الأسبوع 1','إنجاز 3 مهام — الأسبوع 2','إنجاز 3 مهام — الأسبوع 3','إنجاز 3 مهام — الأسبوع 4']},p5:{t:'ادخار جزء من المصروف',steps:['تحديد مبلغ ثابت كل أسبوع','اختيار مكان أو حساب للادخار']},p8:{t:'الصدقة الشهرية',steps:['اختيار الجهة والمبلغ ولو بسيطًا','الاتفاق مع الأهل على طريقة الدفع']}},
 cfg:{skill:['البرمجة','الرسم والتصميم','لغة جديدة','الخطابة','رياضة جديدة'],money:['دفتر صغير','ملاحظات الجوال','تطبيق مصروفات']},
 off:['p4','p6']
};
// 1.5.0 lighter teen plan (T, 2 Dec): one core daily item per track; these become optional for under-18s.
// They stay core on a teen's days before the change, so past percentages never move (see teenLite in state.js).
const TEEN_OPT=['f2','s2','s3','s4','e2'];
const BASE={tracks:TRACKS.slice(),goals:GOALS.slice(),h:{},p:{},cfg:{}};
HABITS.forEach(h=>BASE.h[h.id]={t:h.t,sug:h.sug,hint:h.hint,tgt:h.tgt});
PROJECTS.forEach(p=>BASE.p[p.id]={t:p.t,steps:p.steps});
Object.keys(CFG).forEach(k=>BASE.cfg[k]=CFG[k].opts);
let variant='a';
function applyVariant(age){const m=isMinorAge(age);if(variant===(m?'m':'a'))return;variant=m?'m':'a';
  BASE.tracks.forEach((t,i)=>TRACKS[i]=(m&&MV.tracks[i])||t);BASE.goals.forEach((g,i)=>GOALS[i]=(m&&MV.goals[i])||g);
  HABITS.forEach(h=>Object.assign(h,BASE.h[h.id],m?MV.habits[h.id]||{}:{}));
  PROJECTS.forEach(p=>Object.assign(p,BASE.p[p.id],m?MV.projects[p.id]||{}:{}));
  Object.keys(CFG).forEach(k=>CFG[k].opts=(m&&MV.cfg[k])||BASE.cfg[k]);}
const WORK=()=>variant==='m'?'الدراسة':'العمل';

// ---------- dates ----------
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const addDays=(k,n)=>{const d=parse(k);d.setDate(d.getDate()+n);return keyOf(d)};
const diff=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const fmt=(k,o)=>{try{return parse(k).toLocaleDateString(LANG==='en'?'en-GB':'ar-u-nu-latn',o)}catch(e){return k}};
const fmtN=n=>(Math.round(n*10)/10).toLocaleString('en-US');
const UF={'ورد':['ورد','أوراد','وردًا'],'دقيقة':['دقيقة','دقائق','دقيقة'],'ساعة':['ساعة','ساعات','ساعة'],'خطوة':['خطوة','خطوات','خطوة'],'كوب':['كوب','أكواب','كوبًا'],'صفحة':['صفحة','صفحات','صفحة'],'يوم':['يوم','أيام','يومًا'],'مرة':['مرة','مرات','مرة'],'صلاة':['صلاة','صلوات','صلاة'],'أولوية':['أولوية','أولويات','أولوية'],'نقطة':['نقطة','نقاط','نقطة'],'غرام':['غرام','غرامات','غرامًا'],'جلسة':['جلسة','جلسات','جلسة'],'بند':['بند','بنود','بندًا'],'جزء':['جزء','أجزاء','جزءًا']};
function coreW(n){if(LANG==='en')return n+' core items';n=Math.abs(+n);const m=n%100;return n===1?'بند أساسي واحد':n===2?'بندين أساسيين':(m>=3&&m<=10)?n+' بنود أساسية':n+' بندًا أساسيًا'}
function uw(n,u){if(LANG==='en'){const e=EN_U[u];if(!e)return u||'';return Math.abs(+n)===1?e[0]:e[1]}const f=UF[u];if(!f)return u||'';n=Math.abs(+n);if(n%1)return f[1];const m=n%100;if(n===0||(m>=3&&m<=10))return f[1];if(m>=11)return f[2];return f[0]}
const un=(n,u)=>(LANG!=='en'&&Math.abs(+n)===2&&UF[u])?(u.endsWith('ة')?u.slice(0,-1)+'تان':u+'ان'):(LANG!=='en'&&Math.abs(+n)===1&&UF[u])?u+(u.endsWith('ة')?' واحدة':' واحد'):fmtN(n)+' '+uw(n,u);
let TODAY=keyOf(new Date());
// both are pure and called thousands of times per render, so each result is kept (callers never change the array)
const wsM=new Map(),wdM=new Map();
const weekStart=k=>{let s=wsM.get(k);if(!s){s=addDays(k,-parse(k).getDay());wsM.set(k,s)}return s};
const weekDays=k=>{const s=weekStart(k);let a=wdM.get(s);if(!a){a=[0,1,2,3,4,5,6].map(i=>addDays(s,i));wdM.set(s,a)}return a};
