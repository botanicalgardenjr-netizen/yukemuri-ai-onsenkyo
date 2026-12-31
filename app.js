const $ = id => document.getElementById(id);
const KEY='yukemuri-save-v1';
const initial=()=>({day:1,money:48000,satisfaction:82,happiness:80,snacks:24,supplies:24,open:true,paused:false,staff:[{name:'こはる',role:'おもてなし係',face:'🐰',energy:82,action:'お客さまをお出迎え',personality:'気配り上手な、しっかり者'},{name:'まめた',role:'お料理係',face:'🐻',energy:78,action:'お茶菓子を準備中',personality:'食いしん坊で、ちょっぴりマイペース'},{name:'ゆず',role:'おふろ係',face:'🐱',energy:76,action:'温泉をぴかぴかに',personality:'新しいことが大好きなアイデア屋'}],requests:[],log:[{day:1,text:'ゆけむりの宿、今日もゆるりと開店です。'}],nextId:1,lastHug:0});
let state;try{state=JSON.parse(localStorage.getItem(KEY))||initial();if(!state.staff||!state.requests)throw Error()}catch{state=initial()}
const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
const date=d=>{let x=d-1;return `${Math.floor(x/360)+1}年 ${Math.floor(x%360/30)+1}月 ${x%30+1}日`};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){/* 保存できなくても遊べます */}};
const scheduledHoliday=day=>(day-1)%7>=4;
function currentService(){if(!state.open)return {open:false,reason:'臨時休業',guests:0};if(scheduledHoliday(state.day))return {open:false,reason:'週3日の定休日',guests:0};return state.service?.day===state.day?state.service:{open:true,reason:'営業中',guests:Math.min(3,state.staff.length)};}
const addLog=text=>{state.log.unshift({day:state.day,text});state.log=state.log.slice(0,8)};
let toastTimer;function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500)}
function addRequest(type,who){if(state.requests.some(r=>r.type===type&&r.who===who))return;const data=type==='leave'?{title:`${state.staff[who].name}から休暇のお願い`,text:'「ちょっとお休みして、元気をチャージしたいな」',yes:'休暇をあげる',no:'また今度'}:type==='idea'?{title:`${state.staff[who].name}からの改善案`,text:'「効率的な配膳ワゴンはどう？ 費用は¥3,000。でも忙しくなりすぎないかな」',yes:'試してみる',no:'見送る'}:{title:'年末年始の営業について',text:'「みんなで交代しながら営業する？ 思い切ってお休みするのもいいね」',yes:'交代で営業',no:'みんなで休業'};state.requests.push({id:state.nextId++,type,who,...data});addLog(`${data.title}が届きました。`)}
function render(){let avg=Math.round(state.staff.reduce((a,s)=>a+s.energy,0)/3);$('date').textContent=date(state.day);$('satisfaction').innerHTML=`${Math.round(state.satisfaction)}<span> 点</span>`;$('energy').innerHTML=`${avg}<span> 点</span>`;$('money').textContent='¥ '+Math.round(state.money).toLocaleString();$('snacks').textContent=state.snacks;$('supplies').textContent=state.supplies;$('happiness').textContent=Math.round(state.happiness);$('satbar').style.width=state.satisfaction+'%';$('energybar').style.width=avg+'%';$('happybar').style.width=state.happiness+'%';$('pause').textContent=state.paused?'▶ 再開':'Ⅱ 一時停止';let service=currentService();$('operation').textContent=state.open?'臨時休業にする →':'臨時休業を解除する →';$('operation-text').textContent=service.open?(service.guests<3?'人数をしぼって営業中':'今日もゆったり営業しています'):service.reason+'・みんなでひと休み';$('guest-count').textContent='お客さま '+service.guests+'人';document.querySelector('.live').innerHTML=`<span></span> ${service.open?'のんびり営業中':service.reason}`;$('staff').innerHTML=state.staff.map((s,i)=>`<div class="staff-person"><div class="avatar ${'abc'[i]}">${s.face}</div><div class="staff-info"><div class="staff-name">${s.name}</div><div class="staff-role">${s.role} ・ ${s.personality}</div><div class="staff-status ${s.energy<35?'tired':''}">● ${s.action} <span>（元気 ${Math.round(s.energy)}）</span></div></div></div>`).join('');$('request-count').textContent=state.requests.length;$('requests').innerHTML=state.requests.length?state.requests.map(r=>`<div class="request"><div class="request-title">${r.title}</div><p>${r.text}</p><div class="request-buttons"><button data-id="${r.id}" data-answer="yes">${r.yes}</button><button data-id="${r.id}" data-answer="no">${r.no}</button></div></div>`).join(''):'<div class="empty">今はみんな、穏やかに過ごしています ☘</div>';$('log').innerHTML=state.log.map(l=>`<div class="log-entry"><time>${date(l.day)}</time>${l.text}</div>`).join('');save()}
function tick(){
  if(state.paused)return;
  state.day++;
  const holiday=scheduledHoliday(state.day);
  const closed=!state.open||holiday;
  let working=0;
  state.staff.forEach((s,i)=>{
    if(s.leaveUntil>=state.day){s.energy=clamp(s.energy+14);s.action='お休みを満喫中';return}
    if(closed){s.energy=clamp(s.energy+12);s.action=holiday&&state.open?'定休日をのんびり満喫':'今日はのんびり休業日';if(s.energy>=95)s.resting=false;return}
    // 休憩を始めたら、十分回復するまで続ける。
    if(s.energy<80)s.resting=true;
    if(s.resting&&s.energy<95){s.energy=clamp(s.energy+12);s.action='休憩室でゆっくり充電中';return}
    s.resting=false;working++;
    s.energy=clamp(s.energy-(i===0?5:i===1?6:4));
    const actions=[['お客さまをお出迎え','お部屋にお茶をお届け','お客さまとおしゃべり'],['お茶菓子を準備中','食堂で腕をふるう','味見をちょっぴり'],['温泉をぴかぴかに','湯加減を見回り中','アヒルを数えています']];
    s.action=actions[i][Math.floor(Math.random()*3)];
    if(s.energy<70&&Math.random()<.35)addRequest('leave',i);
  });
  if(!closed&&working>0){
    // 人数に合わせて予約を制限し、残った仲間の負担を増やさない。
    const guests=Math.min(working,Math.max(1,Math.ceil(state.satisfaction/35)));
    for(const [kind,cost,label] of [['snacks',2400,'お茶菓子'],['supplies',2000,'備品']]){
      if(state[kind]<4&&state.money>=cost){state.money-=cost;state[kind]+=12;addLog(`${label}が少なくなったので、自動で補充しました。`)}
    }
    const snacks=Math.min(state.snacks,guests),supplies=Math.min(state.supplies,guests);
    state.snacks-=snacks;state.supplies-=supplies;
    state.money+=guests*1400-(800+guests*400);
    state.satisfaction=clamp(state.satisfaction+(snacks===guests&&supplies===guests?1:-3));
    state.service={day:state.day,open:true,reason:'営業中',guests};
    if(state.day%5===0)addLog(guests<3?'予約をしぼって、みんなのペースでお迎えしました。':'お客さまが「また来るね」と手を振ってくれました。');
  }else{
    const reason=!state.open?'臨時休業':holiday?'週3日の定休日':'みんなの休養日';
    state.service={day:state.day,open:false,reason,guests:0};
    state.money-=400;
    if(state.day%5===0)addLog(reason+'。旅館にも、静かな時間が流れます。');
  }
  if(state.money<0)state.happiness=clamp(state.happiness-1);
  if(state.day%9===0)addRequest('idea',Math.floor(Math.random()*3));
  if(state.day%360===350)addRequest('newyear',0);
  if(state.day%13===0){const events=['温泉にアヒルが一羽増えていました。だれが連れてきたのでしょう？','まめたが巨大なおまんじゅうを夢で見たそうです。','のれんが風に揺れて、おじぎをしているみたい。','LOVOTがお客さまのスリッパを見守っています。'];addLog(events[Math.floor(Math.random()*events.length)])}
  render();
}
$('requests').addEventListener('click',e=>{let b=e.target.closest('button[data-id]');if(!b)return;let r=state.requests.find(x=>x.id===Number(b.dataset.id));if(!r)return;let yes=b.dataset.answer==='yes';if(r.type==='leave'){if(yes){state.staff[r.who].leaveUntil=state.day+3;state.staff[r.who].action='お休みを満喫中';state.happiness=clamp(state.happiness+2);addLog(`${state.staff[r.who].name}は3日間のお休みへ。いってらっしゃい！`)}else{state.staff[r.who].energy=clamp(state.staff[r.who].energy-4);addLog(`${state.staff[r.who].name}の休暇はまた今度に。`)}}else if(r.type==='idea'){if(yes){if(state.money<3000){toast('資金が足りません');return}state.money-=3000;state.satisfaction=clamp(state.satisfaction+4);state.staff.forEach(s=>s.energy=clamp(s.energy-8));addLog('配膳ワゴンを導入。便利になったけれど、少し忙しくなりました。')}else{state.happiness=clamp(state.happiness+2);addLog('改善案は見送り、今のゆったりしたペースを守りました。')}}else{if(yes){state.open=true;state.staff.forEach((s,i)=>{if(i===0)s.leaveUntil=state.day+3;else s.energy=clamp(s.energy-5)});addLog('年末年始は交代で営業。こはるは先にお休みです。')}else{state.open=false;state.staff.forEach(s=>s.energy=clamp(s.energy+12));state.happiness=clamp(state.happiness+6);addLog('年末年始はみんなで休業。あたたかいお正月を。')}}state.requests=state.requests.filter(x=>x.id!==r.id);render()});
$('pause').onclick=()=>{state.paused=!state.paused;render()};$('operation').onclick=()=>{state.open=!state.open;if(state.open)state.service=null;addLog(state.open?'臨時休業を解除しました。定休日はみんなで休みます。':'臨時休業にしました。お休みも大切な経営判断です。');render()};function buy(kind,cost){if(state.money<cost){toast('資金が足りません');return}state.money-=cost;state[kind]+=12;addLog(kind==='snacks'?'お茶菓子を12個仕入れました。':'備品を12個補充しました。');render()}$('buy-snacks').onclick=()=>buy('snacks',2400);$('buy-supplies').onclick=()=>buy('supplies',2000);$('hug').onclick=()=>{state.happiness=clamp(state.happiness+5);addLog('LOVOTをぎゅっ。施設長の心がほぐれました。');toast('LOVOT「きゅ〜♡」 しあわせ +5');render()};$('help').onclick=()=>$('help-dialog').showModal();$('close-help').onclick=$('start').onclick=()=>$('help-dialog').close();$('reset').onclick=()=>{if(confirm('最初からやり直しますか？ 今の旅館の記録は消えます。')){state=initial();$('help-dialog').close();render();toast('新しい一日がはじまりました') }};render();setInterval(tick,8000);
