export function SeaPlate(){
 return <svg className="sea" viewBox="0 0 600 420" role="img" aria-label="An original nautical plate of a sailing ship at sunrise">
 <defs><pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="#354c51" strokeWidth=".7"/></pattern><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#523c26" strokeWidth=".8"/></pattern></defs>
 <rect width="600" height="420" fill="#122c36"/><rect width="600" height="420" fill="url(#grid)"/>
 <g fill="none" stroke="#948769"><circle cx="351" cy="200" r="153"/><circle cx="351" cy="200" r="159" strokeDasharray="1 6"/><path strokeDasharray="4 7" d="M0 340L590 45M55 56l500 315"/></g>
 <circle cx="360" cy="167" r="76" fill="#e2b572"/><circle cx="360" cy="167" r="76" fill="url(#hatch)"/>
 <path fill="#3d5659" d="M0 250l63-29 32 10 29-20 67 36 84-16 89 21 83-24 53-31 40 24 60-29v70H0Z"/>
 <g fill="#ddcca8" stroke="#28393a" strokeWidth="2"><path d="M265 119q-8 63-75 109l76-14Z"/><path d="M273 126q44 9 88 57l-83 13q7-33-5-70Z"/><path d="M277 199l85-11q0 28 25 49l-109-8Z"/><path d="M211 227l52-10 1 17-66 8Z"/></g><path fill="none" stroke="#d0b68d" d="M268 111l5 136M268 116l-86 130M268 116l128 129"/><path fill="#dc9961" d="M268 111l33 5-33 7Z"/><path fill="#0c1b20" stroke="#c3a178" d="M171 238q105 20 230-4l-38 27-151 2Z"/>
 <path fill="#122c36" d="M0 259q145-7 300 0t300-6v167H0Z"/>
 <g stroke="#82a9a5" strokeWidth=".9" fill="none">{Array.from({length:39},(_,i)=><path key={i} d={Array.from({length:101},(_,j)=>(j?"L":"M")+(j*6)+" "+(260+i*4+Math.sin(j*.14+i*.32)*(2+i*.22)+Math.cos(j*.26-i*.18)*2).toFixed(1)).join(" ")}/>)}</g>
 <g fill="#dac8a4" fontFamily="monospace" fontSize="11"><text x="18" y="25">EAST BLUE</text><text x="535" y="25">PL. 01</text></g></svg>;
}
