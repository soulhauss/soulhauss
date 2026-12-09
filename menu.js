(function(){var n=document.querySelector('.nav'),b=document.querySelector('.burger');if(!n||!b)return;
function set(o){n.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.innerHTML=o?'&times;':'&#9776;';b.setAttribute('aria-label',o?'Close menu':'Menu')}
b.setAttribute('aria-expanded','false');b.addEventListener('click',function(){set(!n.classList.contains('open'))});
document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
n.addEventListener('click',function(e){if(e.target.closest('ul a'))set(false)})})();
