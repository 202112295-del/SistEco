import {number,positive,finite,logRate,equivalent,factor,solveConversion,conversionLines,fmt} from './rates.js';
export {number,logRate,equivalent,factor,caseNumber,solveConversion} from './rates.js';
export function growth(segments,a,b){if(a===b)return 1;const lo=Math.min(a,b),hi=Math.max(a,b);let cursor=lo,log=0;
 const sorted=[...segments].sort((x,y)=>x.start-y.start);
 for(let j=0;j<sorted.length;j++){const s=sorted[j],start=number(s.start,'Inicio del tramo'),end=j+1<sorted.length?number(sorted[j+1].start):Infinity;if(j&&start===Number(sorted[j-1].start))throw Error('Dos tramos no pueden empezar en el mismo mes.');const left=Math.max(lo,start),right=Math.min(hi,end);if(right>left){if(left>cursor+1e-9)throw Error('Los tramos no cubren todas las fechas.');log+=logRate(s.rate)*(right-left);cursor=right;}}
 if(cursor<hi)throw Error('Los tramos deben cubrir todas las fechas; comienza en el mes 0 o antes.');return finite(Math.exp(log*(b>a?1:-1)));}
export function calculate(d){let value,unit='money',steps=[],rows=[],title='Resultado',conversion=null,conversions=[];const r=d.rate;
 if(d.mode==='convert'){conversion=solveConversion(r,d.target);value=conversion.value;unit='percent';title='Tasa efectiva';steps=conversionLines(conversion);}
 else if(d.mode==='single'){const P=positive(d.present,'Capital inicial'),F=positive(d.future,'Monto final'),t=number(d.time,'Plazo');if(t<0)throw Error('El plazo no puede ser negativo.');const L=logRate(r);title={future:'Monto futuro',present:'Valor presente',time:'Tiempo necesario',rate:'Tasa nominal anual equivalente'}[d.solve];
 if(d.solve==='future'){value=P*factor(r,t);rows=[{label:'Capital inicial',value:P},{label:'Interés generado',value:value-P}];}
 else if(d.solve==='present'){value=F/factor(r,t);}
 else if(d.solve==='time'){if(Math.abs(L)<1e-15)throw Error('Con tasa cero no existe un plazo único.');value=Math.log(F/P)/L;if(value<0)throw Error('La meta no se alcanza en un plazo positivo con esta tasa.');unit='months';}
 else if(d.solve==='rate'){if(t<=0)throw Error('El plazo debe ser positivo.');const c=positive(r.cap,'Capitalización');value=100*(12/c)*Math.expm1(Math.log(F/P)*c/t);unit='percent';steps=['j anual = (12/c) × [(F/P)^(c/t) − 1]',`F/P = ${F/P}; c = ${c} meses; t = ${t} meses.`];}
 else throw Error('Incógnita desconocida.');
 if(d.solve!=='rate'){
   const base=r.kind==='nominal'?Number(r.cap):Number(r.period),solution=solveConversion(r,base),i=solution.effective,periods=t/base;
   conversions=[{label:'Tasa para el cálculo',solution}];
   if(d.solve==='future')steps=['F = P × (1 + i)^n',`n = ${fmt(t)} / ${fmt(base)} = ${fmt(periods)} períodos.`,`F = ${fmt(P)} × (1 + ${fmt(i)})^${fmt(periods)} ≈ ${fmt(value)}.`,`Interés = F − P ≈ ${fmt(value-P)}.`];
   else if(d.solve==='present')steps=['P = F / (1 + i)^n',`n = ${fmt(t)} / ${fmt(base)} = ${fmt(periods)} períodos.`,`P = ${fmt(F)} / (1 + ${fmt(i)})^${fmt(periods)} ≈ ${fmt(value)}.`];
   else steps=['n = ln(F/P) / ln(1 + i)',`n = ln(${fmt(F)}/${fmt(P)}) / ln(1 + ${fmt(i)}) ≈ ${fmt(value/base)} períodos.`,`t = n × ${fmt(base)} ≈ ${fmt(value)} meses.`];
 }else steps.push(`j anual ≈ ${fmt(value)} %. La tasa desconocida se despeja de la relación entre el capital y el monto.`);
 }
 else if(d.mode==='annuity'){const every=positive(d.every,'Intervalo de pago'),i=equivalent(r,every),A=positive(d.payment,'Cuota'),P=number(d.present,'Valor presente'),count=positive(d.count,'Número de pagos');if(d.solve!=='count'&&!Number.isInteger(count))throw Error('El número de pagos debe ser entero.');const advance=d.advance?1+i:1;const pvFactor=Math.abs(i)<1e-12?count:-Math.expm1(-count*Math.log1p(i))/i;const fvFactor=Math.abs(i)<1e-12?count:Math.expm1(count*Math.log1p(i))/i;title='Serie de pagos iguales';
 if(d.solve==='present')value=A*pvFactor*advance;
 else if(d.solve==='future')value=A*fvFactor*advance;
 else if(d.solve==='payment'){if(P<=0)throw Error('El valor presente debe ser positivo.');value=P/(pvFactor*advance);}
 else if(d.solve==='count'){if(P<=0)throw Error('El valor presente debe ser positivo.');if(Math.abs(i)<1e-12)value=P/A;else{const inside=1-P*i/(A*advance);if(inside<=0)throw Error('La cuota no cubre el interés: no hay un plazo finito.');value=-Math.log(inside)/Math.log1p(i);}unit='payments';rows=[{label:'Pagos completos mínimos',value:Math.ceil(value),unit:'payments'},{label:'Plazo mínimo (meses)',value:Math.ceil(value)*every,unit:'months'}];}
 else throw Error('Incógnita desconocida.');
 conversions=[{label:'Tasa efectiva por intervalo de pago',solution:solveConversion(r,every)}];
 const timing=d.advance?' × (1+i)':'', numericTiming=d.advance?` × (1 + ${fmt(i)})`:'';
 const formulas={present:`P = A × [1 − (1+i)^(−n)] / i${timing}`,future:`F = A × [(1+i)^n − 1] / i${timing}`,payment:`A = P / {[(1 − (1+i)^(−n)) / i]${timing}}`,count:`n = −ln[1 − P·i / (A${timing})] / ln(1+i)`};
 const substitutions={present:`P = ${fmt(A)} × [1 − (1 + ${fmt(i)})^(−${fmt(count)})] / ${fmt(i)}${numericTiming}`,future:`F = ${fmt(A)} × [(1 + ${fmt(i)})^${fmt(count)} − 1] / ${fmt(i)}${numericTiming}`,payment:`A = ${fmt(P)} / (${fmt(pvFactor)}${numericTiming})`,count:`n = −ln[1 − ${fmt(P)} × ${fmt(i)} / (${fmt(A)}${numericTiming})] / ln(1 + ${fmt(i)})`};
 if(Math.abs(i)<1e-12){const zero={present:['P = A × n',`P = ${fmt(A)} × ${fmt(count)}`],future:['F = A × n',`F = ${fmt(A)} × ${fmt(count)}`],payment:['A = P / n',`A = ${fmt(P)} / ${fmt(count)}`],count:['n = P / A',`n = ${fmt(P)} / ${fmt(A)}`]};steps=[zero[d.solve][0],'La tasa es cero: los pagos no generan interés.',`${zero[d.solve][1]} ≈ ${fmt(value)}.`];}
 else steps=[formulas[d.solve],`i = ${fmt(i)} por cada ${fmt(every)} meses.`,`${substitutions[d.solve]} ≈ ${fmt(value)}.`,d.advance?'Pagos anticipados: se multiplica el factor de la serie por (1+i).':'Pagos vencidos: el primero ocurre al final del primer intervalo.'];
 }
 else if(d.mode==='flows'){if(!Array.isArray(d.flows)||!d.flows.length||d.flows.length>500)throw Error('Añade entre 1 y 500 movimientos.');const focal=number(d.focal,'Fecha focal');if(focal<0)throw Error('La fecha focal no puede ser negativa.');const segments=d.segments?.length?d.segments:[{start:0,rate:r}];let known=0,coef=0;
 rows=d.flows.map((f,index)=>{const time=number(f.time,'Fecha del movimiento');if(time<0)throw Error('Las fechas deben ser positivas o cero.');const k=number(f.coefficient??0),a=number(f.amount,'Importe');const acc=f.accrual?factor(f.accrual,time):1;const g=growth(segments,time,focal)*acc;known+=a*g;coef+=k*g;return{label:f.label||`Movimiento ${index+1}`,time,amount:a,coefficient:k,factor:g,value:a*g,unit:'money'};});
 if(d.solve==='unknown'){if(Math.abs(coef)<1e-12)throw Error('Añade un coeficiente de X distinto de cero; la ecuación no tiene una incógnita única.');value=-known/coef;title='Valor de X';steps=['Σ (importe + coeficiente × X) × factor = 0',`Parte conocida = ${known}; coeficiente total de X = ${coef}.`,`X = −(${known}) / (${coef})`];rows=rows.map(row=>({...row,value:(row.amount+row.coefficient*value)*row.factor}));}
 else{value=known;title=`Monto equivalente en el mes ${focal}`;steps=['V(fecha focal) = Σ importeₖ × factor(fechaₖ → fecha focal)',`Fecha focal: mes ${focal}.`, 'Fechas posteriores se descuentan; fechas anteriores se capitalizan.'];}
 conversions=segments.map((s,index)=>({label:segments.length===1?'Tasa de equivalencia mensual':`Tramo ${index+1}: desde el mes ${s.start}`,solution:solveConversion(s.rate,1)}));
 d.flows.forEach((f,index)=>{if(f.accrual)conversions.push({label:`Interés propio: ${f.label||'deuda '+(index+1)}`,solution:solveConversion(f.accrual,1)});});
 steps.push('Con i mensual, el factor entre dos fechas es (1+i)^(mes destino − mes origen). En tasas por tramos se multiplican los factores de cada tramo.');
 if(d.flows.some(f=>f.accrual))steps.push('Cuando una deuda tiene tasa propia, primero se acumula su capital hasta el vencimiento y luego se traslada a la fecha focal.');
 steps.push(`Resultado ≈ ${fmt(value)}. Los factores y valores de cada movimiento se muestran en la tabla.`);}
 else if(d.mode==='compare'){if(!d.options?.length||d.options.length>30)throw Error('Añade entre 1 y 30 opciones.');const target=positive(d.target,'Período común');conversions=d.options.map((o,i)=>({label:o.label||`Opción ${i+1}`,solution:solveConversion(o.rate,target)}));rows=conversions.map(c=>({label:c.label,value:c.solution.value,unit:'percent'}));rows.sort((a,b)=>d.goal==='investment'?b.value-a.value:a.value-b.value);value=rows[0].value;unit='percent';title=`Mejor opción: ${rows[0].label}`;steps=[`Todas las tasas se convierten a efectivas de ${target} meses.`,d.goal==='investment'?'Se elige la mayor tasa para inversión.':'Se elige la menor tasa para crédito.','Comparación matemática sin comisiones ni impuestos.'];}
 else throw Error('Herramienta desconocida.');finite(value);rows.forEach(row=>finite(row.value));return{title,value,unit,steps,rows,conversion,conversions};}
