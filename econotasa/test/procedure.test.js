import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate,solveConversion,caseNumber} from '../public/engine.js';
import {renderConversion} from '../public/solution-view.js';
import {cases,exercises,rate} from '../public/presets.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10*Math.max(1,Math.abs(b)),`${a} ≠ ${b}`);
const variable=(s,symbol)=>s.variables.find(v=>v.symbol===symbol)?.value;

test('Cada caso tiene su fórmula y se muestra sin los otros cinco',()=>{
 const formulas=['i = r / m','i = (1 + r/m)^m − 1','i = (1 + r/m)^n − 1','i = e^(r·t/p) − 1','i₂ = (1 + i₁)^m − 1','i₂ = (1 + i₁)^(1/m) − 1'];
 for(const [i,c] of cases.entries()){
  const r=calculate(c[2]),html=renderConversion(r.conversion);
  assert.equal(r.conversion.id,i+1);assert.equal(r.conversion.formula,formulas[i]);assert.equal(r.rows.length,0);
  assert.equal([...html.matchAll(/data-active-case="/g)].length,1);
  assert.equal([...html.matchAll(/<math /g)].length,1);
  assert.match(html,new RegExp(`Caso ${i+1}`));
  for(let j=1;j<=6;j++)if(j!==i+1)assert.doesNotMatch(html,new RegExp(`Caso ${j}`));
  assert.match(html,/Datos y unidades/);assert.match(html,/Sustitución/);assert.match(html,/Procedimiento/);
 }
});
test('Caso 1: sustituye r/m y no aplica potencia ni resta uno',()=>{
 const s=solveConversion(rate(12,12,6),6);assert.equal(s.id,1);assert.equal(variable(s,'m'),2);near(s.value,6);assert.equal(s.substitution,'i = 0,12 / 2');assert.ok(s.steps.every(step=>!step.math.includes('^')&&!step.math.includes('− 1')));
});
test('Caso 2: base diaria conserva m = 360',()=>{const s=solveConversion(rate(8,12,12/360),12);assert.equal(s.id,2);near(variable(s,'m'),360);near(s.value,((1+.08/360)**360-1)*100);});
test('Caso 3: diferencia m de n y admite capitalizaciones fraccionarias',()=>{
 const s=solveConversion(rate(4,3,1),12);assert.equal(s.id,3);assert.equal(variable(s,'m'),3);assert.equal(variable(s,'n'),12);near(s.value,((1+.04/3)**12-1)*100);
 const partial=solveConversion(rate(12,12,6),3);assert.equal(partial.id,3);assert.equal(variable(partial,'n'),.5);near(partial.value,(Math.sqrt(1.06)-1)*100);
});
test('Caso 4: ajusta la tasa continua al trimestre antes de exponenciar',()=>{
 const s=solveConversion(rate(24,12,1,'continua'),3);assert.equal(s.id,4);near(s.value,(Math.exp(.06)-1)*100);assert.match(s.substitution,/0,24 × 3\/12/);assert.ok(s.steps.some(step=>step.math.includes('e^0,06')));
});
test('Casos 5 y 6 usan razones inversas y reconstruyen el mismo factor',()=>{
 const up=solveConversion(rate(2,1,1,'efectiva'),12);assert.equal(variable(up,'m'),12);assert.equal(up.direction,'right');
 const down=solveConversion(rate(up.value,12,12,'efectiva'),1);assert.equal(variable(down,'m'),12);assert.equal(down.direction,'left');near(down.value,2);assert.match(renderConversion(down),/<mroot>/);assert.doesNotMatch(renderConversion(up),/<mroot>/);
});
test('La igualdad de períodos no se presenta falsamente como caso 5',()=>{
 const s=solveConversion(rate(9,6,6,'efectiva'),6);assert.equal(caseNumber(rate(9,6,6,'efectiva'),6),0);near(s.value,9);const html=renderConversion(s);assert.match(html,/Mismo período/);assert.doesNotMatch(html,/Caso [0-6]/);
});
test('No se identifica un caso usando datos inválidos',()=>{
 assert.throws(()=>solveConversion(rate(12,12,6),0));assert.throws(()=>solveConversion(rate('',12,1),12));assert.throws(()=>caseNumber(rate(12,1,12),1));assert.throws(()=>caseNumber(rate(1,12,1,'inexistente'),12));
});
test('Los ejercicios de tasas retornan un único procedimiento correspondiente',()=>{
 for(const ex of exercises.filter(e=>e.data.mode==='convert')){const r=calculate(ex.data);assert.equal(r.conversions.length,0);assert.ok(r.conversion.steps.length>=3);assert.ok(Number.isFinite(r.conversion.value));assert.equal(r.conversion.target,ex.data.target);assert.equal([...renderConversion(r.conversion).matchAll(/data-active-case=/g)].length,1);}
});
test('Las anualidades explican solo la fórmula de la incógnita solicitada',()=>{
 const base={mode:'annuity',rate:rate(2,1,1,'efectiva'),present:1000,payment:100,count:12,every:1};
 const p=calculate({...base,solve:'present'}),f=calculate({...base,solve:'future'});
 assert.match(p.steps[0],/^P =/);assert.ok(p.steps.every(step=>!step.startsWith('F =')));assert.match(f.steps[0],/^F =/);assert.ok(f.steps.every(step=>!step.startsWith('P =')));near(p.value*(1.02**12),f.value);
});
test('Las opciones muestran su propia conversión al período común',()=>{
 const d={mode:'compare',goal:'credit',target:6,options:[{label:'A',rate:rate(12,12,6)},{label:'B',rate:rate(12,12,1,'continua')},{label:'C',rate:rate(1,1,1,'efectiva')}]};const r=calculate(d);assert.deepEqual(r.conversions.map(c=>c.solution.id),[1,4,5]);assert.ok(r.conversions.every(c=>c.solution.target===6));
});
