import { gsap } from "gsap";
import { scores, timingFor } from "@/data/awakening";
import type { CrewMember, CrewState } from "@/data/crew";

type Point = { x: number; y: number };
export class CrewReveal {
  readonly button: HTMLButtonElement;
  readonly figure: SVGSVGElement;
  private readonly print: SVGImageElement;
  private readonly discs: NodeListOf<SVGPathElement>;
  private readonly edge: SVGPathElement;
  private readonly ink: SVGSVGElement;
  private readonly rear: SVGSVGElement;
  private lastHeight = -1;
  private readonly clock;
  private readonly score;
  private readonly value = { lens: 0, full: 0, charge: 0 };
  private readonly point: Point = { x: 0, y: 0 };
  private animation?: gsap.core.Timeline;
  private hold?: gsap.core.Timeline;
  private tracking?: gsap.core.Tween;
  private generation = 0;
  private requested = false;
  private screenSpace = false;
  private ready = false;
  constructor(readonly member: CrewMember, readonly node: HTMLElement, private motion: MediaQueryList,
    private announce: (message?: string) => void) {
    this.button = node.querySelector("button")!;
    this.figure = node.querySelector(".awakening-art")!;
    this.print = this.figure.querySelector(".powered-print")!;
    this.discs = this.figure.querySelectorAll(".mask-disc");
    this.edge = this.figure.querySelector(".haki-edge")!;
    this.ink = this.figure.querySelector(".ink-effects")!;
    this.rear = this.figure.querySelector(".rear-ink")!;
    this.clock = timingFor(member.id);
    this.score = scores[member.effect];
  }
  private state(value: CrewState) { this.node.dataset.state = value; }
  local(clientX: number, clientY: number) {
    const matrix = this.figure.getScreenCTM();
    if (!matrix) return this.center();
    const { x, y } = new DOMPoint(clientX,clientY).matrixTransform(matrix.inverse());
    return { x, y };
  }
  center() { return {x: 50 * this.member.normal.width / this.member.normal.height, y: 42}; }
  track(point: Point, snap = false) {
    if (snap || this.motion.matches) { Object.assign(this.point,point); this.draw(); return; }
    this.tracking?.kill();
    this.tracking = gsap.to(this.point,{...point,duration:this.clock.smoothing,ease:"power2.out",onUpdate:this.draw});
  }
  private draw = () => {
    if (!this.ready) return;
    const {normal:n,powered:p,scale} = this.member;
    const {full,lens,charge} = this.value;
    const w = 100*n.width/n.height;
    const beat = this.motion.matches ? 0 : Math.sin(Math.PI*full);
    const stretch = this.member.effect === "cloud" ? .034*beat*Math.sin(full*Math.PI*3)
      : this.member.effect === "growth" ? -.04*beat*Math.sin(full*Math.PI*2) : 0;
    const h = 100*(1+(scale-1)*full+stretch);
    const pw = h*p.width/p.height;
    const [heel, poweredHeel] = this.member.stance ?? [n.footX,p.footX];
    const x = w*heel/100-pw*poweredHeel/100, y = n.footY-h*p.footY/100;
    if (h !== this.lastHeight) {
      this.lastHeight = h;
      for (const layer of [this.print,this.rear,this.ink]) {
      layer.setAttribute("x",String(x)); layer.setAttribute("y",String(y));
      layer.setAttribute("width",String(pw)); layer.setAttribute("height",String(h));
    }
    }
    const cursor = this.screenSpace && full < 1 ? this.local(this.point.x,this.point.y) : this.point;
    const originMix = Math.min(1,full*3);
    const cx = gsap.utils.interpolate(cursor.x,x+pw*this.score.origin[0],originMix);
    const cy = gsap.utils.interpolate(cursor.y,y+h*this.score.origin[1],originMix);
    const [sx,sy,angle] = this.score.sweep;
    const advance = this.member.effect === "mecha" ? (Math.floor(full*8)+((full*8)%1)**3)/8 : full;
    const radius = lens*(10+charge*3) + advance*Math.hypot(Math.max(w,pw),h)*1.65;
    const transform = `translate(${cx} ${cy}) rotate(${angle*full+charge*7}) scale(${Math.max(.001,radius*(1+(sx-1)*full))} ${Math.max(.001,radius*(1+(sy-1)*full))})`;
    this.discs.forEach(disc => {
      const phase = Number(disc.dataset.band ?? 0);
      const stagger = phase ? ` scale(${1-.16*phase*beat})` : "";
      disc.setAttribute("transform",transform+stagger);
    });
    this.edge.setAttribute("transform",transform);
    this.edge.style.opacity = String(this.motion.matches ? 0 : lens*(1-full)*.7);
    const energy = this.motion.matches ? 0 : (charge*.5+Math.sin(Math.PI*Math.min(1,full))*.8)*(1-full);
    for (const ink of [this.rear,this.ink]) {
      ink.style.opacity = String(Math.min(1,energy));
      ink.style.strokeDashoffset = String(1-Math.min(1,charge*.48+full*1.8));
    }
  };
  async start(point: Point, direct: boolean, image: Promise<void>) {
    const token = ++this.generation;
    this.stopTweens();
    this.requested = direct;
    this.screenSpace = !direct;
    this.state("proximity");
    this.track(point,true);
    try { await image; } catch {
      if(token===this.generation){this.reset();this.announce(`${this.member.name} \u00b7 Artwork unavailable`);}
      return;
    }
    if (token!==this.generation) return;
    this.print.setAttribute("href",this.member.powered.src);
    this.ready = true;
    this.node.dataset.painted = "";
    const strokes = this.score.strokes.map((d,i)=>{
      const path=document.createElementNS("http://www.w3.org/2000/svg","path");
      path.setAttribute("d",d);path.setAttribute("pathLength","1");path.setAttribute("stroke-dasharray","1");
      path.setAttribute("fill","none");path.setAttribute("stroke",i===this.score.strokes.length-1?this.score.ink:this.member.color);
      path.setAttribute("stroke-linecap","round");path.setAttribute("vector-effect","non-scaling-stroke");
      path.setAttribute("stroke-width",String(i===0?3:1.7));
      return path;
    });
    this.rear.replaceChildren(strokes[0]);
    this.ink.replaceChildren(...strokes.slice(1));
    this.draw();
    if (this.requested) this.awaken();
    else {
      this.state("reveal");
      this.animation = gsap.timeline().to(this.value,{lens:1,duration:this.motion.matches?0:.09,onUpdate:this.draw});
      this.hold = gsap.timeline()
        .call(()=>{if(this.ready) this.state("accumulating");},[],this.clock.hover-this.clock.buildup)
        .to(this.value,{charge:1,duration:this.clock.buildup,onUpdate:this.draw},this.clock.hover-this.clock.buildup)
        .call(()=>this.awaken(),[],this.clock.hover);
    }
  }
  cameraMoved() { if (this.ready && this.screenSpace && this.value.full < 1) this.draw(); }
  awaken() {
    this.requested = true;
    if (!this.ready) return;
    this.hold?.kill(); this.animation?.kill();
    this.state("awakening");this.button.setAttribute("aria-pressed","true");
    this.announce(`${this.member.name} \u00b7 ${this.member.role} \u2014 ${this.member.ability}`);
    this.animation = gsap.timeline({onComplete:()=>this.state("powered")})
      .to(this.value,{full:1,lens:1,charge:1,duration:this.motion.matches?0:this.clock.transformation,
        ease:this.score.ease,onUpdate:this.draw});
  }
  private stopTweens() { this.hold?.kill();this.animation?.kill();this.tracking?.kill(); }
  leave(immediate = false) {
    ++this.generation; this.stopTweens();
    this.button.setAttribute("aria-pressed","false");
    if (immediate || !this.ready || this.motion.matches) { this.reset();return; }
    this.state("returning");
    this.animation = gsap.timeline({onComplete:()=>this.reset()}).to(this.value,{
      lens:0,full:0,charge:0,duration:this.clock.release,ease:"power2.inOut",onUpdate:this.draw});
  }
  private reset() {
    this.stopTweens();this.ready=false;
    this.value.lens=this.value.full=this.value.charge=0;
    this.print.removeAttribute("href");this.ink.replaceChildren();this.rear.replaceChildren();
    delete this.node.dataset.painted;this.state("normal");
    this.button.setAttribute("aria-pressed","false");
  }
}
