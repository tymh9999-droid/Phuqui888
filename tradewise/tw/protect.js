/* TradeWise content protection: blocks casual copying (selection, right-click, copy shortcuts, image drag, print).
   Inputs, textareas and editable fields keep working normally. */
(function(){
  if(window.__twProtect)return;window.__twProtect=1;
  var st=document.createElement('style');
  st.textContent='html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'+
    'input,textarea,select,[contenteditable],[contenteditable] *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}'+
    'img,svg,canvas,video{-webkit-user-drag:none;user-drag:none}'+
    '@media print{html,body{display:none!important}}';
  (document.head||document.documentElement).appendChild(st);
  function editable(t){
    if(!t||t.nodeType!==1)t=t&&t.parentElement;
    if(!t)return false;
    if(t.closest&&t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"]'))return true;
    return false;
  }
  function stop(e){if(!editable(e.target)){e.preventDefault();return false}}
  document.addEventListener('contextmenu',stop,true);
  document.addEventListener('copy',stop,true);
  document.addEventListener('cut',stop,true);
  document.addEventListener('selectstart',stop,true);
  document.addEventListener('dragstart',function(e){var t=e.target;if(t&&(t.tagName==='IMG'||t.tagName==='A'||t.tagName==='svg'))e.preventDefault()},true);
  document.addEventListener('keydown',function(e){
    var k=(e.key||'').toLowerCase(),mod=e.ctrlKey||e.metaKey;
    if(mod&&(k==='u'||k==='s'||k==='p')){e.preventDefault();return}
    if(mod&&(k==='c'||k==='x'||k==='a')&&!editable(e.target)){e.preventDefault()}
  },true);
})();
