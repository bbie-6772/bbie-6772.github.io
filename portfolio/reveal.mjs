// 삽화에서 숫자를 세거나 이동 순서를 볼 수 있는 영역만 차례로 드러낸다.
// 원본 장면의 620 × 384 좌표로 [왼쪽, 위, 너비, 높이, 열 수, 행 수, 방향]을 적는다.
const regions = {
  'phone-1-3': [230,16,378,169,9,6,'ticket'],
  'phone-3-3': [258,303,327,46,5,1],
  'emi-2-3': [14,65,306,65,1,1,'right'],
  'emi-5-2': [146,126,302,206,1,1,'right'],
  'playplan-1-2': [378,127,228,83,1,1,'right'],
  'playplan-2-2': [289,8,313,134,5,3],
  'rag-1-3': [190,22,426,309,3,2],
  'blog-2-2': [18,29,585,229,1,1,'right'],
  'pomapy-2-3': [14,18,594,105,9,1],
  'minor-2-3': [360,12,233,128,1,1,'right'],
  'survivor-1-3': [43,225,534,60,10,1],
  'survivor-2-3': [455,7,129,288,1,1,'up'],
  'survivor-3-3': [54,8,562,268,3,1],
  'ducktopia-2-3': [18,312,580,63,1,1,'right'],
  'ducktopia-3-3': [196,137,282,91,3,1],
};

export function reveal(img) {
  const key=img.getAttribute('src').split('/').pop().replace('.png','');
  if(!regions[key] || !Element.prototype.animate) return;
  const [x,y,w,h,cols,rows,style]=regions[key];
  const box=document.createElement('span');
  box.setAttribute('aria-hidden','true');
  const duration=style==='ticket'?490:360;
  const count=cols*rows;
  for(let i=0;i<count;i++) {
    const mask=document.createElement('i');
    Object.assign(mask.style,{
      position:'absolute',background:style==='ticket'?'#f1dfc4':'var(--paper)',
      left:100*(x+i%cols*w/cols)/620+'%',top:100*(y+Math.floor(i/cols)*h/rows)/384+'%',
      width:100*w/cols/620+'%',height:100*h/rows/384+'%',
      transformOrigin:style==='up'?'center top':'right center'
    });
    box.append(mask);
    const end=style==='up'?{transform:'scaleY(0)'}:style==='right'?{transform:'scaleX(0)'}:{opacity:0};
    const animation=mask.animate([{},end],{duration:count===1?440:120,delay:110+i*duration/count,fill:'both',easing:'ease-out'});
    if(i===count-1)animation.onfinish=()=>box.remove();
  }
  img.parentElement.append(box);
  return ()=>box.remove();
}
