'use strict';
/* Full-screen game navigation. The top layer keeps play input suspended and
   retains native Escape and focus restoration even inside an embedded game.
   The game controller, not a screen transition, decides what to save or resume. */
const GameScreens=(()=>{
  function present(node, focus, reset=true) {
    if(!node.open)node.showModal();
    if(reset)node.scrollTop=0;
    if(!focus)return;
    focus.tabIndex=-1;
    focus.focus({preventScroll:true});
  }
  function page(node, {name,label,kicker,body,back,button,ico}){
    const caption=name==='result'?'回港':name==='pause'?'继续':back?'完成':'返回';
    const leading=back
      ?button(back,ico('back'),'back')
      :button('close',ico('back'),'close navReturn');
    node.className=name;
    node.innerHTML='<section class="dialog-box"><header class="panel-head">'+leading+
      '<div><small>'+kicker+'</small><h2 id="heading">'+label+'</h2></div>'+
      (back?button('close',caption,'close navFinish'):'')+
      '</header><div class="body">'+body+'</div>'+
      '<div id="popnote" hidden role="status"></div></section>';
    node.querySelector('.back,.navReturn')?.setAttribute('aria-label',back?'返回':caption);
    present(node,node.querySelector('#heading'));
  }
  function inspect(node,restore) {
    const done=node.querySelector('button');
    done.onclick=()=>node.close();
    node.onclose=()=>{node.remove();restore?.();};
    document.body.append(node);
    present(node,node.querySelector('h2,header b'));
  }
  return {page,inspect};
})();
