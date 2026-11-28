import type { CrewMember } from "@/data/crew";

// The coordinate system is one normal-form height tall (100 units), with
// both feet registered before either image enters the complementary masks.
const ripple = "M1 0C1.01 .22 .86 .36 .86 .52S.64 .84 .46 .88S.2 1.02 0 1S-.36 .94 -.52 .85S-.87 .7 -.89 .45S-1 .18 -1 0S-.94 -.34 -.85 -.52S-.66 -.84 -.46 -.89S-.17 -1.03 0 -1S.36 -.95 .52 -.85S.88 -.66 .89 -.46S1.02 -.2 1 0Z";

export function AwakeningLayers({ member }: { member: CrewMember }) {
  const n = member.normal, p = member.powered;
  const w = 100 * n.width / n.height;
  const h = 100 * member.scale, pw = h * p.width / p.height;
  const [heel, poweredHeel] = member.stance ?? [n.footX,p.footX];
  const x = w * heel / 100 - pw * poweredHeel / 100;
  const y = n.footY - h * p.footY / 100;
  const left = Math.min(0,x)-8, top = Math.min(0,y)-8;
  const bounds = { x:left, y:top, width:Math.max(w,x+pw)-left+8, height:Math.max(100,y+h)-top+8 };
  const id = member.id;
  const bands = member.effect === "mecha" ? [0,1,2,3] : [];
  const effects = {x,y,width:pw,height:h,viewBox:"0 0 100 100",preserveAspectRatio:"none",overflow:"visible"};

  return <svg className="awakening-art" viewBox={`0 0 ${w} 100`} aria-hidden="true">
    <defs>
      {bands.map(i=><clipPath key={i} id={`plate-${id}-${i}`}><rect x={left} y={top+bounds.height*i/4} width={bounds.width} height={bounds.height/4+.01}/></clipPath>)}
      {["normal","power"].map(mode => {
        const ink = mode === "normal" ? "black" : "white";
        return <g key={mode}><radialGradient id={`fade-${id}-${mode}`}>
          <stop offset=".85" stopColor={ink}/><stop offset="1" stopColor={ink} stopOpacity="0"/>
        </radialGradient><mask id={`haki-${id}-${mode}`} maskUnits="userSpaceOnUse" {...bounds}>
          {mode === "normal" && <rect {...bounds} fill="white"/>}
          {bands.length ? bands.map(i=><g key={i} clipPath={`url(#plate-${id}-${i})`}>
            <path className="mask-disc" data-band={i} d={ripple} fill={`url(#fade-${id}-${mode})`}/>
          </g>) : <path className="mask-disc" d={ripple} fill={`url(#fade-${id}-${mode})`}/>}
        </mask></g>;
      })}
    </defs>
    <svg className="rear-ink" {...effects}/>
    <image href={n.src} width={w} height="100" mask={`url(#haki-${id}-normal)`}/>
    <image className="powered-print" x={x} y={y} width={pw} height={h} mask={`url(#haki-${id}-power)`}/>
    <path className="haki-edge" d={ripple} fill="none" vectorEffect="non-scaling-stroke"/>
    <svg className="ink-effects" {...effects}/>
  </svg>;
}
