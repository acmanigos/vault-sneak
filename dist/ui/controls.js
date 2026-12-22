

const $=id=>document.getElementById(id),modal=document.querySelector('dialog');
function button(text,action,css='',off=false){
  return '<button class="'+css+'" data-action="'+action+'" '+(off?'disabled':'')+'>'+text+'</button>'
}
function row(title,sub,act='',icon=''){
  return '<div class=row>'+(icon?'<span class=icon>'+icon+'</span>':'')+'<div class=grow><b>'+title+'</b><p>'+sub+'</p></div>'+act+'</div>'
}
function show(h,b){
  $('heading').textContent=h;
  $('body').innerHTML=b;
  modal.showModal()
}

export { $, modal, button, row, show }
