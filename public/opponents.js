(()=>{const el=id=>document.getElementById(id),day=d=>Date.parse(d+"T00:00:00Z"),fmt=n=>n.toFixed(3),pct=(a,b)=>b?(100*a/b).toFixed(1)+"%":"—",PALETTE=["#7fb3e0","#81d4a2","#f29a99","#c3a6e8","#e8b26d","#8fd1c7","#d99fc2","#a8c67a"],get=async p=>{let r=await fetch(p,{cache:"no-store"});if(!r.ok)throw Error(p);return r.json()},smooth=p=>{if(p.length<2)return"M"+(p[0]||[0,0]).join(",");let d="M"+p[0].join(",");for(let i=1;i<p.length;i++){let [x0,y0]=p[i-1],[x1,y1]=p[i],dx=(x1-x0)*.32;d+=" C"+(x0+dx)+","+y0+" "+(x1-dx)+","+y1+" "+x1+","+y1}return d};
Promise.all([get("opponents.json"),get("matches.json"),get("ratings.json")]).then(([doc,matches,brj])=>{
const players=doc.players;
/* head-to-head from matches.json, keyed by opponentId (fallback short name) */
let h2h={};for(const m of matches){const k=m.opponentId??m.opponent;const e=h2h[k]??={w:0,l:0,n:0};e.n++;m.win?e.w++:e.l++}
const record=p=>h2h[p.id]??h2h[p.shortName]??{w:0,l:0,n:0};
const current=p=>p.ratings.length?p.ratings.at(-1).rating:null;
const delta=(p,days)=>{if(p.ratings.length<2)return null;const now=p.ratings.at(-1),cut=day(now.date)-days*86400000;let base=null;for(const r of p.ratings)if(day(r.date)<=cut)base=r;return base?now.rating-base.rating:null};
const lastObs=p=>p.ratings.length?p.ratings.at(-1).date:null;
/* sortable leaderboard */
let sortKey="rating",sortDir=-1;
const cols=[["name","Opponent"],["rating","Rating"],["d7","7D"],["d30","30D"],["record","Record"],["winpct","Win %"],["updated","Updated"]];
const val=(p,k)=>k==="name"?p.name:k==="rating"?(current(p)??-Infinity):k==="d7"?(delta(p,7)??-Infinity):k==="d30"?(delta(p,30)??-Infinity):k==="record"?record(p).n:k==="winpct"?(record(p).n?record(p).w/record(p).n:-Infinity):k==="updated"?(lastObs(p)??""):0;
function renderBoard(){const rows=players.filter(p=>p.ratings.length).sort((a,b)=>{const x=val(a,sortKey),y=val(b,sortKey);return (x<y?-1:x>y?1:0)*sortDir*(sortKey==="name"?-1:1)||a.name.localeCompare(b.name)});
el("opp-leaderboard").innerHTML="<thead><tr>"+cols.map(([k,label])=>'<th><button type="button" class="sort" data-k="'+k+'">'+label+(sortKey===k?'<span class="arrow">'+(sortDir===1?"▲":"▼")+"</span>":"")+"</button></th>").join("")+"</tr></thead><tbody>"+rows.map(p=>{const r=record(p),c=current(p),d7=delta(p,7),d30=delta(p,30),dd=v=>v===null?"—":'<span class="'+(v>=0?"won":"lost")+'">'+(v>=0?"+":"−")+Math.abs(v).toFixed(2)+"</span>";
return '<tr><td><a class="player-link" href="'+p.profileUrl+'" target="_blank" rel="noopener noreferrer">'+p.name+'</a>'+(p.unrated?' <small class="opp-sub">unrated</small>':"")+"</td><td>"+(c===null?"—":c.toFixed(2))+"</td><td>"+dd(d7)+"</td><td>"+dd(d30)+"</td><td>"+r.w+"–"+r.l+"</td><td>"+'<span class="win-rate" style="--rate:'+(r.n?100*r.w/r.n:0)+'%">'+pct(r.w,r.n)+"</span></td><td>"+(lastObs(p)??"—")+"</td></tr>"}).join("")+"</tbody>";
el("opp-leaderboard").querySelectorAll(".sort").forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(sortKey===k)sortDir*=-1;else{sortKey=k;sortDir=k==="name"?1:-1}renderBoard()})}
renderBoard();
/* comparison chart */
const colors={};players.forEach((p,i)=>colors[p.id]=PALETTE[i%PALETTE.length]);
const brjRows=brj.map(r=>({date:r.date,rating:r.rating}));
let selected=new Set(["Austin Fry","Jared Levitt"].map(n=>{const p=players.find(x=>x.name===n);return p?p.id:null}).filter(x=>x!==null));
if(!selected.size&&players.length)selected.add(players[0].id);
let rangeDays=0;
function renderChips(){el("opp-chips").innerHTML=players.filter(p=>p.ratings.length).map(p=>'<button type="button" data-id="'+p.id+'" class="'+(selected.has(p.id)?"active":"")+'" style="--c:'+colors[p.id]+'"><span class="dot"></span>'+p.name+"</button>").join("");
el("opp-chips").querySelectorAll("button").forEach(b=>b.onclick=()=>{const id=+b.dataset.id;selected.has(id)?selected.delete(id):selected.add(id);renderChips();drawChart()})}
function drawChart(){const svg=el("opp-chart"),w=Math.max(280,svg.clientWidth||640),height=Math.max(220,svg.clientHeight||300),right=w-18,bottom=height-32;svg.setAttribute("viewBox",`0 0 ${w} ${height}`);
const endAll=day(brjRows.at(-1).date),cut=rangeDays?endAll-rangeDays*86400000:-Infinity;
const series=[{name:"Barrett",color:"var(--chart-line,#e6cc45)",rows:brjRows.filter(r=>day(r.date)>=cut),mine:true},...players.filter(p=>selected.has(p.id)&&p.ratings.length).map(p=>({name:p.name,color:colors[p.id],rows:p.ratings.filter(r=>day(r.date)>=cut)}))];
const live=series.filter(s=>s.rows.length);if(!live.length){svg.innerHTML='';return}
const commonStart=Math.max(...live.map(s=>day(s.rows[0].date)));
for(const s of live)s.rows=s.rows.filter(r=>day(r.date)>=commonStart);
const all=live.flatMap(s=>s.rows);if(!all.length){svg.innerHTML='';return}
const lo=Math.floor((Math.min(...all.map(r=>r.rating))-.05)*10)/10,hi=Math.ceil((Math.max(...all.map(r=>r.rating))+.05)*10)/10,start=Math.min(...all.map(r=>day(r.date))),end=Math.max(...all.map(r=>day(r.date)));
const x=r=>40+(right-40)*(day(r.date)-start)/Math.max(86400000,end-start),y=v=>bottom-(bottom-20)*(v-lo)/(hi-lo);
let s="";for(let i=0;i<=4;i++){let v=lo+(hi-lo)*i/4;s+=`<line x1="40" x2="${right}" y1="${y(v)}" y2="${y(v)}" stroke="var(--chart-grid,#303238)"/><text x="32" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--chart-label,#a0a3aa)">${v.toFixed(2)}</text>`}
s+=`<text x="40" y="${height-8}" font-size="11" fill="var(--chart-label,#a0a3aa)">${new Date(start+43200000).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"})}</text><text x="${right}" y="${height-8}" text-anchor="end" font-size="11" fill="var(--chart-label,#a0a3aa)">${new Date(end+43200000).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"})}</text>`;
const hits=[];
for(const sr of series){const pts=sr.rows.map(r=>[x(r),y(r.rating)]);if(pts.length>1)s+=`<path fill="none" stroke="${sr.color}" stroke-width="${sr.mine?2:1.5}" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" d="${smooth(pts)}"/>`;else if(pts.length===1)s+=`<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="3" fill="${sr.color}"/>`;
sr.rows.forEach((r,i)=>{const snap=r.source?true:false;s+=`<circle cx="${x(r)}" cy="${y(r.rating)}" r="2" fill="${snap?"none":sr.color}" ${snap?'stroke="'+sr.color+'" stroke-width="1.2"':""}></circle>`;hits.push({i,cx:x(r),cy:y(r.rating),label:sr.name+" "+r.rating.toFixed(2)+" · "+r.date.slice(5).replace("-","/")+"/"+r.date.slice(0,4)+(r.source?" · snapshot":"")})})}
svg.innerHTML=s;
const tip=el("opp-tooltip");tip.hidden=true;
svg.querySelectorAll("circle").forEach(()=>{});
svg.onpointermove=e=>{const rect=svg.getBoundingClientRect(),q={x:(e.clientX-rect.left)*(w/rect.width),y:(e.clientY-rect.top)*(height/rect.height)};let best=null,bd=400;for(const h of hits){const d=(h.cx-q.x)**2+(h.cy-q.y)**2;if(d<bd){bd=d;best=h}}if(best&&bd<1600){tip.textContent=best.label;tip.hidden=false;const wrap=svg.parentElement.getBoundingClientRect();tip.style.left=Math.max(0,Math.min(wrap.width-tip.offsetWidth,e.clientX-wrap.left-tip.offsetWidth/2))+"px";tip.style.top=Math.max(0,e.clientY-wrap.top-tip.offsetHeight-12)+"px"}else tip.hidden=true};
svg.onpointerleave=()=>tip.hidden=true}
renderChips();drawChart();
new ResizeObserver(()=>{if(svgSize())drawChart()}).observe(el("opp-chart"));
function svgSize(){const s=el("opp-chart");return s.clientWidth&&s.clientHeight}
el("opp-filters").querySelectorAll("button").forEach(b=>b.onclick=()=>{el("opp-filters").querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));rangeDays=+b.dataset.days;drawChart()});
el("opp-updated").textContent="Ratings updated daily from Club Locker · data through "+doc.updated+". Hollow points are ranking-period snapshots."
}).catch(e=>{el("opp-leaderboard").innerHTML="<tbody><tr><td>Opponent data unavailable</td></tr></tbody>"});
})();
