var LS=window.localStorage;
function load(k,d){try{var v=JSON.parse(LS.getItem(k));return v==null?d:v}catch(e){return d}}
function save(k,v){LS.setItem(k,JSON.stringify(v))}
function products(){var p=load("shop_products",null);if(!p){p=SEED.slice();save("shop_products",p)}return p}
function settings(){return load("shop_settings",{wa:"201000000000",name:"متجر نموذجي"})}
function cart(){return load("shop_cart",[])}
function egp(n){return n.toLocaleString("ar-EG")+" ج.م"}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function cartCount(){return cart().reduce(function(a,i){return a+i.qty},0)}
function cartTotal(){var p=products();return cart().reduce(function(a,i){var x=p.find(function(y){return y.id==i.id});return a+(x?x.price*i.qty:0)},0)}
function waText(o){var l=["طلب جديد رقم "+o.no,"الاسم: "+o.name,"الهاتف: "+o.phone,"العنوان: "+o.gov+" - "+o.addr,"",
"الطلبات:"];o.items.forEach(function(i){l.push("- "+i.name+(i.v?" ("+i.v+")":"")+" × "+i.qty+" = "+i.price*i.qty+" ج.م")});
l.push("","المنتجات: "+o.sub+" ج.م","الشحن: "+o.ship+" ج.م","الإجمالي: "+o.total+" ج.م","الدفع: عند الاستلام");return l.join("\n")}
function placeOrder(f){
 var p=products(),c=cart(),items=[],sub=0,i;
 for(i=0;i<c.length;i++){var x=p.find(function(y){return y.id==c[i].id});
  if(!x)return{err:"منتج غير موجود"};
  if(x.stock<c[i].qty)return{err:"الكمية المتاحة من "+x.name+" هي "+x.stock+" فقط"}}
 c.forEach(function(ci){var x=p.find(function(y){return y.id==ci.id});x.stock-=ci.qty;sub+=x.price*ci.qty;items.push({name:x.name,v:ci.v,qty:ci.qty,price:x.price})});
 var orders=load("shop_orders",[]);
 var o={no:1001+orders.length,name:f.name,phone:f.phone,gov:f.gov,addr:f.addr,items:items,sub:sub,ship:SHIP,total:sub+SHIP,at:new Date().toISOString(),status:"جديد"};
 orders.push(o);save("shop_orders",orders);save("shop_products",p);save("shop_cart",[]);return{order:o}}
