/* Shared everyday-language topics for search and suggestions. */
window.NYAYA_COMMON_SEARCHES=['hit and run','car hit someone and drove away','road accident','my phone was stolen','someone threatened me','police complaint','bail','sexual harassment','electronic evidence','stalking','cheating'];
window.NYAYA_COMMON_SEARCHES=[...new Set([...window.NYAYA_COMMON_SEARCHES,...(window.NYAYA_TOPICS||[]).flatMap(topic=>topic.examples)])];
window.createNyayaSearch = function (laws) {
  const normalize = value => value.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const stop = new Set('a an the and or of to for from in on at by with about under what which how does do did is are was were be been can could should would will i my me we our you your someone somebody person please tell explain law laws provision provisions say says regarding india indian act section sec bns bnss bsa'.split(' '));
  const aliases = [
    { phrases: ['phone was stolen','mobile was stolen','phone stolen','mobile stolen','stolen phone','stolen mobile','stole','stolen','stealing','chori','चोरी'], terms: ['theft'], label: 'theft' },
    { phrases: ['scam','scammed','cheated','fraud','dhokha','धोखा'], terms: ['cheating'], label: 'cheating' },
    { phrases: ['threat','threats','threatened','threatening','dhamki','धमकी'], terms: ['criminal intimidation'], label: 'criminal intimidation' },
    { phrases: ['police complaint','file fir','register fir','fir'], terms: ['information in cognizable cases'], label: 'information in cognizable cases' },
    { phrases: ['domestic violence','domestic abuse','husband beating','husband beats'], terms: ['cruelty'], label: 'cruelty' },
    { phrases: ['sexual harassment'], terms: ['sexual harassment'], label: 'sexual harassment' },
    { phrases: ['online stalking','following me','stalker'], terms: ['stalking'], label: 'stalking' },
    { phrases: ['digital evidence','electronic evidence','whatsapp evidence'], terms: ['electronic','digital'], label: 'electronic or digital evidence' },
    { phrases: ['arrested','arresting'], terms: ['arrest'], label: 'arrest' },
  ];
  const entries = laws.map(law => ({ law, title: normalize(law.title.split(/[—–]/)[0]).replace(/\s+$/,''), text: null }));
  const sectionMap = new Map();
  for (const entry of entries) { const key = String(entry.law.section); if (!sectionMap.has(key)) sectionMap.set(key, []); sectionMap.get(key).push(entry); }
  const contains = (text, phrase) => (' '+text+' ').includes(' '+phrase+' ');
  function search(query, selectedAct='') {
    let input=normalize(query);
    const act = input.match(/\b(bnss|bns|bsa)\b/)?.[1]?.toUpperCase() || selectedAct;
    const ref = input.match(/\b(?:section|sec)\s+(\d+)(?:\s+(\d+))?\b/) || input.match(/\b(?:bnss|bns|bsa)\s+(\d+)(?:\s+(\d+))?\b/) || input.match(/^(\d+)(?:\s+(\d+))?$/);
    if(ref) {
      const found=(sectionMap.get(String(Number(ref[1])))||[]).filter(e=>!act||e.law.actShort===act);
      return { matches: found.map(e=>({law:e.law,score:100,matched:['section '+ref[1]]})), interpretation: 'Section '+ref[1]+(ref[2]?' (including subsection '+ref[2]+')':'')+(act?' in '+act:' across the indexed Acts') };
    }
    if (act && input===act.toLowerCase()) return {matches:entries.filter(e=>e.law.actShort===act).map(e=>({law:e.law,score:1,matched:[]})),interpretation:'Browsing '+act};
    const roadIncident=/\bhit (?:and )?run\b/.test(input)||/\b(?:car|driver|vehicle)\b.*\b(?:hit|knocked)\b.*\b(?:ran away|drove away|escaped|fled)\b/.test(input)||contains(input,'road accident');
    if(roadIncident){
      const topics=[
        ['bns-281','Dangerous driving on a public road: section 281 concerns rash or negligent driving that endangers people.'],
        ['bns-125','If someone was hurt: section 125 covers rash or negligent acts endangering safety, with separate provisions for hurt and grievous hurt.'],
        ['bns-106','If someone died: section 106(1) concerns death caused by rashness or negligence. Section 106(2) describes causing death by rash and negligent driving and escaping without reporting; it was excluded from the 1 July 2024 commencement notification.']
      ];
      return {matches:topics.map(([id,explanation],i)=>({law:laws.find(law=>law.id===id),score:100-i,explanation})).filter(match=>match.law&&(!act||match.law.actShort===act)),interpretation:'Hit and run / road accident: these provisions may be relevant depending on the driving and whether anyone was hurt or died. Check the latest commencement status of section 106(2). The Motor Vehicles Act may also matter and is not indexed here'};
    }
    const topicHits=(window.NYAYA_TOPICS||[]).map(topic=>({topic,phrases:topic.phrases.filter(phrase=>contains(input,normalize(phrase)))})).filter(hit=>hit.phrases.length);
    const specificHits=topicHits.filter(hit=>!topicHits.some(other=>other!==hit&&other.phrases.some(long=>hit.phrases.every(short=>long.length>short.length&&contains(normalize(long),normalize(short))))));
    if(specificHits.length){
      const matches=[],seen=new Set();
      for(const {topic} of specificHits)for(const id of topic.sections){const law=laws.find(law=>law.id===id);if(law&&(!act||law.actShort===act)&&!seen.has(id)){seen.add(id);matches.push({law,score:100-matches.length,explanation:topic.note})}}
      return {matches,interpretation:specificHits.map(({topic})=>topic.name+': '+topic.note).join(' ')};
    }
    const groups=[], meanings=[];
    for (const alias of aliases) {
      const phrase=alias.phrases.find(phrase=>contains(input,phrase));
      if(phrase){input=(' '+input+' ').replace(' '+phrase+' ',' ').trim();groups.push(alias.terms);meanings.push(alias.label);}
    }
    for (const token of new Set(input.split(/\s+/).filter(t=>t&&!stop.has(t)))) groups.push([token]);
    if(!groups.length)return {matches:[],interpretation:''};
    const phrase=groups.map(g=>g[0]).join(' '),matches=[];
    for(const entry of entries){const {law,title}=entry;if(act&&law.actShort!==act)continue;let score=0,hit=0;
      for(const alternatives of groups){if(alternatives.some(term=>contains(title,term))){score+=12;hit++;}else{entry.text??=normalize(law.officialText);if(alternatives.some(term=>contains(entry.text,term))){score+=1;hit++;}}}
      // Require every meaningful concept, rather than an unrelated single word.
      if(hit!==groups.length)continue;
      if(title===phrase)score+=100;else if(contains(title,phrase))score+=20;
      matches.push({law,score,matched:meanings});
    }
    matches.sort((a,b)=>b.score-a.score||Number(a.law.section)-Number(b.law.section));
    const titleMatches=matches.filter(match=>match.score>=12);
    return {matches:titleMatches.length?titleMatches:matches,interpretation:meanings.length?'Interpreted as '+meanings.join(' + ')+'. Check the provision and its conditions': ''};
  }
  return search;
};
