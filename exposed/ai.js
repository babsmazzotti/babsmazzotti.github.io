import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
env.allowLocalModels = false;

let classifier = null;

const LABELS = [
  'a screenshot of a messaging chat conversation',
  'a screenshot of an online shopping product page',
  'a meme or funny reaction image',
  'a screenshot about food, a recipe, or a restaurant',
  'a screenshot of a map, travel destination, or directions',
  'a screenshot of a social media post',
  'a screenshot about work, school, notes, or a document',
  'a screenshot about a movie, TV show, music, or game',
  'another kind of phone screenshot'
];

const NAMES = {
  [LABELS[0]]:'CHAT',
  [LABELS[1]]:'SHOPPING',
  [LABELS[2]]:'MEMES',
  [LABELS[3]]:'FOOD',
  [LABELS[4]]:'TRAVEL',
  [LABELS[5]]:'SOCIAL',
  [LABELS[6]]:'WORK / STUDY',
  [LABELS[7]]:'ENTERTAINMENT',
  [LABELS[8]]:'MISCELLANEOUS'
};

const COPY = {
  'CHAT':'A suspicious amount of your visual archive is other people saying things.',
  'SHOPPING':'You save products with the confidence of someone building a private department store.',
  'MEMES':'You are doing important cultural preservation work. Future historians may disagree.',
  'FOOD':'Your screenshots suggest ambitious plans involving meals, recipes, and places to eat.',
  'TRAVEL':'You keep collecting places as if the map itself were a to-do list.',
  'SOCIAL':'You apparently believe the internet may disappear unless you personally archive it.',
  'WORK / STUDY':'Your screenshots have accidentally become a parallel filing system.',
  'ENTERTAINMENT':'A meaningful percentage of your evidence concerns things you intended to watch, play, or listen to.',
  'MISCELLANEOUS':'Your screenshot archive refuses conventional taxonomy.'
};

function sampleFiles(arr,max=12){
  if(arr.length<=max) return arr;
  const out=[];
  for(let i=0;i<max;i++) out.push(arr[Math.floor(i*(arr.length-1)/(max-1))]);
  return out;
}

function personaFor(obs,share){
  if(obs==='SHOPPING') return ['THE SAVER','You collect possibilities faster than you make decisions.'];
  if(obs==='CHAT') return ['RECEIPTS KEEPER','You do not forget conversations. You preserve exhibits.'];
  if(obs==='MEMES') return ['CULTURAL ARCHIVIST','Your archive is prepared for several extremely specific emotional emergencies.'];
  if(obs==='WORK / STUDY') return ['DIGITAL ARCHAEOLOGIST','You save information because finding it later is a problem for future you.'];
  if(share>=55) return ['SINGLE-ISSUE ARCHIVIST','Your screenshots have developed a very clear editorial policy.'];
  return ['CURATOR OF CHAOS','Your camera roll is less an archive and more an archaeological site.'];
}

window.realAnalyse = async function(){
  if(!window.files || !window.files.length) return;
  const status=document.getElementById('aiStatus');
  const bar=document.getElementById('bar');
  window.go('loading');
  try{
    document.getElementById('loadText').textContent='Loading the private AI model…';
    document.getElementById('hint').textContent='First run can take a while. Images stay in this browser.';
    bar.style.width='8%';

    if(!classifier){
      classifier = await pipeline(
        'zero-shot-image-classification',
        'Xenova/clip-vit-base-patch32',
        {
          dtype:'q8',
          progress_callback:(p)=>{
            if(p && typeof p.progress==='number'){
              bar.style.width=Math.min(45,8+Math.round(p.progress*0.35))+'%';
            }
          }
        }
      );
    }

    const selected=sampleFiles(window.files,12);
    const counts={};
    for(const n of Object.values(NAMES)) counts[n]=0;

    for(let i=0;i<selected.length;i++){
      document.getElementById('loadText').textContent='Reading screenshot '+(i+1)+' of '+selected.length+'…';
      bar.style.width=(45+Math.round((i/selected.length)*48))+'%';
      const url=URL.createObjectURL(selected[i]);
      try{
        const out=await classifier(url,LABELS);
        const top=out && out[0] ? NAMES[out[0].label] : 'MISCELLANEOUS';
        counts[top]=(counts[top]||0)+1;
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    const ranked=Object.entries(counts).sort((a,b)=>b[1]-a[1]);
    const obs=ranked[0][0];
    const share=Math.round((ranked[0][1]/selected.length)*100);
    const pp=personaFor(obs,share);

    window.data={
      real:true,
      count:window.files.length,
      persona:pp[0],
      pc:pp[1],
      obs:obs,
      oc:COPY[obs],
      hour:String(selected.length),
      week:share+'%',
      buy:counts['SHOPPING']||0,
      verdict:share>=55?'A VERY SPECIFIC ARCHIVE':'MULTICATEGORY EVIDENCE'
    };

    bar.style.width='100%';
    document.getElementById('loadText').textContent='Preparing the case file…';
    document.getElementById('hint').textContent='Real local classification complete.';
    setTimeout(window.showData,350);
  }catch(err){
    console.error(err);
    window.go('upload');
    status.textContent='AI analysis could not start on this browser. You can still use demo mode. Error: '+(err && err.message ? err.message : String(err));
  }
};