/* Shared helpers: the small "next event" bar, and open-and-close cards that open when you follow a link to them. */
(function(){
 function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function safe(u){u=String(u||"");return /^https:\/\//.test(u)?u:"https://luma.com/soulhauss"}
 /* next event bar */
 fetch("data/home-events.json").then(function(r){return r.json()}).then(function(d){
  var e=(d.events||[])[0];if(!e)return;
  var bar=document.createElement("div");bar.className="nxt";bar.setAttribute("role","region");bar.setAttribute("aria-label","Next event");
  var when=String(e.weekday).slice(0,3)+" "+e.day+" "+e.month+", "+String(e.time).split(" to ")[0];
  var where=String(e.venue).split(",")[0]+", Leeds";
  bar.innerHTML='<span class="dts"><b>'+esc(when)+'</b><small>'+esc(where)+'. '+esc(e.price)+'</small></span><a class="bk" href="'+esc(safe(e.link))+'">Book</a>';
  document.body.appendChild(bar);document.body.classList.add("has-nxt");
 }).catch(function(){});
 /* open the card a link points to */
 function openTarget(){var h=location.hash;if(h.length<2)return;var el=document.getElementById(decodeURIComponent(h.slice(1)));
  if(el&&el.tagName==="DETAILS"){el.open=true;el.scrollIntoView()}}
 window.addEventListener("hashchange",openTarget);openTarget();
 document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(!a)return;
  var el=document.getElementById(a.getAttribute("href").slice(1));if(el&&el.tagName==="DETAILS")el.open=true;});
 /* open all / close all for the privacy page */
 var lay=document.querySelector(".lay .intro");
 if(lay&&lay.querySelector("details.acc")){
  var b=document.createElement("button");b.type="button";b.className="pillbtn";b.textContent="Open every section";b.setAttribute("aria-pressed","false");
  b.addEventListener("click",function(){var on=b.getAttribute("aria-pressed")!=="true";lay.querySelectorAll("details.acc").forEach(function(x){x.open=on});b.setAttribute("aria-pressed",on?"true":"false");b.textContent=on?"Close every section":"Open every section"});
  lay.insertBefore(b,lay.firstChild);
 }
})();
