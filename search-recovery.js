/* Local spelling and clarification helpers shared by search and suggestions. */
(() => {
  const known={harrasment:'harassment',harasment:'harassment',harrassment:'harassment',kidnaping:'kidnapping',thieft:'theft',theaft:'theft',stollen:'stolen',blackmale:'blackmail',cheeting:'cheating',anticipatery:'anticipatory'};
  const vocabulary=new Set(['harassment','kidnapping','stolen','threatened','blackmail','cheating','anticipatory','defamation','snatching','accident','complaint','cruelty','negligence','electronic','arrest','stalking']);
  const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const distance=(a,b)=>{let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next}return row[b.length]};
  window.nyayaCorrectQuery=query=>query.replace(/[a-z]+/gi,word=>{const lower=word.toLowerCase();if(known[lower])return known[lower];if(lower.length<5||vocabulary.has(lower))return word;const candidates=[...vocabulary].map(term=>({term,d:distance(lower,term)})).filter(x=>x.d<=(lower.length>=8?2:1)).sort((a,b)=>a.d-b.d);return candidates.length&&(candidates.length===1||candidates[0].d<candidates[1].d)?candidates[0].term:word});
  const base=window.createNyayaSearch;
  window.createNyayaSearch=laws=>{
    const run=base(laws);
    return (query,act='',options={})=>{
      const corrected=options.original?query:window.nyayaCorrectQuery(query),input=norm(corrected);
      let question=null;
      if(!options.original&&/\b(?:took|taken|lost)\b.*\b(?:money|cash)\b/.test(input)&&!/(?:stole|stolen|scam|cheat|threat|borrow)/.test(input))question={text:'How was the money taken?',choices:[['Taken without my permission','theft'],['I was tricked into paying','cheating'],['It was a loan they have not repaid','unpaid loan'],['They misused money I entrusted to them','criminal breach of trust']]};
      if(!options.original&&/^(?:someone is |i am facing |i m facing )?harassment$/.test(input))question={text:'What kind of behaviour do you mean?',choices:[['Unwanted sexual behaviour','sexual harassment'],['Repeated following or unwanted contact','stalking'],['Threats to harm me','someone threatened me'],['Abuse by my husband or his relatives','domestic violence']]};
      const result=question?{matches:[],interpretation:'Choose what best describes the situation to narrow the search.'}:run(corrected,act);
      result.correction=corrected!==query?corrected:null;result.question=question;
      result.matches=result.matches.map(match=>{
        const title=match.law.title.split(/[—–]/)[0],words=[...new Set(norm(title).split(' ').filter(w=>w.length>=4&&!['with','from','such','other','under','being','which','person','persons'].includes(w)))];
        return {...match,highlightTerms:words,reason:match.explanation||(window.NYAYA_TOPICS||[]).find(topic=>topic.sections.includes(match.law.id))?.note||(match.matched?.length?'Matched '+match.matched.join(', ')+'. ':'')+'This provision is titled “'+title.replace(/\.$/,'')+'”. Read its conditions before deciding whether it applies.'};
      });
      return result;
    };
  };
})();
