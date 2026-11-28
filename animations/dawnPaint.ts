const assetRoot = "/environments/romance-dawn";

function texture(name: string) {
  const image = new Image();
  image.src = `${assetRoot}/${name}.webp`;
  return image.decode().then(() => image);
}

export async function preparePaint(scene: HTMLElement) {
  const sea = scene.querySelector<HTMLCanvasElement>(".sea-paint")!;
  const flag = scene.querySelector<HTMLCanvasElement>(".flag-cloth")!;
  const water = sea.getContext("2d", { alpha: false });
  const cloth = flag.getContext("2d");
  if (!water || !cloth) return;
  const [ocean, emblem] = await Promise.all([texture("sunrise-ocean"), texture("straw-hat-flag")]);
  const seaContext = water, clothContext = cloth;
  const sampled = document.createElement("canvas");
  sampled.width=1200;
  sampled.height=Math.round(sampled.width*ocean.height/ocean.width);
  const sampler=sampled.getContext("2d");
  if (!sampler) return;
  sampler.drawImage(ocean,0,0,sampled.width,sampled.height);
  const oceanRatio = sampled.width/sampled.height;

  function draw(time: number, small: boolean, x: number, y: number, cssWidth: number, cssHeight: number) {
    const limit = small ? 720 : 1152;
    const ratio = Math.min(devicePixelRatio, small ? 1 : 1.35);
    const width = Math.min(limit, Math.round(cssWidth*ratio));
    const height = Math.round(cssHeight*width/Math.max(1,cssWidth));
    if (!width || !height) return;
    if (sea.width !== width || sea.height !== height) { sea.width=width;sea.height=height; }
    const scale = Math.max(width/sampled.width,height/sampled.height);
    const w = sampled.width*scale, h = w/oceanRatio;
    const left = (width-w)/2, top = (height-h)/2;
    seaContext.drawImage(sampled,left,top,w,h);

    // Shift only rows below the painted horizon. The surface movement
    // increases with distance from the horizon and tapers at the texture edges.
    const horizon = Math.max(0,Math.ceil(top+h*.352));
    // Move existing cloud pixels as one plane. Taper the shift to zero before the horizon.
    if (!small && horizon>0 && w>width+4) {
      for (let row=0;row<horizon;row+=Math.max(1,Math.ceil(horizon/4))) {
        const band = Math.min(Math.ceil(horizon/4),horizon-row);
        const drift = (x*.7+Math.sin(time*.13)*2.2)*(1-row/horizon)**2;
        seaContext.drawImage(sampled,0,(row-top)/scale,sampled.width,band/scale,left+drift,row,w,band);
      }
    }
    const step = Math.max(1,Math.ceil((height-horizon)/(small ? 12 : 16)));
    for (let row=horizon; row<height; row+=step) {
      const depth = (row-horizon)/Math.max(1,height-horizon);
      const delta = depth*(Math.sin(time*2.2+depth*25)*1.1+Math.sin(depth*11-time*1.35)*.75) + x*.18*depth;
      const band = Math.min(step,height-row);
      seaContext.drawImage(sampled,0,(row-top)/scale,sampled.width,band/scale,left+delta, row,w,band);
    }
    const light = seaContext.createRadialGradient(width*.055,horizon+height*.15,0,width*.055,horizon+height*.15,width*.24);
    light.addColorStop(0,`rgba(255,231,166,${.075+Math.sin(time*1.32+y*.1)*.027})`);
    light.addColorStop(1,"rgba(255,231,166,0)");
    seaContext.fillStyle=light;
    seaContext.fillRect(0,horizon,width,height-horizon);

    const flagWidth = small ? 240 : 400;
    const flagHeight = Math.round(flagWidth*emblem.height/emblem.width);
    if (flag.width!==flagWidth || flag.height!==flagHeight+16) {
      flag.width=flagWidth;
      flag.height=flagHeight+16;
    }
    clothContext.clearRect(0,0,flag.width,flag.height);
    const slices = small ? 16 : 24;
    for (let slice=0;slice<slices;slice++) {
      const u=slice/slices;
      const rise = Math.sin(time*2.3-u*6.2)*u*u*6;
      const source = emblem.width/slices;
      const target = flagWidth/slices;
      clothContext.drawImage(emblem,source*slice,0,Math.min(source+1,emblem.width-source*slice),emblem.height,
        target*slice,8+rise,target+1,flagHeight);
    }
  }
  return draw;
}
