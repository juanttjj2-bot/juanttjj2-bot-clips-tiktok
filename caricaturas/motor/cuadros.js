// node cuadros.js CARPETA TIEMPOS.json SALIDA i0 i1 [paso]  -> guarda los fotogramas [i0,i1)
const fs = require('fs'), path = require('path'), T = JSON.parse(fs.readFileSync(process.argv[3]))
process.env.FORMATO = T.formato
const K = require('./motor.js')
const [carpeta, tj, out, a, b, paso = 1] = process.argv.slice(2)
const cuadro = require(path.resolve(carpeta, 'escena.js'))
for (let i = +a; i < Math.min(+b, Math.round(T.total * K.FPS)); i += +paso) { K.M.t = i / K.FPS; cuadro(T); fs.writeFileSync(path.join(out, String(i).padStart(5, '0') + '.jpg'), K.lienzo.toBuffer('image/jpeg', 94)) }
