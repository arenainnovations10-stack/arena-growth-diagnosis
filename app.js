const bookingURL='https://calendar.app.google/7RqCZp1X4w5JTaJ4A';
const screens={hero:document.getElementById('hero'),flow:document.getElementById('flow'),loading:document.getElementById('loading'),result:document.getElementById('result')};
const steps=[...document.querySelectorAll('.step')];let current=0;const total=steps.length;
const labels=['BUSINESS SNAPSHOT','BUSINESS MODEL','DEMAND SOURCES','ENQUIRY HANDLING','QUOTE & SALES','GROWTH GOALS'];
const show=s=>{Object.values(screens).forEach(x=>x.classList.remove('active'));screens[s].classList.add('active');scrollTo(0,0)};
document.getElementById('beginBtn').onclick=()=>show('flow');
const stepLabel=document.getElementById('stepLabel'),stepCount=document.getElementById('stepCount'),pctText=document.getElementById('pctText'),phaseText=document.getElementById('phaseText'),timeText=document.getElementById('timeText'),progressBar=document.getElementById('progressBar'),nextBtn=document.getElementById('nextBtn'),backBtn=document.getElementById('backBtn');

function renderStep(){
  steps.forEach((s,i)=>s.classList.toggle('active',i===current));
  stepLabel.textContent=labels[current];
  stepCount.textContent=`Step ${current+1} of ${total}`;
  const pct=Math.round((current/(total-1))*100);
  progressBar.style.width=pct+'%';
  pctText.textContent=`${pct}% Complete`;
  if(pct<30)phaseText.textContent='Building your business baseline…';
  else if(pct<60)phaseText.textContent='Patterns are starting to show…';
  else if(pct<85)phaseText.textContent='Identifying growth leaks…';
  else phaseText.textContent='Finalising your growth report…';
  const remain=1-current/(total-1);
  if(remain>0.66)timeText.textContent='~2 minutes remaining';
  else if(remain>0.33)timeText.textContent='~1 minute remaining';
  else if(remain>0)timeText.textContent='Under a minute remaining';
  else timeText.textContent='Almost done';
  backBtn.style.visibility=current?'visible':'hidden';
  nextBtn.textContent=current===steps.length-1?'Generate score':'Continue';
}

function validate(){const active=steps[current];let ok=true;active.querySelectorAll('[required]').forEach(el=>{if(!el.value.trim()){el.classList.add('invalid');ok=false}else el.classList.remove('invalid')}); if(active.querySelector('.chips')){const on=active.querySelectorAll('.chips .on'); if(!on.length){active.querySelector('.chips').classList.add('shake'); ok=false}else active.querySelector('.chips').classList.remove('shake')} return ok;}
document.querySelectorAll('.chips button').forEach(b=>b.onclick=e=>{e.preventDefault();b.classList.toggle('on')});
backBtn.onclick=()=>{if(current>0){current--;renderStep();scrollTo(0,0)}};
nextBtn.onclick=async()=>{if(!validate())return;if(current<steps.length-1){current++;renderStep();scrollTo(0,0)}else await finish();};
renderStep();

function fd(){const form=document.getElementById('diagnosisForm');const selected=[...document.querySelectorAll('.chips .on')].map(x=>x.textContent).join(', ');document.getElementById('leadSourcesInput').value=selected;const d=Object.fromEntries(new FormData(form).entries());d.leadSources=selected;return d}
function score(d){let s=70; if(['When there is time','Inconsistent'].includes(d.replySpeed))s-=14; if(['Often','Sometimes'].includes(d.missedCalls))s-=10; if(['Usually nothing','One follow-up sometimes'].includes(d.quoteFollowup))s-=12; if(!d.leadSources.includes('Google')&&!d.leadSources.includes('Paid ads'))s-=8; if(['0–5','6–15'].includes(d.jobs))s-=4; return Math.max(35,Math.min(86,s));}

// Tradie-friendly labels
function buildMetrics(base){return [
  ['Visibility in local area',base-6],
  ['Enquiry handling',base-2],
  ['Pricing confidence',base-9],
  ['Consistent workflow',base+5],
  ['Missed opportunities',base+1],
  ['Customer experience',base-5],
  ['Follow-up & missed jobs',base+7]
].map(([n,v])=>[n,Math.max(30,Math.min(88,v))]);}

function buildInsights(d,metrics){
  const slowReply=['When there is time','Inconsistent','Next day'].includes(d.replySpeed);
  const missing=['Often','Sometimes','Not sure'].includes(d.missedCalls);
  const weakFollow=['Usually nothing','One follow-up sometimes','Not sure'].includes(d.quoteFollowup);
  const thinDemand=!d.leadSources.includes('Google')&&!d.leadSources.includes('Paid ads');
  const sorted=[...metrics].sort((a,b)=>a[1]-b[1]);
  const weakest=sorted[0][0].toLowerCase();

  let bottleneck,firstMove,opportunity,system;
  if(slowReply||missing){
    bottleneck='Enquiries aren’t being answered fast enough. When replies are slow or calls get missed, ready-to-buy customers quietly go to whoever responds first.';
    firstMove='Set up instant enquiry response so every call, form and message gets an immediate reply — even when you’re on the tools.';
    opportunity='Capturing the enquiries you’re already getting could lift booked jobs without spending a cent more on marketing.';
    system='Arena Lead Response System';
  }else if(weakFollow){
    bottleneck='Quotes are going out but follow-up is inconsistent. Most jobs are won on the 2nd–4th touch, and right now those touches aren’t happening.';
    firstMove='Turn on automated quote follow-up so every quote gets chased on a set schedule until you get a yes or no.';
    opportunity='Recovering even a handful of “gone cold” quotes each month is often the fastest revenue win available to you.';
    system='Arena Quote Follow-Up System';
  }else if(thinDemand){
    bottleneck='Almost all work relies on referrals and word of mouth. That’s great for trust, but it makes month-to-month income unpredictable.';
    firstMove='Build a steady local visibility engine so new enquiries come in without waiting on a referral.';
    opportunity='A consistent demand source on top of your referrals could smooth out the quiet months and let you choose better jobs.';
    system='Arena Local Visibility System';
  }else{
    bottleneck=`Your weakest area right now is ${weakest}. It’s not broken — but it’s the spot quietly capping how fast the business can grow.`;
    firstMove='Tighten the client journey end-to-end before adding more demand, so nothing leaks once leads come in.';
    opportunity='With the foundations solid, increasing demand becomes safe — more leads will actually convert instead of slipping through.';
    system='Arena Growth OS';
  }

  document.getElementById('insights').innerHTML=`
    <div class="insight-card warn"><h4>Biggest Bottleneck Right Now</h4><p>${bottleneck}</p></div>
    <div class="insight-card"><h4>Recommended First Move</h4><p>${firstMove}</p></div>
    <div class="insight-card"><h4>Potential Opportunity</h4><p>${opportunity}</p></div>
    <div class="insight-card highlight"><h4>Best ArenaOS System To Install First</h4><p><strong>${system}</strong></p></div>`;
}

function renderResults(d,sc){
  document.getElementById('scoreNum').textContent=sc;
  const m=buildMetrics(sc);
  document.getElementById('metrics').innerHTML=m.map(([n,v])=>`<div class="metric"><span>${n}</span><div class="bar"><i style="width:${v}%"></i></div><b>${v}<small>/100</small></b></div>`).join('');
  buildInsights(d,m);
  document.getElementById('bookingLink').href=bookingURL;
  document.getElementById('ctaLink').href=bookingURL;
}

// Loading screen rotating text
const loadPhrases=['Reviewing lead flow','Checking response speed','Finding conversion leaks','Building your first move'];
let loadTimer=null;
function startLoadingRotation(){
  const el=document.getElementById('loadRotate');let i=0;el.textContent=loadPhrases[0];
  clearInterval(loadTimer);
  loadTimer=setInterval(()=>{i=(i+1)%loadPhrases.length;el.style.opacity='0';setTimeout(()=>{el.textContent=loadPhrases[i];el.style.opacity='1'},180)},650);
}
function stopLoadingRotation(){clearInterval(loadTimer);loadTimer=null;}

async function submitNetlify(d,sc){
  const summary=`Score ${sc}/100. Lead sources: ${d.leadSources}. Bottleneck: ${d.bottleneck}. Recommended first move: tighten client journey before adding more demand. Booking link shown: ${bookingURL}`;

  const payload={
    access_key:"260e6b34-d40f-48cf-b7b4-da35f0483657",
    subject:"Arena Innovations — New Business Diagnosis Lead",
    from_name:"Arena Business Diagnosis",
    score:sc,
    summary:summary,
    booking_link:bookingURL,
    ...d
  };

  const response=await fetch("https://api.web3forms.com/submit",{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "Accept":"application/json"
    },
    body:JSON.stringify(payload)
  });

  const result=await response.json();

  if(!result.success){
    throw new Error(result.message||"Web3Forms submission failed");
  }

  return result;
}

async function finish(){
  const d=fd();
  const sc=score(d);
  renderResults(d,sc);
  show('loading');
  startLoadingRotation();
  try{
    await submitNetlify(d,sc);
  }catch(e){
    console.warn(e);
  }
  setTimeout(()=>{stopLoadingRotation();show('result')},2600);
}
