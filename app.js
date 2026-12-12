
const grid=document.querySelector('#grid'),edition=document.querySelector('#edition'),notice=document.querySelector('#notice');

const el=(tag,text,cls)=>{const d=document.createElement(tag);if(text!=null)d.textContent=text;if(cls)d.className=cls;return d};
const link=(text,url,cls)=>{const a=el('a',text,cls);a.href=url;return a};
const date=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});

function piece(p){
 const card=el('article',null,'card');card.id=p.id;
 const label=el('p',p.league+'  /  '+date.format(new Date(p.kickoff)),'label');
 card.append(label,el('h3',p.teamA+' vs '+p.teamB));
 const scores=el('div',null,'scoreboard');
 scores.append(el('span',p.teamA),el('b',p.scoreA+'–'+p.scoreB),el('span',p.teamB));
 card.append(el('p','Locked pregame pick · Home first','meta'),scores);
 if(p.final){
  const correct=Math.sign(p.scoreA-p.scoreB)===Math.sign(p.final.a-p.final.b);
  const exact=p.scoreA===p.final.a&&p.scoreB===p.final.b;
  const final=el('p',null,'final'); final.append('Verified final: '+p.final.a+'–'+p.final.b+' · '+(exact?'Exact score':correct?'Correct result':'Missed pick')+' · ',link('Result source',p.final.source));card.append(final)
 }else if(Date.parse(p.kickoff)<Date.now()){card.append(el('p','Final not yet verified','meta'))}
 card.append(el('h3',p.title),el('p',p.reason));
 const swing=el('p');swing.append(el('strong','What could flip it: '),p.swing);card.append(swing);
 const actions=el('div',null,'actions');if(p.video)actions.append(link('Watch the breakdown','https://youtu.be/'+p.video,'btn primary'));
 actions.append(link('Official source',p.source));card.append(actions);
 if(p.video)card.append(link('Comment or react on YouTube','https://youtu.be/'+p.video,'btn'));
 return card;
}
const acc=el('section',null,'card');
acc.id='pick-accuracy';
grid.before(acc);
function renderAccuracy(picks,total,outcomes,exact){
 const meter=(name,right)=>{
  const p=el('p'),bar=el('progress');
  bar.max=total||1;bar.value=right;bar.setAttribute('aria-label',name);
  p.append(el('strong',name+': '+(total?right+'/'+total:'not graded yet')),el('br'),bar);
  return p;
 };
 const wrap=el('div'),table=el('table'),head=el('thead'),body=el('tbody'),headers=el('tr');
 wrap.style.overflowX='auto';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Match-by-match pick accuracy');
 table.style.width='100%';table.style.borderCollapse='collapse';
 const cell=(tag,v,scope)=>{
  const x=el(tag);if(scope)x.scope=scope;
  x.style.padding='.65rem .55rem';x.style.textAlign='left';x.style.borderBottom='1px solid rgba(180,190,210,.3)';
  x.append(v);return x;
 };
 ['Match (home first)','Pick','Final','Winner/draw','Exact score'].forEach(x=>headers.append(cell('th',x,'col')));
 head.append(headers);
 const grade=(right)=>el('strong',right?'Right':'Wrong');
 for(const p of picks){
  const f=p.final,row=el('tr');
  row.append(cell('th',p.teamA+' vs '+p.teamB,'row'),cell('td',p.scoreA+'–'+p.scoreB),
   cell('td',f?link(f.a+'–'+f.b,f.source):'Pending'),
   cell('td',f?grade(Math.sign(p.scoreA-p.scoreB)===Math.sign(f.a-f.b)):'Not graded'),
   cell('td',f?grade(p.scoreA===f.a&&p.scoreB===f.b):'Not graded'));
  body.append(row);
 }
 table.append(head,body);wrap.append(table);
 acc.replaceChildren(el('h3','Pick accuracy'),meter('Correct winner or draw',outcomes),meter('Correct exact score',exact),
  el('p','Only verified finals count. The original picks stay locked.'),wrap);
}
let available=[];
function show(){
 const found=available.filter(p=>p.edition===edition.value);
 const finals=found.filter(p=>p.final);
 const outcomes=finals.filter(p=>Math.sign(p.scoreA-p.scoreB)===Math.sign(p.final.a-p.final.b)).length;
 const exact=finals.filter(p=>p.scoreA===p.final.a&&p.scoreB===p.final.b).length;
 renderAccuracy(found,finals.length,outcomes,exact);
 grid.replaceChildren(...found.map(piece));
 notice.textContent=finals.length
  ? `${finals.length} of ${found.length} finals verified · Outcomes: ${outcomes}/${finals.length} · Exact scores: ${exact}/${finals.length}`
  : `${found.length} pregame picks · No verified finals yet`;
}
edition.addEventListener('change',show);
const launchPicks=[{"id": "fulham-brentford", "league": "Premier League", "kickoff": "2026-12-12T10:00:00-05:00", "teamA": "Fulham", "teamB": "Brentford", "scoreA": 1, "scoreB": 1, "title": "The pregame case", "reason": "We picked a draw in the west London derby.", "swing": "Which team gets the second ball around its No. 9?", "video": "8I-v72otRsA", "source": "https://www.premierleague.com/en/news/4743152/fixture-amendments-for-premier-league-matches-in-december", "edition": "2026-12-12", "final": {"a": 0, "b": 2, "source": "https://www.brentfordfc.com/en/matches/mens/fixtures"}}, {"id": "ipswich-newcastle", "league": "Premier League", "kickoff": "2026-12-12T10:00:00-05:00", "teamA": "Ipswich", "teamB": "Newcastle", "scoreA": 1, "scoreB": 2, "title": "The pregame case", "reason": "We backed Newcastle to win away, but by only one goal.", "swing": "Can Newcastle create enough against a deeper block?", "video": "8I-v72otRsA", "source": "https://www.premierleague.com/en/news/4743152/fixture-amendments-for-premier-league-matches-in-december", "edition": "2026-12-12", "final": {"a": 0, "b": 3, "source": "https://www.newcastleunited.com/en/news/ipswich-town-a-2627-report"}}, {"id": "liverpool-leeds", "league": "Premier League", "kickoff": "2026-12-12T10:00:00-05:00", "teamA": "Liverpool", "teamB": "Leeds", "scoreA": 2, "scoreB": 1, "title": "The pregame case", "reason": "We picked Liverpool to edge Leeds at Anfield.", "swing": "Can Leeds break Liverpool’s first press and attack before the reset?", "video": "8I-v72otRsA", "source": "https://www.premierleague.com/en/news/4743152/fixture-amendments-for-premier-league-matches-in-december", "edition": "2026-12-12", "final": {"a": 0, "b": 0, "source": "https://www.leedsunited.com/en/news/full-time-report-as-leeds-united-and-liverpool-draw-0-0-at-anfield"}}, {"id": "man-city-chelsea", "league": "Premier League", "kickoff": "2026-12-12T12:30:00-05:00", "teamA": "Man City", "teamB": "Chelsea", "scoreA": 2, "scoreB": 1, "title": "The pregame case", "reason": "We gave City a one-goal edge at home.", "swing": "Can Chelsea turn a City turnover into a clear chance quickly?", "video": "8I-v72otRsA", "source": "https://www.premierleague.com/en/news/4743152/fixture-amendments-for-premier-league-matches-in-december", "edition": "2026-12-12", "final": null}, {"id": "2026-12-10-nfl-min-ne", "league": "NFL", "kickoff": "2026-12-11T01:15:00Z", "teamA": "Vikings", "teamB": "Patriots", "scoreA": 21, "scoreB": 17, "title": "Can New England Win Without Drake Maye?", "reason": "With Drake Maye out, Minnesota has the edge in a game where New England may struggle to create big passing plays.", "swing": "If New England keeps the chains moving on the ground and wins the turnover battle, this can go the other way.", "video": "9vVRoZqyRYE", "source": "https://www.nfl.com/news/nfl-week-14-injury-report-2026-season", "edition": "2026-12-10", "final": null}, {"id": "2026-12-11-nba-cup-bos-sas", "league": "NBA Cup", "kickoff": "2026-12-12T01:00:00Z", "teamA": "Celtics", "teamB": "Spurs", "scoreA": 112, "scoreB": 109, "title": "Can Boston Shoot Its Way Past the Spurs?", "reason": "Boston gets a one-possession edge if it can move the ball quickly enough to create clean perimeter looks.", "swing": "If San Antonio controls the glass and Victor Wembanyama can protect the rim without leaving shooters open, the Spurs could flip the pick.", "edition": "2026-12-10", "source": "https://www.nba.com/game/0062600001", "final": {"a": 94, "b": 84, "source": "https://www.nba.com/game/0062600001"}, "video": "JxnsXm2mTZQ"}];
function setPicks(picks){
 available=picks;
 const days=[...new Set(picks.map(p=>p.edition))].sort().reverse();
 edition.replaceChildren();
 for(const day of days){
  const opt=el('option',new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z')));
  opt.value=day;edition.append(opt)
 }
 const requested=new URL(location.href).searchParams.get('edition');
 if(days.includes(requested))edition.value=requested;
 edition.disabled=days.length<2;
 show();if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
setPicks(launchPicks);
if(location.protocol!=='file:')fetch('./data/picks.json',{cache:'no-cache'})
 .then(r=>{if(!r.ok)throw Error('Unable to fetch current picks');return r.json()})
 .then(p=>{if(!Array.isArray(p))throw Error('Invalid data');setPicks(p)})
 .catch(()=>{notice.textContent+=' · Showing the saved launch edition.'});
