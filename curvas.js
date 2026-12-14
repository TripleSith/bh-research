/* Data exchange for numerical simulations, separate from the observation loader. */
(()=>{
'use strict'
const input=document.getElementById('bh-sim'),msg=document.getElementById('bh-message')
const decimal=x=>typeof x==='string'&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?$/.test(x.trim())&&Number.isFinite(+x)
let pending=0
document.getElementById('remove').addEventListener('click',()=>{pending++;msg.textContent='';input.value=''})
document.getElementById('upload').addEventListener('change',()=>{pending++;msg.textContent='';input.value=''})
input.onchange=async()=>{
 const f=input.files[0]
 if(!f)return
 bhRead++
 const number=++pending
 try{
   if(f.size>48000000)throw Error('El archivo supera 48 MB. Acortá la ventana en el simulador.')
   const text=await f.text()
   if(pending!==number)return
   const lines=text.trim().split(/\r?\n/)
   const header=lines.shift().split(',').map(x=>x.trim())
   const [it,ig,ir,kind]=['day','g_AB','r_AB','kind'].map(x=>header.indexOf(x))
   if(Math.min(it,ig,ir)<0||new Set(header).size!==header.length||!header.every(k=>/^[a-zA-Z0-9_]+$/.test(k))||
       (kind<0&&!header.some(x=>x.startsWith('input_'))))throw Error('Elegí una curva CSV de simulación de BH Research con day, g_AB y r_AB.')
   const ready=[]
   let extra=0,excluded=0
   for(const [i,line] of lines.entries()){
     const row=line.split(',')
     if(row.length!==header.length)throw Error('Columnas incorrectas en la fila '+(i+2)+'.')
     if(kind>=0&&row[kind]!=='model'){
       if(!['optical_expected','X_expected'].includes(row[kind]))throw Error('Tipo de fila desconocido.')
       extra++;continue
     }
     const triplet=[row[it],row[ig],row[ir]]
     if(!triplet.every(decimal))throw Error('Valor ausente o inválido en la fila '+(i+2)+'.')
     const [t,g,r]=triplet.map(Number)
     if(t<0||t>=120){excluded++;continue}
     if(Math.abs(g)>100||Math.abs(r)>100)throw Error('Magnitud fuera de rango en la fila '+(i+2)+'.')
     ready.push({t,m:[g,r],e:[0,0],user:true,sim:true})
   }
   if(!ready.length||ready.length>40000)throw Error('Se requieren de 1 a 40.000 puntos dentro de los 120 días.')
   // Limit only the number of SVG marks. reportCustom uses the full array.
   if(ready.length>3000)ready.preview=Array.from({length:3000},(_,i)=>ready[Math.round(i*(ready.length-1)/2999)])
   custom=ready
   document.getElementById('upload').value=''
   $('axis').value=axis='r'
   reportCustom();plot()
   msg.textContent='Simulación en rosa, sin errores observacionales. Se omitieron '+excluded+(excluded===1?' punto':' puntos')+' fuera de [0, 120) días y '+extra+' filas de otros tipos. Comprobá que ambos modelos compartan origen temporal, distancia y extinción.'
   if(ready.preview)msg.textContent+=' Se dibujan 3.000 puntos espaciados por índice. El RMS usa todos los pares admitidos. Algunos extremos pueden quedar fuera del gráfico.'
 }catch(err){msg.textContent='Curva rechazada. '+err.message+' Se conserva la comparación anterior.'}
 finally{input.value=''}
}
})()
