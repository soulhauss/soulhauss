/* Fills the guests and community pages from the JSON that Pages CMS edits.
   Until real items are added, it shows grey placeholder cards. */
(function(){
 function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function safe(u){u=String(u||"");return /^https:\/\//.test(u)?u:""}
 function img(u){u=String(u||"");return /^(\/?img\/|https:\/\/)/.test(u)?u:""}
 function ph(label){return '<div class="ph" role="img" aria-label="'+esc(label)+'">'+esc(label)+'</div>'}
 function load(url,key,done){fetch(url).then(function(r){return r.json()}).then(function(j){done((j&&j[key])||[])}).catch(function(){done([])})}
 var g=document.getElementById("wall");
 if(g)load("data/guests.json","guests",function(list){
  list=list.filter(function(x){return x&&x.agreed&&x.name});
  if(!list.length){var h="";for(var i=0;i<6;i++)h+='<div class="cardx">'+ph("Guest photo (placeholder)")+'<h3>Guest name</h3><p>What they do</p></div>';g.innerHTML=h;return}
  g.innerHTML=list.map(function(x){var p=img(x.photo),l=safe(x.link);
   return '<div class="cardx">'+(p?'<img src="'+esc(p)+'" alt="Portrait of '+esc(x.name)+'">':ph("Photo to add"))+'<h3>'+esc(x.name)+'</h3>'+(x.role?'<p>'+esc(x.role)+'</p>':'')+(x.bio?'<p>'+esc(x.bio)+'</p>':'')+(l?'<p><a href="'+esc(l)+'" rel="noopener">Find them online</a></p>':'')+'</div>'}).join("")});
 var b=document.getElementById("bd");
 if(b)load("data/board.json","items",function(list){
  list=list.filter(function(x){return x&&(x.type==="note"||x.type==="link"||x.agreed)});
  if(!list.length){var h="";["A good brew","Setting up","Craft table","Tea break","Good people","Golden hour"].forEach(function(t){h+='<div class="cardx">'+ph("Photo goes here")+'<h3>'+t+'</h3><p>Caption to add</p></div>'});b.innerHTML=h;return}
  b.innerHTML=list.map(function(x){
   if(x.type==="link"){var u=/^[a-z0-9-]+\.html$/.test(String(x.href||""))?x.href:safe(x.href);return '<div class="cardx cardx--link"><h3>'+esc(x.title)+(x.accent?' <em>'+esc(x.accent)+'</em>':'')+'</h3><p>'+esc(x.text)+'</p>'+(u?'<p><a class="btn btn--ink" href="'+esc(u)+'">'+esc(x.button||"Open")+'</a></p>':"")+'</div>'}
   if(x.type==="note")return '<div class="cardx"><h3>'+esc(x.quote)+'</h3><p>'+esc(x.source)+'</p></div>';
   var p=img(x.image),v=safe(x.videoLink),h=x.title||x.caption;
   return '<div class="cardx'+(x.wide?' cardx--wide':'')+'">'+(p?'<img src="'+esc(p)+'" alt="'+esc(x.alt||h||"Community photo")+'">':ph("Photo to add"))+(h?'<h3>'+esc(h)+'</h3>':'')+(x.description?'<p>'+esc(x.description)+'</p>':'')+(v?'<p><a href="'+esc(v)+'" rel="noopener">Watch'+(x.duration?' ('+esc(x.duration)+')':'')+'</a></p>':'')+'</div>'}).join("")});
})();

/* a link to one of the doors (Community Guidelines, Feedback, Work with us) opens it too */
(function(){
 function open(hash){var d=hash&&document.getElementById(hash.slice(1));if(!d||d.tagName!=="DETAILS")return;d.open=true;setTimeout(function(){d.scrollIntoView()},60)}
 open(location.hash);
 addEventListener("hashchange",function(){open(location.hash)});
 document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href*='#']");if(a&&a.pathname===location.pathname)open(a.hash)});
})();

/* calendar: drop dates that have passed, and open the first month that still has some */
(function () {
  var list = document.getElementById('dates');
  if (!list) return;
  var now = new Date();
  var today = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  list.querySelectorAll('li[data-date]').forEach(function (li) { if (li.dataset.date < today) li.remove(); });
  var months = Array.prototype.filter.call(list.querySelectorAll('.dates__month'), function (m) {
    if (m.querySelector('li')) return true;
    m.remove();
    return false;
  });
  if (months.length) months[0].open = true;
  else list.innerHTML = '<p class="dates__where">New dates are on the way.</p>';
})();
