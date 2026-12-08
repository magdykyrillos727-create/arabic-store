var $=function(i){return document.getElementById(i)},editing=null;
function draw(){
 var ps=products(),os=load("shop_orders",[]),s=settings();
 $("sn").value=s.name;$("swa").value=s.wa;
 var cats=[];ps.forEach(function(p){if(cats.indexOf(p.cat)<0)cats.push(p.cat)});
 $("cl").innerHTML=cats.map(function(c){return '<option value="'+esc(c)+'">'}).join("");
 $("pt").innerHTML=ps.map(function(p){return '<tr><td>'+esc(p.name)+'</td><td>'+p.price+'</td><td'+(p.stock<=3?' style="color:#b42318;font-weight:700"':'')+'>'+p.stock+'</td><td><button class="btn alt" data-e="'+p.id+'" style="min-height:36px;padding:4px 10px">تعديل</button> <button class="btn alt" data-x="'+p.id+'" style="min-height:36px;padding:4px 10px">حذف</button></td></tr>'}).join("");
 $("ot").innerHTML=os.length?os.slice().reverse().map(function(o){return '<tr><td>'+o.no+'</td><td>'+esc(o.name)+'</td><td>'+o.total+'</td><td>'+esc(o.status)+'</td></tr>'}).join(""):'<tr><td colspan="4" class="muted">لا توجد طلبات</td></tr>'}
$("ss").onclick=function(){var wa=$("swa").value.replace(/\D/g,"");if(wa.length<10){$("sm").textContent="رقم غير صحيح";return}save("shop_settings",{wa:wa,name:$("sn").value.trim()||"متجر"});$("sm").textContent="تم الحفظ"};
$("pt").onclick=function(e){var ed=e.target.getAttribute("data-e"),x=e.target.getAttribute("data-x"),ps=products();
 if(x){if(confirm("حذف المنتج؟")){save("shop_products",ps.filter(function(p){return p.id!=x}));draw()}return}
 if(ed){var p=ps.find(function(q){return q.id==ed});editing=p.id;$("pn").value=p.name;$("pc").value=p.cat;$("pp").value=p.price;$("po").value=p.old||"";$("pst").value=p.stock;$("pv").value=p.vars.join(",");$("pd").value=p.desc;$("ft").textContent="تعديل منتج";$("pcn").hidden=false;window.scrollTo(0,0)}};
function reset(){editing=null;["pn","pc","pp","po","pst","pv","pd"].forEach(function(i){$(i).value=""});$("ft").textContent="إضافة منتج";$("pcn").hidden=true;$("pe").textContent=""}
$("pcn").onclick=reset;
$("psv").onclick=function(){
 var n=$("pn").value.trim(),c=$("pc").value.trim(),pr=+$("pp").value,st=$("pst").value;
 if(!n||!c){$("pe").textContent="الاسم والقسم مطلوبان";return}
 if(!(pr>0)){$("pe").textContent="اكتب سعراً صحيحاً";return}
 if(st===""||+st<0||Math.floor(+st)!=+st){$("pe").textContent="المخزون رقم صحيح";return}
 var vs=$("pv").value.split(",").map(function(x){return x.trim()}).filter(Boolean);if(!vs.length)vs=["عادي"];
 var ps=products(),ems=["🛍️","🎁","📦","⭐"],bgs=["#e0f2fe","#fae8ff","#dcfce7","#fff7ed"];
 var o={name:n,cat:c,price:pr,old:+$("po").value||0,stock:+st,desc:$("pd").value.trim(),vars:vs};
 if(editing){var p=ps.find(function(q){return q.id==editing});for(var k in o)p[k]=o[k]}
 else{o.id=ps.reduce(function(a,p){return Math.max(a,p.id)},0)+1;o.em=ems[o.id%4];o.bg=bgs[o.id%4];ps.push(o)}
 save("shop_products",ps);reset();draw()};
draw();
