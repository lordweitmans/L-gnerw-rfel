const D=['','\u2680','\u2681','\u2682','\u2683','\u2684','\u2685'],$=i=>document.getElementById(i);let S=null,face=0;
const api=async(a,d={})=>(await fetch('api.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a,...d})})).json();
const dice=(r,c='')=>r.map(x=>`<span class="die ${c}">${D[x]}</span>`).join('');
function render(s){
 $('msg').textContent=s.err||'';
 if(s.none||(!s.you&&s.err)){return}
 S=s;$('start').hidden=!S.over;$('game').hidden=false;
 const b=S.bid,t=S.you.length+S.bot;
 $('opp').innerHTML=Array(S.bot).fill('<span class="die back">?</span>').join('');
 $('me').innerHTML=dice(S.you);$('pot').textContent=S.stake;
 $('bid').innerHTML=b?`${b[2]=='b'?'Gegner':'Du'} bietet <b>${b[0]} mal ${D[b[1]]}</b>`:'Du beginnst. Mach das erste Gebot.';
 $('log').innerHTML=S.log.map(x=>`<li>${x}</li>`).join('');
 const r=S.reveal;
 if(r)$('reveal').innerHTML=`<h3>Aufgedeckt</h3>Gegner: ${dice(r.b,'sm')}<br>Du: ${dice(r.p,'sm')}<p>Gebot: ${r.bid[0]} mal ${D[r.bid[1]]}. Gefunden: <b>${r.n}</b></p>`;
 $('qty').max=t;$('qty').value=Math.min(t,b?b[0]+1:1);
 $('ctl').hidden=S.over;$('call').disabled=!b||b[2]!='b';
 $('end').hidden=!S.over;
 if(S.over)$('end').innerHTML=S.win?`Gewonnen! Du bekommst ${S.stake*2} Coins.`:`Verloren. Dein Einsatz von ${S.stake} Coins ist weg.`;
 $('c').textContent=S.coins;
}
document.querySelectorAll('.f').forEach(x=>x.onclick=()=>{face=+x.dataset.f;document.querySelectorAll('.f').forEach(y=>y.classList.toggle('on',y==x))});
$('go').onclick=async()=>{face=0;document.querySelectorAll('.f').forEach(y=>y.classList.remove('on'));render(await api('start',{stake:+$('stake').value}))};
$('bidb').onclick=async()=>face?render(await api('bid',{q:+$('qty').value,f:face})):$('msg').textContent='Wähle zuerst eine Augenzahl.';
$('call').onclick=async()=>render(await api('call'));
api('state').then(render);
