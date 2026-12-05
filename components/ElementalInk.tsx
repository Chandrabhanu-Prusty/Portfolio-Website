import type { ElementalEffect } from "@/data/devil-fruits";

// Bounded, independently animated ink geometry; the supplied artwork is never redrawn.
export function ElementalInk({ effect }: { effect: ElementalEffect }) {
  return <svg className={`elemental-ink ink-${effect}`} viewBox="0 0 200 200" aria-hidden="true" fill="none">
    {effect === "elastic" && <g className="ink-orbit"><path d="M37 126C5 78 76 14 139 44S197 127 143 153 35 142 54 95 129 56 145 91 109 139 85 111"/><path d="M49 144C85 176 160 152 173 109"/></g>}
    {effect === "fire" && <g className="ink-flames">{[42,70,100,130,158].map((x,i)=><path key={x} className="ink-particle" d={`M${x} 149 Q${x-24} 119 ${x+4} ${67+i%2*20} Q${x+17} 107 ${x+10} 117 Q${x+34} 137 ${x} 149Z`}/>)}</g>}
    {effect === "room" && <g className="ink-orbit"><circle cx="100" cy="100" r="76"/><ellipse cx="100" cy="100" rx="76" ry="26"/><ellipse cx="100" cy="100" rx="29" ry="76"/><path d="M20 100H180M100 20V180" strokeDasharray="2 8"/></g>}
    {effect === "gravity" && <g className="ink-orbit">{[0,60,120].map(a=><path key={a} transform={`rotate(${a} 100 100)`} d="M38 151C-6 103 35 24 106 26S188 111 148 143 72 145 76 109 122 70 128 104"/>)}</g>}
    {effect === "lightning" && <g className="ink-bolts"><path d="M19 41L56 67 42 81 77 99 50 129 71 123 24 172M179 22L148 57 164 70 139 100 159 121 145 136 180 166M42 81L20 93 30 111M164 70L182 68 171 95"/><path d="M83 18L100 40 113 28 124 53M89 173L113 153 127 177"/></g>}
    {effect === "light" && <g className="ink-orbit">{Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${i*30} 100 100)`} d="M100 11V41M96 25H104"/>)}<circle cx="100" cy="100" r="63" strokeDasharray="2 15"/></g>}
    {effect === "frost" && <g className="ink-crystals">{[0,60,120,180,240,300].map(a=><path key={a} transform={`rotate(${a} 100 100)`} d="M100 12V47M87 22L100 35 113 22M91 38L100 47 109 38M100 12L94 21M100 12L106 21"/>)}</g>}
    <g className="ink-dust">{[ [31,66],[161,44],[47,163],[173,137],[102,16],[116,181] ].map(([x,y],i)=><circle className="ink-particle" key={i} cx={x} cy={y} r={i%2?2:1.3}/>)}</g>
  </svg>;
}
