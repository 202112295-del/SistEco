import {rateSentence,periodName} from './learning.js';
export const rate=(value,period=12,cap=1,kind='nominal')=>({rate:value,period,cap,kind});
const eff=(v,p=12)=>rate(v,p,p,'efectiva'), cont=v=>rate(v,12,1,'continua');
const cv=(r,target)=>({mode:'convert',rate:r,target});
const single=(r,solve,present,future,time)=>({mode:'single',rate:r,solve,present,future,time});
const flow=(amount,time,label='',coefficient=0,accrual)=>({amount,time,label,coefficient,...(accrual?{accrual}:{})});
const flows=(r,focal,list,solve='total',segments)=>({mode:'flows',rate:r,focal,flows:list,solve,...(segments?{segments}:{})});
const compare=(options,goal='credit',target=6)=>({mode:'compare',options:options.map((r,i)=>({label:`Propuesta ${i+1}`,rate:r})),goal,target});
const ann=(r,solve,present,payment,count,every)=>({mode:'annuity',rate:r,solve,present,payment,count,every,advance:false});
export const cases=[
 ['Nominal → período de capitalización','Divide la tasa nominal entre las capitalizaciones del período.',cv(rate(18),1),'i = r / m'],
 ['Nominal → efectiva del mismo período','Acumula todos los períodos de capitalización.',cv(rate(18),12),'i = (1 + r/m)^m − 1'],
 ['Nominal → otro período efectivo','Convierte al período que necesitas, incluso si es fraccionario.',cv(rate(18),3),'i = (1 + r·c/p)^(t/c) − 1'],
 ['Capitalización continua','Usa la función exponencial y alinea los tiempos.',cv(cont(24),12),'i = exp(r·t/p) − 1'],
 ['De pequeño a grande','Caso 5 · De izquierda a derecha en la escala de períodos: mensual a anual. Eleva el factor de acumulación.',cv(eff(2,1),12),'i₂ = (1 + i₁)^(t/p) − 1'],
 ['De grande a pequeño','Caso 6 · De derecha a izquierda en la escala de períodos: anual a mensual. Obtén una raíz equivalente.',cv(eff(14),1),'i₂ = (1 + i₁)^(t/p) − 1']
];
export const exercises=[];
function add(group,id,title,data,note=''){exercises.push({id:`${group}-${id}`,group,number:id,title,data,note});}
const C='Clase';
[[12,6,[6,12,3]],[4,3,[3,12,1]]].forEach(([v,c,targets],i)=>targets.forEach((t,j)=>add(C,`${i+1}${'abc'[j]}`,`${v} % anual convertible ${c===6?'semestralmente':'trimestralmente'}: efectiva de ${t} meses`,cv(rate(v,12,c),t))));
[ [3,10,[12,2]], [4,8,[12,6]] ].forEach(([id,v,ts])=>ts.forEach((t,j)=>add(C,`${id}${'ab'[j]}`,`${v} % continua: efectiva de ${t} meses`,cv(cont(v),t))));
[[5,4,6,12],[6,2,3,12],[7,16,12,1],[8,5,12,6],[9,9.27,6,2]].forEach(([id,v,p,t])=>add(C,id,`${v} % efectiva de ${p} meses a ${t} meses`,cv(eff(v,p),t),'Sin capitalización indicada, se interpreta como tasa efectiva.'));
[[10,8,6,1],[11,6,1,1],[12,8,3,6]].forEach(([id,v,c,t])=>add(C,id,`${v} % nominal anual compuesto cada ${c} meses`,cv(rate(v,12,c),t)));
add(C,13,'Cinco alternativas de crédito',compare([rate(11),rate(11,12,3),eff(2,2),rate(5,6,1),cont(11)]));
add(C,14,'Préstamo de 50.000 al 3 % mensual por dos años',single(eff(3,1),'future',50000,1,24));
add(C,'15A','Vivienda · plan A al contado',flows(eff(18),0,[flow(60000,0)]));
add(C,'15B','Vivienda · plan B: anticipo y cuatro pagos',flows(eff(18),0,[flow(20000,0),...[1,2,3,4].map(y=>flow(13000,12*y))]),'Compara los valores presentes de A, B y C. Para el comprador conviene el menor.');
add(C,'15C','Vivienda · plan C: anticipo y pago a seis años',flows(eff(18),0,[flow(30000,0),flow(40000,72)]));
add(C,16,'Gabriela · pago único dentro de cinco años',flows(eff(10),60,[flow(38000,24,'Deuda 1',0,cont(15)),flow(24500,84,'Deuda 2',0,eff(2,1))]),'Se interpreta que ambos capitales generan intereses desde hoy hasta su vencimiento; luego se trasladan al mes 60 al 10 % efectivo anual.');
add(C,17,'Tres deudas · pago único al mes 84',flows(rate(24,12,6),84,[flow(40000,30,'Deuda 1',0,rate(12,12,2)),flow(24000,60,'Deuda 2',0,rate(18,12,4)),flow(35000,120,'Deuda 3',0,eff(15))]),'Los importes son capitales de hoy y se acumulan a su vencimiento con la tasa propia de cada deuda.');
add(C,18,'Tres depósitos · acumulación en el mes 19',flows(eff(1.5,1),19,[flow(50000,0),flow(100000,6),flow(200000,10)]));
add(C,19,'Depósito actual para tres gastos futuros',flows(eff(9,6),0,[flow(150000,5),flow(250000,7),flow(500000,15)]));
add(C,20,'Equipo · tres cuotas decrecientes',flows(eff(3.5,2),0,[flow(-130000,0,'Saldo financiado'),flow(0,3,'Primera cuota X',1),flow(-2500,7,'Segunda cuota X − 2.500',1),flow(-5000,12,'Tercera cuota X − 5.000',1)],'unknown'),'El enunciado es inconsistente: 250.000 − 120.000 = 130.000, aunque dice saldo de 90.000. Se carga 130.000; cambia la primera fila a −90.000 si esa es la intención.');
add(C,21,'Lote de repuestos · hallar precio al contado',flows(eff(5,6),0,[flow(0,0,'Precio menos anticipo',-.8),flow(0,4,'Mitad del precio',.5),flow(7000,9,'Último pago')],'unknown'),'X es el precio al contado. Se interpreta “mitad de su valor” como 50 % del precio total.');
add(C,22,'Almacén · cuotas con tasas por tramos',flows(cont(12),0,[flow(-80000,0,'80 % de un precio de 100.000'),flow(0,4,'Cuota 1',1),flow(-1000,8,'Cuota 2',1),flow(-2000,12,'Cuota 3',1)],'unknown',[{start:0,rate:cont(12)},{start:5,rate:eff(11,6)},{start:8,rate:eff(4,3)}]),'Precio de ejemplo: 100.000. Cambia el primer importe por −0,8 × precio. X es la primera cuota; las otras son X−1.000 y X−2.000. Tramos: [0,5], [5,8] y desde 8 meses.');
const P='Práctica 04';
[6,3,1,12/360].forEach((c,j)=>add(P,`1${'abcd'[j]}`,'8 % nominal anual · efectiva anual',cv(rate(8,12,c),12),c<1?'Capitalización diaria con año comercial de 360 días; puedes elegir 365.':''));
add(P,'2a','Maquinaria · comparar tasas semestrales',compare([rate(9,12,3),eff(3,3),rate(8.8)],'credit',6));
add(P,'2b','Maquinaria · comparar tasas anuales',compare([rate(9,12,3),eff(3,3),rate(8.8)],'credit',12));
add(P,3,'Cinco alternativas de inversión',compare([rate(9),rate(9,12,6),eff(3,4),rate(3.9,6,1),rate(9,12,12/360)],'investment',6));
add(P,4,'Automóvil · valor presente del financiamiento',flows(rate(13,12,3),0,[flow(10000,0),...Array.from({length:12},(_,i)=>flow(770,i+1))]),'Compara el resultado con 18.500 al contado. El menor valor presente es el menor costo.');
add(P,5,'Máquina cortadora · meses mínimos de servicio',ann(eff(30),'count',18600,520,72,1));
add(P,6,'Fondo de bonos · depósito semestral uniforme',flows(rate(12,12,6),126,[...Array.from({length:22},(_,i)=>flow(0,i*6,'Depósito',-1)),...Array.from({length:12},(_,i)=>flow(25000,60+i*6,'Retiro de bonos'))],'unknown'),'Mes 0 = 1/jun/1990. Se incluye depósito inicial: 22 depósitos desde el mes 0 al 126 y 12 retiros desde el mes 60 al 126. Esta interpretación reproduce la respuesta del libro. Sin depósito inicial, elimina la fila del mes 0.');
add(P,7,'Casa de Carolina · valor al contado',flows(rate(12,12,3),0,[flow(17500,0),...Array.from({length:48},(_,i)=>flow(850,(i+1)*3))]));
const R='Resueltos';
[12,3,6,4].forEach((t,i)=>add(R,`1${'abcd'[i]}`,'12 % nominal anual convertible trimestralmente',cv(rate(12,12,3),t)));
[12,3,6].forEach((t,i)=>add(R,`2${'abc'[i]}`,'18 % continua · conversión',cv(cont(18),t)));
add(R,3,'De 600 a 900 · tiempo necesario',single(rate(8,12,3),'time',600,900,12),'El resultado se muestra en meses; divídelo entre 3 para expresarlo en trimestres.');
add(R,4,'Triplicar capital en 15 años · tasa nominal',single(rate(0),'rate',1,3,180),'Se solicita tasa nominal anual con capitalización mensual. La tasa efectiva anual se obtiene cambiando la capitalización a anual.');
add(R,5,'De 4.800 a 6.888 en tres años · tasa nominal',single(rate(0,12,6),'rate',4800,6888,36),'Se usan los tres años del enunciado; el gráfico de los apuntes indica 15 por error.');
add(R,'6a','6 % nominal anual compuesto semestralmente',cv(rate(6,12,6),12));
add(R,'6b','6 % nominal anual compuesto trimestralmente',cv(rate(6,12,3),1));
add(R,7,'Fondo educativo · depósito inicial',single(cont(7),'present',1,24000,180),'Se calcula con precisión completa; el redondeo intermedio del libro puede producir otra cifra.');
add(R,8,'Valor presente de tres pagos',flows(rate(5,12,3),0,[flow(850,24),flow(5500,48),flow(7800,72)]));
add('Ejemplos',1,'200 al 8 % nominal anual compuesto trimestralmente',single(rate(8,12,3),'future',200,1,12));
add('Ejemplos',2,'18 % nominal: mensual frente a semestral',compare([rate(18),rate(18,12,6)],'investment',12));

// Conserva las palabras del material en los ejemplos; son metadatos educativos.
const wordsForGroup={'Clase':'convertible','Práctica 04':'capitalizable','Resueltos':'convertible','Ejemplos':'compuesto'};
function annotateRate(r,word){if(r&&r.kind!=='efectiva')r.word=word;}
for(const exercise of exercises){
 const d=exercise.data;annotateRate(d.rate,wordsForGroup[exercise.group]);
 d.options?.forEach((o,i)=>annotateRate(o.rate,['capitalizable','convertible','compuesto','acumulable','compuesto'][i%5]));
 d.flows?.forEach((f,i)=>annotateRate(f.accrual,i===0?'acumulable':'convertible'));
 d.segments?.forEach(s=>annotateRate(s.rate,'convertible'));
 if(exercise.group==='Clase'&&[10,11,12].includes(Number(exercise.number)))annotateRate(d.rate,'compuesto');
 if(exercise.group==='Resueltos'&&['6a','6b'].includes(String(exercise.number)))annotateRate(d.rate,'compuesto');
 if(d.mode==='convert')exercise.statement=`${rateSentence(d.rate)} Determine la tasa efectiva ${periodName(d.target)} equivalente.`;
 else if(d.mode==='compare')exercise.statement=d.options.map(o=>`${o.label}: ${rateSentence(o.rate)}`).join(' ');
 else if(d.rate&&!(d.mode==='single'&&d.solve==='rate'))exercise.statement=rateSentence(d.rate);
 else exercise.statement='Determine el interés nominal anual con la capitalización indicada.';
}
cases.forEach((item,i)=>annotateRate(item[2].rate,['capitalizable','convertible','acumulable','compuesto'][i%4]));
