// Lenguaje de los enunciados. La palabra no cambia la fórmula ni la tasa.
import {solveConversion} from './rates.js';
export const terms=['convertible','acumulable','capitalizable','compuesto'];
export function periodName(months){const names={12:'anual',6:'semestral',4:'cuatrimestral',3:'trimestral',2:'bimestral',1:'mensual',0.5:'quincenal'};return names[Number(months)]||`de ${Number(months).toLocaleString('es-BO')} meses`;}
export function frequency(months){const names={12:'anualmente',6:'semestralmente',4:'cuatrimestralmente',3:'trimestralmente',2:'bimestralmente',1:'mensualmente',0.5:'quincenalmente'};if(Math.abs(months-12/360)<1e-9)return 'diariamente (base 360)';if(Math.abs(months-12/365)<1e-9)return 'diariamente (base 365)';return names[Number(months)]||`cada ${months} meses`;}
export function rateSentence(r){const value=Number(r.rate).toLocaleString('es-BO',{maximumFractionDigits:8});if(r.kind==='efectiva')return `Tasa efectiva ${periodName(r.period)} del ${value} %.`;const term=terms.includes(r.word)?r.word:'capitalizable';return `Interés nominal ${periodName(r.period)} del ${value} %, ${term} ${r.kind==='continua'?'continuamente':frequency(r.cap)}.`;}
export function caseGuide(r,target){const s=solveConversion(r,target);return {number:s.id,title:s.title,direction:s.direction,text:s.reason};}
export const terminology=[
 ['Convertible','Indica la frecuencia con la que se aplica la capitalización.','12 % nominal anual convertible semestralmente.'],
 ['Acumulable','En estos apuntes indica la frecuencia de acumulación de intereses.','3,9 % nominal semestral acumulable mensualmente.'],
 ['Capitalizable','Expresa cuándo se incorporan intereses al capital.','18 % nominal anual capitalizable mensualmente.'],
 ['Compuesto','Indica interés sobre el capital y los intereses acumulados.','8 % nominal anual compuesto trimestralmente.']
];
