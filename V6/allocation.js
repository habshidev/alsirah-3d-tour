import units from "./units.json";

export const UNITS = units;

export const ZONES = [
  { id: "J-Z1", souq: "jiwar", code: "Zone 1", range: "R01–R21",
    title: "مزيج التسوق والضيافة", desc: "تجزئة متخصصة وخدمات وتجارب عائلية تتخللها المطاعم والمقاهي." },
  { id: "J-Z2", souq: "jiwar", code: "Zone 2", range: "R22–R36",
    title: "مزيج التسوق والضيافة", desc: "تجزئة متخصصة وخدمات وتجارب عائلية تتخللها المطاعم والمقاهي." },
  { id: "S-Z1", souq: "sohbah", code: "Zone 1", range: "R01–R14",
    title: "مزيج التسوق والضيافة", desc: "تجزئة متخصصة وخدمات وتجارب عائلية تتخللها المطاعم والمقاهي." },
  { id: "S-Z2", souq: "sohbah", code: "Zone 2", range: "R15–R30",
    title: "مزيج التسوق والضيافة", desc: "تجزئة متخصصة وخدمات وتجارب عائلية تتخللها المطاعم والمقاهي." },
];

// NOTE: Qsas's own retail is outside Sawabe's leasing scope and is
// deliberately excluded here. This mix complements it, not competes.
export const CATEGORIES = [
  { id: "dates",            name: "تمور مدينية", color: "#C98A2D", food: false },
  { id: "perfume",          name: "عطور وعود",            color: "#7C5CBF", food: false },
  { id: "crafts",           name: "حرف وورش",         color: "#1F7A6D", food: false },
  { id: "books",            name: "مكتبات وخط",           color: "#4E6E8E", food: false },
  { id: "heritageFashion",  name: "أزياء تراثية", color: "#A84E6E", food: false },
  { id: "arabicCoffee",     name: "قهوة عربية", color: "#96613A", food: true },
  { id: "experience",       name: "تجربة حرفية",        color: "#14665A", food: false },
  { id: "fashion",          name: "أزياء عصرية",  color: "#C04B7A", food: false },
  { id: "beauty",           name: "جمال وعناية",         color: "#D9779B", food: false },
  { id: "specialtyCoffee",  name: "كافيه ومخبز",          color: "#7A4A2B", food: true },
  { id: "casualDining",     name: "طعام خفيف",          color: "#D95D39", food: true },
  { id: "services",         name: "خدمات زوار",                 color: "#7A7A72", food: false },
  { id: "wellness",         name: "عافية بوتيك",                color: "#4E9B7A", food: false },
  { id: "family",           name: "عائلة وأطفال", color: "#3E92CC", food: false },
  { id: "anchorRestaurant", name: "مطعم أنكر",         color: "#A63D2F", food: true },
  { id: "premiumCafe",      name: "كافيه راقٍ",              color: "#6E4525", food: true },
  { id: "bakery",           name: "مخبز وحلويات",              color: "#C47A3A", food: true },
  { id: "teaLounge",        name: "لاونج شاي",      color: "#8A6D3B", food: true },
  { id: "heritageRest",     name: "مطعم مديني",            color: "#7D3C2E", food: true },
  { id: "gardenRest",       name: "مطعم حديقة",      color: "#3F7A4E", food: true },
  { id: "gardenCafe",       name: "كافيه بستان",             color: "#5E7A35", food: true },
  { id: "desserts",         name: "حلويات وعصائر",              color: "#D98E32", food: true },
  { id: "familyDining",     name: "مطعم عائلي",               color: "#B85C38", food: true },
  { id: "vacant",           name: "شاغر / لم يُحسم",            color: "#d9d4c8", food: false },
];
export const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const STATUSES = ["مقترح", "قيد التفاوض", "مؤكد", "شاغر مستهدف"];


const STARTER_BY_UNIT={}
for(let type of ['J','S']){
let list=units.filter(u=>u.id[0]===type),seed=type==='J'?57:98
let rand=()=>((seed=seed*16807%2147483647)/2147483647)
let bag=CATEGORIES.filter(c=>c.id!=='vacant').map(c=>c.id)
let extra=['dates','premiumCafe','perfume','casualDining','crafts','specialtyCoffee','fashion','bakery','services','gardenCafe','books','desserts','beauty']
while(bag.length<list.length)bag.push(extra.shift())
let best=Infinity,chosen
for(let i=0;i<400;i++){
for(let k=bag.length-1;k>0;k--){let j=Math.floor(rand()*(k+1));[bag[k],bag[j]]=[bag[j],bag[k]]}
let cost=0
list.forEach((u,j)=>{
let id=bag[j],food=catById[id].food
if(bag[j-1]===id)cost+=100
if(bag[j-2]===id)cost+=10
if(j>1&&food===catById[bag[j-1]].food&&food===catById[bag[j-2]].food)cost+=2
if(/Restaurant|Rest|Dining|experience|family/.test(id)&&u.total<120)cost+=6
if(food&&u.terrace)cost-=2
if(id==='services'&&u.total>180)cost+=3
})
if(cost<best){best=cost;chosen=bag.slice()}
}
list.forEach((u,j)=>STARTER_BY_UNIT[u.id]=chosen[j])
}
function rationaleNote(u,id){
return catById[id].name+' · '+u.total+' م². '+(catById[id].food?(u.terrace?'التراس يتيح جلسات للضيافة.':'محطة للضيافة ضمن مسار التسوق، مع ضرورة التحقق من تجهيزات التشغيل.'):(u.first?'الدور الأول يتيح فصل الأنشطة عن الاستقبال.':'وصول مباشر من الممشى لتنويع تجربة الزائر.'))
}
export function starterAssignments() {
  const out = {};
  for (const u of UNITS) {
    const category = STARTER_BY_UNIT[u.id] || "vacant";
    out[u.id] = { category, brand: "", status: "مقترح", note: rationaleNote(u, category) };
  }
  return out;
}

export function defaultZoneIdentities() {
  return Object.fromEntries(ZONES.map((z) => [z.id, { title: z.title, desc: z.desc }]));
}

export function newScenario(name) {
  return {
    id: "sc-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name: name || "تصور جديد",
    owner: "",
    notes: "",
    assignments: starterAssignments(),
    zoneIdentities: defaultZoneIdentities(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export const MIX_PRINCIPLES = [
"توجد كل فئة في السوقين ضمن التوزيع المبدئي مع تقليل تكرار الفئات المتجاورة في تسلسل الترقيم.",
"ترجيح المساحات الأكبر للمطاعم الرئيسية والأنشطة العائلية، والتراسات للضيافة عند الإمكان.",
"التوزيع مقترح للمناقشة. يلزم التحقق من ملاءمة الأنشطة والتجهيزات لكل وحدة قبل اعتمادها."
];
export const PROJECT_FACTS = [
  { label: "الموقع", value: "قباء، المدينة المنورة — بجوار مسجد قباء" },
  { label: "المطور", value: "شركة قصص، إحدى شركات صندوق الاستثمارات العامة" },
  { label: "وسيط التأجير المعتمد", value: "سوابع العقارية" },
  { label: "سوق الجوار", value: "36 وحدة — 4,469.30 م² شاملة الأسقف" },
  { label: "سوق الصحبة", value: "30 وحدة — 7,301.45 م² شاملة التراسات" },
  { label: "إجمالي المساحات", value: "11,770.75 م² (مغلقة أرضي+أول: 9,013.65 م²)" },
];