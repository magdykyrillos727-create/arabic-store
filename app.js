var app=document.getElementById("app"),state={cat:"الكل",q:"",sel:{}};
function refreshHead(){document.getElementById("cnt").textContent=cartCount();document.getElementById("shopname").textContent=settings().name}
function ph(p){return '<div class="ph" style="background:'+p.bg+'">'+p.em+'</div>'}
function home(){
 var ps=products(),cats=["الكل"];ps.forEach(function(p){if(cats.indexOf(p.cat)<0)cats.push(p.cat)});
 var list=ps.filter(function(p){return(state.cat=="الكل"||p.cat==state.cat)&&(!state.q||(p.name+p.desc+p.cat).indexOf(state.q)>=0)});
 var h='<div class="cats" id="cats">'+cats.map(function(c){return '<button class="chip'+(c==state.cat?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</button>'}).join("")+'</div>';
 h+=list.length?'<div class="grid">'+list.map(function(p){return '<a class="card" href="#/p/'+p.id+'">'+ph(p)+'<div class="in"><div>'+esc(p.name)+'</div><div><span class="price">'+egp(p.price)+'</span>'+(p.old?'<span class="old">'+egp(p.old)+'</span>':'')+'</div>'+(p.stock<=0?'<div class="tag">نفدت الكمية</div>':p.stock<=3?'<div class="tag">متبقي '+p.stock+' فقط</div>':'')+'</div></a>'}).join("")+'</div>':'<p class="muted">لا توجد منتجات مطابقة.</p>';
 app.innerHTML=h;
 document.getElementById("cats").onclick=function(e){var c=e.target.getAttribute("data-c");if(c){state.cat=c;home()}}}
function prod(id){
 var p=products().find(function(x){return x.id==id});if(!p){location.hash="#/";return}
 var v=state.sel[id]||p.vars[0],q=1;
 function draw(){
  app.innerHTML='<a href="#/" class="muted">→ رجوع للمنتجات</a><div class="pg" style="margin-top:8px">'+ph(p)+'<div><h1 style="margin:0 0 6px;font-size:22px">'+esc(p.name)+'</h1><div><span class="price total">'+egp(p.price)+'</span>'+(p.old?'<span class="old">'+egp(p.old)+'</span>':'')+'</div><p class="muted">'+esc(p.desc)+'</p><b>الاختيارات</b><div class="opts" id="opts">'+p.vars.map(function(x){return '<button class="opt'+(x==v?' on':'')+'" data-v="'+esc(x)+'">'+esc(x)+'</button>'}).join("")+'</div><div class="qty"><button id="mn" aria-label="أقل">−</button><span id="qn">'+q+'</span><button id="pl" aria-label="أكثر">+</button></div><p class="'+(p.stock<=3?'tag':'muted')+'">'+(p.stock<=0?'نفدت الكمية':'المتاح: '+p.stock)+'</p><button class="btn" id="add" '+(p.stock<=0?'disabled':'')+'>أضف إلى السلة</button></div></div>';
  document.getElementById("opts").onclick=function(e){var x=e.target.getAttribute("data-v");if(x){v=x;state.sel[id]=x;draw()}};
  document.getElementById("mn").onclick=function(){if(q>1){q--;document.getElementById("qn").textContent=q}};
  document.getElementById("pl").onclick=function(){if(q<p.stock){q++;document.getElementById("qn").textContent=q}};
  document.getElementById("add").onclick=function(){var c=cart(),e=c.find(function(i){return i.id==id&&i.v==v});var tot=(e?e.qty:0)+q;if(tot>p.stock){alert("الكمية المتاحة "+p.stock+" فقط");return}if(e)e.qty=tot;else c.push({id:id,v:v,qty:q});save("shop_cart",c);refreshHead();location.hash="#/cart"}};
 draw()}
function cartView(){
 var c=cart(),ps=products();
 if(!c.length){app.innerHTML='<div class="panel">السلة فارغة. <a href="#/"><u>تصفح المنتجات</u></a></div>';return}
 var h='<h1 style="font-size:20px">سلة المشتريات</h1><div class="panel">';
 c.forEach(function(i,ix){var p=ps.find(function(x){return x.id==i.id});h+='<div class="row"><div>'+esc(p.name)+' <span class="muted">('+esc(i.v)+')</span><br><span class="price">'+egp(p.price*i.qty)+'</span></div><div class="qty"><button data-d="-1" data-i="'+ix+'" aria-label="أقل">−</button><span>'+i.qty+'</span><button data-d="1" data-i="'+ix+'" aria-label="أكثر">+</button></div></div>'});
 h+='</div><div class="panel"><div class="row"><span>المنتجات</span><b>'+egp(cartTotal())+'</b></div><div class="row"><span>الشحن</span><b>'+egp(SHIP)+'</b></div><div class="row"><span>الإجمالي (الدفع عند الاستلام)</span><b class="total">'+egp(cartTotal()+SHIP)+'</b></div></div><a class="btn" href="#/checkout" style="display:block;text-align:center;line-height:24px">إتمام الطلب</a>';
 app.innerHTML=h;
 app.onclick=function(e){var d=e.target.getAttribute("data-d");if(!d)return;var ix=+e.target.getAttribute("data-i"),cc=cart(),p=ps.find(function(x){return x.id==cc[ix].id});cc[ix].qty+=+d;if(cc[ix].qty<=0)cc.splice(ix,1);else if(cc[ix].qty>p.stock){cc[ix].qty=p.stock}save("shop_cart",cc);refreshHead();cartView()}}
function checkout(){
 if(!cart().length){location.hash="#/cart";return}
 var govs=["القاهرة","الجيزة","الإسكندرية","المنيا","أسيوط","الدقهلية","الشرقية","أخرى"];
 app.innerHTML='<h1 style="font-size:20px">بيانات التوصيل</h1><form class="panel" id="f" novalidate><label for="n">الاسم</label><input class="f" id="n" autocomplete="name"><label for="ph">رقم الموبايل</label><input class="f" id="ph" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX"><label for="g">المحافظة</label><select class="f" id="g">'+govs.map(function(g){return '<option>'+g+'</option>'}).join("")+'</select><label for="a">العنوان بالتفصيل</label><textarea class="f" id="a" rows="3"></textarea><div class="err" id="e"></div><div class="row"><span>الإجمالي شامل الشحن</span><b class="total">'+egp(cartTotal()+SHIP)+'</b></div><p class="muted">الدفع عند الاستلام</p><button class="btn wa" type="submit" style="width:100%">تأكيد الطلب وإرساله على واتساب</button></form>';
 document.getElementById("f").onsubmit=function(ev){ev.preventDefault();
  var f={name:document.getElementById("n").value.trim(),phone:document.getElementById("ph").value.trim(),gov:document.getElementById("g").value,addr:document.getElementById("a").value.trim()},er=document.getElementById("e");
  if(f.name.length<3){er.textContent="اكتب الاسم بالكامل";return}
  if(!/^01[0125][0-9]{8}$/.test(f.phone.replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-1632}))){er.textContent="رقم الموبايل غير صحيح";return}
  if(f.addr.length<8){er.textContent="اكتب العنوان بالتفصيل";return}
  var r=placeOrder(f);if(r.err){er.textContent=r.err;return}
  var url="https://wa.me/"+settings().wa+"?text="+encodeURIComponent(waText(r.order));
  save("shop_last",{no:r.order.no,url:url,total:r.order.total});refreshHead();location.hash="#/done"}}
function done(){
 var l=load("shop_last",null);if(!l){location.hash="#/";return}
 app.innerHTML='<div class="ok"><h1 style="margin:0 0 6px;font-size:20px">تم تسجيل طلبك رقم '+l.no+'</h1><p>الإجمالي '+egp(l.total)+' عند الاستلام. اضغط الزر لإرسال تفاصيل الطلب إلى واتساب المتجر.</p><a class="btn wa" id="wa" href="'+esc(l.url)+'" target="_blank" rel="noopener" style="display:inline-block;line-height:24px">إرسال الطلب على واتساب</a></div><p><a href="#/"><u>متابعة التسوق</u></a></p>'}
function route(){
 var h=location.hash||"#/",m;refreshHead();app.onclick=null;window.scrollTo(0,0);
 if(m=h.match(/^#\/p\/(\d+)/))prod(+m[1]);else if(h=="#/cart")cartView();else if(h=="#/checkout")checkout();else if(h=="#/done")done();else home()}
window.addEventListener("hashchange",route);
document.getElementById("cartbtn").onclick=function(){location.hash="#/cart"};
document.getElementById("q").oninput=function(){state.q=this.value.trim();if((location.hash||"#/")!="#/")location.hash="#/";else home()};
route();
