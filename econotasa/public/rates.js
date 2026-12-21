// Tasas en porcentaje; duraciones en meses. El cálculo conserva la precisión completa.
export function number(v,name='Dato') {
  if(v===''||v===null||v===undefined||!Number.isFinite(Number(v))) throw Error(`${name}: introduce un número válido.`);
  return Number(v);
}
export function positive(v,name){v=number(v,name);if(v<=0)throw Error(`${name} debe ser mayor que cero.`);return v;}
export function finite(v){if(!Number.isFinite(v))throw Error('El resultado excede el rango numérico. Revisa las tasas y los plazos.');return v;}
export function logRate(r){
  const p=positive(r.period,'Período de la tasa'),i=number(r.rate,'Tasa')/100;
  if(r.kind==='continua')return i/p;
  if(r.kind==='efectiva'){if(i<=-1)throw Error('La tasa efectiva debe ser mayor que −100 %.');return Math.log1p(i)/p;}
  if(r.kind!=='nominal')throw Error('Tipo de tasa desconocido.');
  const c=positive(r.cap,'Capitalización');
  if(c>p)throw Error('En una tasa nominal, la capitalización no puede superar el período nominal.');
  if(1+i*c/p<=0)throw Error('El factor por capitalización debe ser positivo.');
  return Math.log1p(i*c/p)/c;
}
export function equivalent(r,months){return finite(Math.expm1(logRate(r)*positive(months,'Período de destino')));}
export function factor(r,months){return finite(Math.exp(logRate(r)*number(months,'Tiempo')));}
const same=(a,b)=>Math.abs(a-b)<=1e-12*Math.max(Math.abs(a),Math.abs(b),1);
export function caseNumber(r,target){
  logRate(r);const t=positive(target,'Período de destino'),p=Number(r.period);
  if(r.kind==='continua')return 4;
  if(r.kind==='efectiva')return same(t,p)?0:t>p?5:6;
  return same(t,Number(r.cap))?1:same(t,p)?2:3;
}
export function fmt(value){
  if(value!==0&&(Math.abs(value)<1e-8||Math.abs(value)>=1e15))return value.toExponential(8).replace('.',',');
  return new Intl.NumberFormat('es-BO',{useGrouping:false,maximumSignificantDigits:12}).format(value);
}
const titles=['Mismo período','Nominal al período de capitalización','Nominal a efectiva del mismo período','Nominal a efectiva de otro período','Capitalización continua','De pequeño a grande','De grande a pequeño'];
export function solveConversion(r,target){
  const id=caseNumber(r,target),p=Number(r.period),t=Number(target),decimal=Number(r.rate)/100;
  const effective=equivalent(r,t),value=finite(effective*100);
  const variables=[{symbol:r.kind==='efectiva'?'i₁':'r',label:r.kind==='efectiva'?'Tasa efectiva de origen':'Tasa nominal',value:decimal,display:`${fmt(Number(r.rate))} % = ${fmt(decimal)}`}];
  variables.push({symbol:'p',label:'Período de origen',value:p,display:`${fmt(p)} meses`},{symbol:'t',label:'Período de destino',value:t,display:`${fmt(t)} meses`});
  let formula,reason,direction='none',substitution,steps=[];
  const add=(title,detail,math)=>steps.push({title,detail,math});
  add('Convertir el porcentaje a decimal','Dividimos la tasa ingresada entre 100.',`${r.kind==='efectiva'?'i₁':'r'} = ${fmt(Number(r.rate))} / 100 = ${fmt(decimal)}`);
  if([1,2,3].includes(id)){
    const c=Number(r.cap),m=p/c,n=t/c,periodic=decimal/m;
    variables.push({symbol:'c',label:'Período de capitalización',value:c,display:`${fmt(c)} meses`},{symbol:'m',label:'Capitalizaciones en el período de origen',value:m,display:fmt(m)});
    add('Relacionar los períodos','Contamos cuántas capitalizaciones caben en el período de la tasa nominal.',`m = p / c = ${fmt(p)} / ${fmt(c)} = ${fmt(m)}`);
    if(id===1){
      formula='i = r / m';reason=`El destino (${fmt(t)} meses) coincide con la capitalización (${fmt(c)} meses). Se obtiene la tasa de un solo período de capitalización.`;
      substitution=`i = ${fmt(decimal)} / ${fmt(m)}`;
      add('Dividir la tasa nominal','No se acumulan varios períodos: el destino es exactamente una capitalización.',`${substitution} ≈ ${fmt(effective)}`);
    }else{
      if(id===2){formula='i = (1 + r/m)^m − 1';reason=`El destino y el período nominal son iguales (${fmt(t)} meses). Se acumulan las ${fmt(m)} capitalizaciones de ese período.`;}
      else{formula='i = (1 + r/m)^n − 1';reason=`El destino (${fmt(t)} meses) no coincide con el período nominal (${fmt(p)} meses) ni con la capitalización (${fmt(c)} meses).`;
        variables.push({symbol:'n',label:'Capitalizaciones en el período de destino',value:n,display:fmt(n)});
        add('Contar capitalizaciones en el destino','Usamos la duración del destino dividida por la duración de cada capitalización.',`n = t / c = ${fmt(t)} / ${fmt(c)} = ${fmt(n)}`);
      }
      add('Obtener la tasa por capitalización','Dividimos la tasa nominal por m.',`r / m = ${fmt(decimal)} / ${fmt(m)} ≈ ${fmt(periodic)}`);
      const exponent=id===2?m:n,accumulated=Math.exp(logRate(r)*t);
      substitution=`i = (1 + ${fmt(decimal)} / ${fmt(m)})^${fmt(exponent)} − 1`;
      add('Acumular al período solicitado','Elevamos el factor de una capitalización al número de capitalizaciones del destino.',`(1 + ${fmt(periodic)})^${fmt(exponent)} ≈ ${fmt(accumulated)}`);
      add('Separar el interés del capital','Restamos 1 al factor acumulado.',`i = ${fmt(accumulated)} − 1 ≈ ${fmt(effective)}`);
    }
  }else if(id===4){
    const ratio=t/p,adjusted=decimal*ratio,accumulated=Math.exp(adjusted);
    formula='i = e^(r·t/p) − 1';reason='La capitalización es continua. Se ajusta la tasa nominal al período solicitado y se aplica la función exponencial.';
    add('Ajustar la tasa al período de destino','Multiplicamos por la relación entre el período de destino y el de origen.',`r × t/p = ${fmt(decimal)} × ${fmt(t)}/${fmt(p)} ≈ ${fmt(adjusted)}`);
    substitution=`i = e^(${fmt(decimal)} × ${fmt(t)}/${fmt(p)}) − 1`;
    add('Calcular el factor exponencial','e es la constante de Euler, aproximadamente 2,718281828.',`e^${fmt(adjusted)} ≈ ${fmt(accumulated)}`);
    add('Obtener la tasa efectiva','Restamos el capital inicial unitario al factor.',`i = ${fmt(accumulated)} − 1 ≈ ${fmt(effective)}`);
  }else if(id===5){
    const m=t/p,accumulated=Math.exp(logRate(r)*t);
    formula='i₂ = (1 + i₁)^m − 1';direction='right';reason=`La tasa de origen es efectiva y su período (${fmt(p)} meses) es menor que el destino (${fmt(t)} meses): de pequeño a grande, de izquierda a derecha.`;
    variables.push({symbol:'m',label:'Períodos de origen en el destino',value:m,display:fmt(m)});
    add('Contar los períodos que se acumulan','Dividimos el período grande entre el pequeño: destino / origen.',`m = t / p = ${fmt(t)} / ${fmt(p)} = ${fmt(m)}`);
    substitution=`i₂ = (1 + ${fmt(decimal)})^${fmt(m)} − 1`;
    add('Elevar el factor de la tasa efectiva','Acumulamos el factor de origen durante m períodos.',`(1 + ${fmt(decimal)})^${fmt(m)} ≈ ${fmt(accumulated)}`);
    add('Obtener la tasa del período mayor','Restamos 1 al factor acumulado.',`i₂ = ${fmt(accumulated)} − 1 ≈ ${fmt(effective)}`);
  }else if(id===6){
    const m=p/t,accumulated=Math.exp(logRate(r)*t);
    formula='i₂ = (1 + i₁)^(1/m) − 1';direction='left';reason=`La tasa de origen es efectiva y su período (${fmt(p)} meses) es mayor que el destino (${fmt(t)} meses): de grande a pequeño, de derecha a izquierda.`;
    variables.push({symbol:'m',label:'Períodos de destino en el origen',value:m,display:fmt(m)});
    add('Determinar el índice de la raíz','Dividimos el período grande entre el pequeño: origen / destino.',`m = p / t = ${fmt(p)} / ${fmt(t)} = ${fmt(m)}`);
    substitution=`i₂ = (1 + ${fmt(decimal)})^(1/${fmt(m)}) − 1`;
    add('Extraer la raíz equivalente','Elevar a 1/m equivale a extraer la raíz de índice m; no se divide directamente la tasa efectiva.',`(1 + ${fmt(decimal)})^(1/${fmt(m)}) ≈ ${fmt(accumulated)}`);
    add('Obtener la tasa del período menor','Restamos 1 al factor obtenido.',`i₂ = ${fmt(accumulated)} − 1 ≈ ${fmt(effective)}`);
  }else{
    formula='i₂ = i₁';reason='La tasa ya es efectiva y el período de origen coincide con el destino. No hace falta convertirla ni asignar un caso de cambio de período.';direction='equal';substitution=`i₂ = ${fmt(decimal)}`;
    add('Conservar la tasa','Los períodos son iguales.',substitution);
  }
  add('Expresar el resultado en porcentaje','Multiplicamos la tasa decimal obtenida por 100.',`${id>=5||id===0?'i₂':'i'} (%) = ${fmt(effective)} × 100 ≈ ${fmt(value)} %`);
  return {id,title:titles[id],reason,formula,substitution,direction,variables,steps,value,effective,source:p,target:t};
}
export function conversionLines(solution){return [solution.id?`Caso ${solution.id}: ${solution.title}`:solution.title,solution.reason,`Fórmula: ${solution.formula}`,...solution.variables.map(v=>`${v.symbol} (${v.label}) = ${v.display}`),`Sustitución: ${solution.substitution}`,...solution.steps.map(s=>`${s.title}. ${s.detail} ${s.math}`)];}
