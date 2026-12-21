// Renderizado sin acceso al DOM: se usa tanto en la app como en las pruebas de presentación.
import {periodName} from './learning.js';
export const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=escapeHTML;
export function formulaMarkup(s){
  const frac='<mfrac><mi>r</mi><mi>m</mi></mfrac>',base=`<mrow><mo>(</mo><mn>1</mn><mo>+</mo>${frac}<mo>)</mo></mrow>`,ibase='<mrow><mo>(</mo><mn>1</mn><mo>+</mo><msub><mi>i</mi><mn>1</mn></msub><mo>)</mo></mrow>';
  const formulas={
    0:'<msub><mi>i</mi><mn>2</mn></msub><mo>=</mo><msub><mi>i</mi><mn>1</mn></msub>',
    1:`<mi>i</mi><mo>=</mo>${frac}`,
    2:`<mi>i</mi><mo>=</mo><msup>${base}<mi>m</mi></msup><mo>−</mo><mn>1</mn>`,
    3:`<mi>i</mi><mo>=</mo><msup>${base}<mi>n</mi></msup><mo>−</mo><mn>1</mn>`,
    4:'<mi>i</mi><mo>=</mo><msup><mi>e</mi><mfrac><mrow><mi>r</mi><mo>·</mo><mi>t</mi></mrow><mi>p</mi></mfrac></msup><mo>−</mo><mn>1</mn>',
    5:`<msub><mi>i</mi><mn>2</mn></msub><mo>=</mo><msup>${ibase}<mi>m</mi></msup><mo>−</mo><mn>1</mn>`,
    6:`<msub><mi>i</mi><mn>2</mn></msub><mo>=</mo><mroot><mrow><mn>1</mn><mo>+</mo><msub><mi>i</mi><mn>1</mn></msub></mrow><mi>m</mi></mroot><mo>−</mo><mn>1</mn>`
  };
  return `<div class="case-formula" data-formula="${e(s.formula)}"><math xmlns="http://www.w3.org/1998/Math/MathML" display="block" aria-label="${e(s.formula)}"><mrow>${formulas[s.id]}</mrow></math></div>`;
}
function direction(s){if(!['left','right'].includes(s.direction))return '';const left=s.direction==='left',small=Math.min(s.source,s.target),large=Math.max(s.source,s.target);return `<div class="period-direction"><span>${e(periodName(small))}<small>${left?'Destino':'Origen'}</small></span><b aria-label="${left?'De derecha a izquierda':'De izquierda a derecha'}">${left?'←':'→'}</b><span>${e(periodName(large))}<small>${left?'Origen':'Destino'}</small></span></div>`;}
export function renderConversion(s,{compact=false}={}){
  const title=s.id?`Caso ${s.id} · ${s.title}`:s.title;
  return `<section class="card case-solution" data-active-case="${s.id}"><h2>${e(title)}</h2><p class="case-reason">${e(s.reason)}</p>${direction(s)}${compact?formulaMarkup(s):`<h3>Datos y unidades</h3><dl class="case-data">${s.variables.map(v=>`<div><dt><b>${e(v.symbol)}</b> ${e(v.label)}</dt><dd>${e(v.display)}</dd></div>`).join('')}</dl><h3>Fórmula</h3>${formulaMarkup(s)}<div class="substitution"><span>Sustitución</span><p>${e(s.substitution)}</p></div><h3>Procedimiento</h3><ol class="calculation-steps">${s.steps.map(step=>`<li><strong>${e(step.title)}</strong><p>${e(step.detail)}</p><div class="math-step">${e(step.math)}</div></li>`).join('')}</ol><div class="rate-answer"><span>Tasa efectiva ${e(periodName(s.target))}</span><strong>${new Intl.NumberFormat('es-BO',{minimumFractionDigits:2,maximumFractionDigits:6}).format(s.value)} %</strong></div>`}</section>`;
}
