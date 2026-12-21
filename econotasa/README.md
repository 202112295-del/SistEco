# EconoTasa · versión 3.0

Aplicación académica de sistemas económicos, en español, preparada para Visual Studio Code. Incluye HTML, CSS adaptable a móvil, JavaScript modular, un servidor Node.js y una base de datos SQLite real para el historial. Proyecto local: no está publicado en internet ni representa a una institución oficial.

## Inicio en Visual Studio Code

1. Instala **Node.js 24 LTS** y Visual Studio Code.
2. Descomprime este proyecto y abre la carpeta `econotasa` con **Archivo → Abrir carpeta**.
3. En **Terminal → Nueva terminal**, ejecuta:

```bash
npm.cmd start
```

4. Abre **http://localhost:3000** en tu navegador.
5. Para detener el servidor, pulsa **Ctrl+C** en la terminal.

En macOS o Linux, usa `npm start`, `npm run dev` y `npm test` sin `.cmd`. En Windows, `npm.cmd` evita el bloqueo de `npm.ps1` por PowerShell. También puedes hacer doble clic en `INICIAR-WINDOWS.cmd`.

No hay paquetes externos: no hace falta `npm install`. La primera ejecución crea automáticamente `data/econotasa.sqlite`. Si Node muestra una advertencia sobre `node:sqlite`, el módulo está disponible en la versión indicada; no sustituye un error de inicio. Comprueba tu versión con `node --version`.

También puedes iniciar con **F5** usando la configuración incluida. Para reinicio automático al editar código:

```bash
npm.cmd run dev
```

No abras `index.html` directamente ni uses solamente Live Server: el historial necesita la API de Node.js.

## Herramientas

- **Tasas de interés:** identifica y muestra únicamente el caso correspondiente a los datos; admite nominal, efectiva y continua. Ofrece períodos anual, semestral, cuatrimestral, trimestral, bimestral, mensual, quincenal y diario.
- **Capital y tiempo:** calcula monto futuro, valor presente, plazo o tasa nominal anual con la capitalización elegida.
- **Equivalencia de pagos:** lleva movimientos a una fecha focal, resuelve una incógnita X, agrega series con gradiente y aplica tasas propias de las deudas o tasas variables por tramos.
- **Cuotas y anualidades:** valor presente, monto acumulado, cuota y número de pagos. Series vencidas o anticipadas y tratamiento de tasa cero.
- **Comparar opciones:** normaliza tasas para elegir el menor costo de crédito o la mayor tasa de inversión.
- **Banco de ejercicios:** 57 ejemplos y apartados editables, basados en las páginas adjuntas. Contiene los 22 ejercicios de clase, los 7 de Práctica 04, los 8 resueltos y ejemplos introductorios, desglosados cuando hay varios apartados.
- **Mi historial:** guardado explícito, recuperación y eliminación de cálculos en SQLite. Exportación CSV e impresión mediante el navegador (incluido guardar como PDF).

## Cómo resolver un ejercicio

Abre **Ejercicios**, busca el número o tema y pulsa **Cargar ejercicio**. La app muestra los datos, calcula el resultado y explica el procedimiento. Cambia cualquier dato y pulsa **Resolver**. Si deseas conservarlo, ponle un nombre y pulsa **Guardar**.

Los resultados se invalidan al editar el formulario para no mostrar una respuesta anterior como si correspondiera a los datos nuevos. No se guardan automáticamente.

### Los seis casos

| Caso | Conversión | Ejemplo cargable |
|---|---|---|
| 1 | Nominal al período de capitalización | 18 % anual mensual → 1,5 % mensual |
| 2 | Nominal a efectiva del mismo período nominal | 18 % anual mensual → 19,561817 % anual |
| 3 | Nominal a otro período efectivo | 18 % anual mensual → 4,567838 % trimestral |
| 4 | Continua a efectiva | 24 % continua anual → 27,124915 % anual |
| 5 | Efectiva de período menor a mayor | 2 % mensual → 26,824179 % anual |
| 6 | Efectiva de período mayor a menor | 14 % anual → 1,097885 % mensual |

Para las fórmulas generales, `p` es la duración del período de la tasa, `c` la de capitalización y `t` la del destino. Se expresan en meses. `r` e `i` son tasas decimales:

- Nominal: `i_destino = (1 + r*c/p)^(t/c) - 1`.
- Efectiva: `i_destino = (1 + i_origen)^(t/p) - 1`.
- Continua: `i_destino = exp(r*t/p) - 1`.
- Se normaliza el crecimiento al logaritmo mensual `λ`: nominal `ln(1+r*c/p)/c`, efectiva `ln(1+i)/p`, continua `r/p`.
- Monto: `F = P*exp(λ*t)`. Descuento: `P = F/exp(λ*t)`.
- Plazo: `t = ln(F/P)/λ`.
- Tasa nominal anual desconocida: `j = (12/c)*[(F/P)^(c/t)-1]`.

La implementación usa `Math.log1p` y `Math.expm1` para evitar pérdida innecesaria de precisión cerca de tasa cero.

### Pagos en una misma fecha

Cada fila se interpreta como `(importe + coeficiente*X)` en su mes. En modo **Sumar**, los coeficientes no se usan. En modo **Resolver ecuación**, se impone que la suma de valores equivalentes sea cero.

Ejemplo: saldo financiado de 130.000 y tres cuotas X, X−2.500 y X−5.000:

| Importe | Mes | Coeficiente X |
|---:|---:|---:|
| -130000 | 0 | 0 |
| 0 | 3 | 1 |
| -2500 | 7 | 1 |
| -5000 | 12 | 1 |

El resultado X es la primera cuota. Las demás se obtienen restando los importes indicados. La tabla de resultados muestra cada movimiento trasladado a la fecha focal, no solo su importe en la fecha original.

**Intereses propios de la deuda:** activa la casilla únicamente cuando el importe representa un capital en el mes 0 que aún debe generar intereses hasta el vencimiento. Si ya es el valor a pagar al vencimiento, deja la casilla desactivada.

**Tasas por tramos:** comienza en el mes 0. Cada tasa rige hasta el inicio de la siguiente. El último tramo continúa sin límite. Si hay tramos, estos sustituyen la tasa principal para trasladar los flujos a la fecha focal.

**Series:** permite añadir hasta 200 movimientos por vez, con primer mes, intervalo, cuota inicial, incremento o disminución constante y coeficiente de X. Se admiten hasta 500 movimientos por cálculo.

## Interpretaciones y correcciones de los apuntes

- El ejercicio de clase 20 dice 250.000 de precio, 120.000 de anticipo y 90.000 de saldo. El saldo aritmético es 130.000. Se precarga 130.000 y se indica cómo usar 90.000.
- En clase 16 y 17 se acumulan los capitales desde hoy hasta el vencimiento con sus tasas particulares y después se trasladan a la fecha focal con la tasa de rendimiento. Los resultados con precisión completa son aproximadamente 175.128,23 y 311.528,88. No se fuerzan las cifras impresas del libro (175.099,55 y 312.005,85), que no coinciden bajo esta interpretación y sin redondeos intermedios.
- En clase 22 el precio no está especificado. Se utiliza 100.000 como valor editable y se financia el 80 %. Cambia la primera fila a `−0,8*precio`, calculando ese importe antes de ingresarlo. X es la primera cuota.
- Práctica 04, ejercicio 6: para reproducir el resultado del libro se incluyen 22 depósitos semestrales desde el día inicial (mes 0) hasta el mes 126, y 12 retiros desde el mes 60 hasta el mes 126. Resultado: 9.719,434656…; sin depósito inicial sería 10.545,630793… . Elimina la fila del mes 0 para esa alternativa.
- En el resuelto 5 se usan tres años según el enunciado, aunque el gráfico indica 15.
- En el resuelto 7 se obtiene `24000*exp(-0,07*15) = 8.398,505979…`; no se copia el resultado impreso de 8.339,47.
- En el resuelto 3, `8 % / 4 = 2 %` trimestral; los apuntes muestran una división tipográfica incorrecta. Se informa el plazo en meses.
- Las tasas sin frecuencia de capitalización se consideran efectivas, siguiendo la convención del material.
- Los planes A, B y C de clase 15 se cargan por separado. Compara sus valores presentes: el menor favorece al comprador.

## Unidades y límites

- Todos los tiempos internos y fechas focales están en **meses desde hoy**. En Capital y tiempo puedes introducir años, semestres o trimestres.
- Los períodos fraccionarios usan equivalencia compuesta, no interés simple entre fechas.
- Base diaria: 360 o 365 días por año. No es un calendario de fechas reales ni una convención Actual/Actual.
- La selección USD, BOB o EUR cambia **solo el formato**. Todos los movimientos deben estar previamente en una misma moneda. No hay tipos de cambio.
- Se usa precisión numérica de JavaScript; redondeo de dinero a dos decimales solo para presentación. No es un libro contable con redondeo contractual por cada cuota.
- Comparaciones sin impuestos, comisiones, seguros ni inflación.
- No interpreta automáticamente enunciados nuevos ni fotografías. El usuario elige herramienta e introduce datos; los ejercicios incluidos están precargados.
- El número de cuotas es entero salvo al resolver el plazo teórico; en ese caso también se muestra el mínimo entero.

## Estructura

```text
econotasa/
  public/
    index.html       Interfaz en español
    styles.css       Diseño adaptable e impresión
    app.js           Formularios, resultados y llamadas a API
    engine.js        Capitales, series, ecuaciones y comparaciones
    rates.js         Clasificación y procedimiento de los seis casos
    solution-view.js Presentación de un solo caso con su fórmula
    presets.js       Seis casos y 57 ejemplos/apartados
    learning.js      Terminología, enunciados y dirección de los casos
  server.js          API HTTP y SQLite
  schema.sql         Definición de la tabla
  data/              Base creada automáticamente
  test/              Pruebas matemáticas y de API
  .vscode/           Configuración de ejecución
  INICIAR-WINDOWS.cmd Inicio directo en Windows
  RESULTADOS.md      Valores de referencia de los ejemplos
  README.md
  package.json
```

## Base de datos y API

`data/econotasa.sqlite` es la base local. La tabla `calculos` guarda el nombre, las entradas en JSON, el resultado recalculado por el servidor y la fecha UTC. El historial muestra los últimos 100 registros; no elimina registros antiguos automáticamente.

| Método | Ruta | Función |
|---|---|---|
| POST | `/api/calculate` | Valida y calcula una entrada |
| GET | `/api/history` | Lista los últimos 100 cálculos |
| POST | `/api/history` | Recibe `{name, input}`, recalcula y guarda |
| DELETE | `/api/history/:id` | Elimina un cálculo |

No se usa `eval`, SQL concatenado ni ejecución de fórmulas del usuario. Las consultas SQLite son parametrizadas. Hay límites de tamaño y validación de origen para escrituras, además de políticas de contenido y rutas estáticas permitidas.

La app escucha solo en `127.0.0.1`. No tiene usuarios, contraseñas ni separación entre usuarios del mismo equipo: está diseñada para uso local. Para una publicación pública se necesita un despliegue adicional, HTTPS, autenticación, autorización por usuario y una estrategia de base de datos; no debe exponerse directamente como servicio multiusuario.

Para hacer una copia de seguridad, detén el servidor y copia la carpeta `data`. Para restaurar, detén el servidor y reemplaza esa carpeta por la copia. El código no contiene secretos ni servicios externos.

## Pruebas

```bash
npm.cmd test
```

30 pruebas verifican los seis casos, los 57 ejemplos, equivalencia en ambas direcciones, tasas cero, anualidades anticipadas, cuotas desconocidas, tasas por tramos, datos inválidos, persistencia SQLite tras reiniciar y operaciones de API. Las pruebas crean una base temporal y la eliminan al terminar.

Comprobado con Node.js 24.22.1. La vista previa del entorno de creación no estuvo disponible: no se realizó verificación visual automatizada en navegador. El diseño incluye estilos para escritorio y móvil; conviene revisarlo en tu navegador al abrirlo.

## Personalización

- Nombre y textos generales: `public/index.html` y `public/app.js`.
- Colores: variables al comienzo de `public/styles.css`.
- Nuevos ejercicios: `public/presets.js`.
- Nuevas reglas: `public/rates.js` y `public/engine.js`, con pruebas en `test/`.
- Puerto: variable de entorno `PORT` (por defecto 3000).
- Archivo SQLite: variable de entorno `DB_PATH` (por defecto `data/econotasa.sqlite`).

Base técnica consultada: documentación oficial de Node.js para SQLite, https://nodejs.org/download/release/v24.9.0/docs/api/sqlite.html . El contenido matemático parte de las páginas proporcionadas por el usuario; las imágenes del libro no se redistribuyen dentro del proyecto.


## Cambios de la versión 3.0

La interfaz se centra en introducir datos y resolver. Se retiraron la galería de casos, los gráficos de tasas de otros períodos, el glosario general, los paneles decorativos y los letreros de tecnología y versión. Las demás herramientas siguen disponibles en «Más cálculos».

Al cargar un ejercicio o cambiar sus datos, la app identifica el caso a partir del tipo de tasa, el período de origen, la capitalización y el destino. El usuario no tiene que elegir el número de caso. Solo se muestra el caso aplicable; no se listan los otros cinco.

Al pulsar «Resolver» se muestra:

1. Caso identificado y motivo de la clasificación.
2. Datos con símbolos y unidades.
3. Fórmula particular del caso.
4. Sustitución con los valores introducidos.
5. Operaciones explicadas y valores intermedios.
6. Tasa efectiva final del período solicitado.

El caso 5 conserva la dirección pequeño a grande (izquierda a derecha) y el 6 grande a pequeño (derecha a izquierda). Si origen y destino son iguales y la tasa ya es efectiva, se explica que no hay conversión; no se etiqueta falsamente como caso 5.

Si un ejercicio tiene varias alternativas o varias tasas, cada una tiene su propio procedimiento. El selector «Ver procedimiento de» muestra una sola conversión a la vez, correspondiente a esa alternativa o tasa.

### Fórmulas particulares

Esta tabla es documentación del código. La interfaz muestra únicamente su fórmula aplicable.

| Caso | Fórmula | Relación de períodos |
|---|---|---|
| 1 | `i = r/m` | `m = p/c`; destino = capitalización |
| 2 | `i = (1+r/m)^m - 1` | `m = p/c`; destino = período nominal |
| 3 | `i = (1+r/m)^n - 1` | `m = p/c`, `n = t/c`; otro destino |
| 4 | `i = exp(r*t/p) - 1` | Nominal continua ajustada al destino |
| 5 | `i₂ = (1+i₁)^m - 1` | `m = t/p > 1`; pequeño a grande |
| 6 | `i₂ = raíz_m(1+i₁) - 1` | `m = p/t > 1`; grande a pequeño |

### Cómo funcionan las funciones principales

- `readForm()` reúne y normaliza los datos del formulario.
- `caseNumber()` valida el tipo de tasa y los períodos antes de clasificar. Devuelve 1–6, o 0 internamente cuando la tasa efectiva ya corresponde al destino; ese cero no se presenta como un séptimo caso.
- `solveConversion()` construye los datos, la fórmula, la sustitución, cada operación explicada y el resultado para un único caso.
- `equivalent()` calcula el factor equivalente mediante logaritmos y exponenciales numéricamente estables. Es una implementación equivalente de las fórmulas de la tabla y evita redondear cada operación.
- `calculate()` aplica la conversión al tipo de ejercicio (tasa, capital, serie, ecuación o comparación). Las anualidades explican solamente la fórmula de la incógnita solicitada.
- `renderConversion()` dibuja un solo procedimiento. Las fórmulas usan MathML, sin bibliotecas ni servicios externos.
- `run()` solicita al servidor la resolución validada y presenta la respuesta. Al editar se retira el resultado anterior.

Los cálculos guardados de versiones anteriores se vuelven a resolver al abrirlos para usar la nueva presentación. No se modifica ni se elimina la base de datos existente.

### Actualizar sin perder el historial

Detén el servidor, reemplaza los archivos del proyecto y conserva tu carpeta `data`. No cambió el esquema SQLite. Reinicia con `npm.cmd start` en Windows o `INICIAR-WINDOWS.cmd`; después recarga el navegador con Ctrl+F5.

La vista previa del entorno de edición no estuvo disponible. Se verificaron los cálculos, la API, la persistencia y el HTML generado de cada procedimiento. La comprobación visual en navegador permanece pendiente.
