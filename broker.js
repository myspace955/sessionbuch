const contracts=Object.freeze({MNQ:2,NQ:20,ES:50,MES:5,MGC:10,GC:100,CL:1000,MCL:100,RTY:50,M2K:5,YM:5,MYM:0.5,'6E':125000,M6E:12500,'6B':62500,M6B:6250,'6A':100000,M6A:10000,'6J':12500000,'6C':100000,'6S':125000});
function knownSymbol(raw){
  const symbol=raw.trim().toUpperCase().replace(/^\//,'');
  if(Object.hasOwn(contracts,symbol))return symbol;
  const root=symbol.match(/^([A-Z0-9]+)[FGHJKMNQUVXZ]\d{1,4}$/)?.[1];
  return root&&Object.hasOwn(contracts,root)?root:symbol;
}
function csvRecords(text){
  text=text.replace(/^\uFEFF/,'').trim();
  const sep=text.split(/\r?\n/,1)[0].includes(';')?';':',';
  const rows=[];let row=[],field='',quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted}
    else if(c===sep&&!quoted){row.push(field.trim());field=''}
    else if(c==='\n'&&!quoted){row.push(field.trim());if(row.some(Boolean))rows.push(row);row=[];field=''}
    else field+=c;
  }
  if(quoted)throw Error('CSV-Format prüfen');
  row.push(field.trim());if(row.some(Boolean))rows.push(row);return rows;
}
function timestamp(raw){
  const m=raw.match(/^(?:(\d{4})-(\d{2})-(\d{2})|(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4}))[T ,]+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,6}))?)?\s*(AM|PM)?$/i);
  if(!m)return null;
  let h=Number(m[7]);
  if(m[11]){if(h<1||h>12)return null;h=h%12+(m[11].toUpperCase()==='PM'?12:0)}
  const y=m[1]||(m[6].length===2?'20':'')+m[6],pad=v=>String(v).padStart(2,'0');
  const date=[y,pad(m[2]||m[4]),pad(m[3]||m[5])].join('-'),time=pad(h)+':'+m[8];
  const d=new Date(date+'T00:00:00Z');
  if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==date||h>23||+m[8]>59||+(m[9]||0)>59)return null;
  return {date,time,order:date+'T'+time+':'+(m[9]||'00')+'.'+(m[10]||'').padEnd(6,'0')};
}
function numberUSD(s){
  if(!s)return NaN;
  let str=s.trim().replace(/\$/g,'').trim(),negative=str.startsWith('(')&&str.endsWith(')');
  if(negative)str=str.slice(1,-1);
  if(!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(str))return NaN;
  return Number(str.replace(/,/g,''))*(negative?-1:1);
}
function tradovateRows(text,fee,seen){
  const [header,...lines]=csvRecords(text);
  const names=(header||[]).map(h=>h.toLowerCase());
  if(!['symbol','qty','buyprice','sellprice','boughttimestamp','soldtimestamp','pnl'].every(k=>names.includes(k)))throw Error('Performance-CSV erforderlich');
  const trades=[],issues=[];let duplicates=0;
  for(const [i,row] of lines.entries()){
    const get=k=>row[names.indexOf(k)]||'',buy=timestamp(get('boughttimestamp')),sell=timestamp(get('soldtimestamp')),symbol=knownSymbol(get('symbol')),bid=get('buyfillid'),sid=get('sellfillid');
    const gross=numberUSD(get('pnl')),qty=Number(get('qty')),bp=numberUSD(get('buyprice')),sp=numberUSD(get('sellprice'));
    if(!buy||!sell||!symbol||!/^[A-Z0-9._/-]{1,30}$/.test(symbol)||!Number.isInteger(qty)||qty<1||![bp,sp,gross].every(Number.isFinite)||bp<=0||sp<=0){issues.push(i+2);continue}
    const tied=buy.order===sell.order;
    if(tied&&(!/^\d+$/.test(bid)||!/^\d+$/.test(sid)||BigInt(bid)===BigInt(sid))){issues.push(i+2);continue}
    const long=tied?BigInt(bid)<BigInt(sid):buy.order<sell.order,entryTime=long?buy:sell;
    const sourceKey=JSON.stringify([get('account')||get('accountid'),get('symbol'),bid,sid,buy.order,sell.order,bp,sp,qty]);
    if(seen.has(sourceKey)){duplicates++;continue}
    seen.add(sourceKey);
    trades.push({id:crypto.randomUUID(),sourceKey,reportedGross:gross,date:entryTime.date,time:entryTime.time,mode:'Live',symbol,side:long?'Long':'Short',entry:long?bp:sp,exit:long?sp:bp,qty,fee:Math.round(fee*qty*100)/100,setup:'Sonstiges',flag:'Unbewertet',note:''});
  }
  return {trades,issues,duplicates};
}
function brokerPanel(){
 const panel=document.createElement('section');panel.className='card';
 panel.innerHTML='<h2>Tradovate importieren</h2><p>In Tradovate ein Konto wählen, Account Reports öffnen und unter Performance den Zeitraum setzen. Go und danach Download Report wählen.</p><div class="fields"><label>Gebühren pro Kontrakt für Ein- und Ausstieg zusammen (USD)<input id="brokerFee" type="number" step="0.01" min="0" value="0" required></label><label>Performance-CSV wählen<input id="brokerFile" type="file" accept=".csv,text/csv"></label></div><small>USD-Kontobericht verwenden. Zeiten bleiben in der Export-Zeitzone. Bei Gebühr 0 entspricht das Ergebnis dem Brutto-P&amp;L im Bericht.</small><div id="brokerPreview" aria-live="polite"></div>';
 $('view').prepend(panel);let source='',batch=null;
 function preview(){
   const out=$('brokerPreview');batch=null;out.replaceChildren();if(!source)return;
   try{
     if(!$('brokerFee').checkValidity())throw Error('Gebühr prüfen');
     batch=tradovateRows(source,Number($('brokerFee').value),new Set(data.trades.map(t=>t.sourceKey).filter(Boolean)));
     const {trades,duplicates,issues}=batch;
     out.innerHTML='<h3>'+tr('Vorschau')+'</h3><p>'+tr('Neu')+' · '+trades.length+' &nbsp; '+tr('Duplikate')+' · '+duplicates+'</p>'+(issues.length?'<p>'+tr('Übersprungene CSV-Zeilen')+' · '+issues.join(', ')+'</p>':'')+'<p>'+tr('Ergebnis nach Gebühren')+' · '+money(sum(trades))+'</p>';
     if(trades.length){out.insertAdjacentHTML('beforeend','<small>'+tr('Übersicht der ersten zehn neuen Trades')+'</small><div class="tablewrap"><table>'+trades.slice(0,10).map(t=>'<tr><td>'+t.date+' '+t.time+'</td><td>'+esc(t.symbol)+'</td><td>'+tr(t.side)+'</td><td>'+t.qty+'</td><td>'+money(pnl(t))+'</td></tr>').join('')+'</table></div><button class="primary" id="applyBroker">'+tr('Importieren')+'</button>');$('applyBroker').onclick=()=>{const known=new Set(data.trades.map(t=>t.sourceKey));const fresh=batch.trades.filter(t=>!known.has(t.sourceKey));if(commit({...data,trades:[...data.trades,...fresh]})){render();$('message').textContent=tr('Erfolgreich eingelesen.')+' ('+fresh.length+')'}}}
   }catch(err){out.textContent=tr(err.message)}
 }
 $('brokerFile').onchange=async e=>{const f=e.target.files[0];source='';preview();if(f){try{source=await f.text();preview()}catch{$('brokerPreview').textContent=tr('Datei erneut auswählen')}}};
 $('brokerFee').oninput=preview;
}
