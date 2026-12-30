const defaultColors=['#df401a','#ffedce','#143d2a','#ffad30','#f8752c'];
const camera=model=>({yaw:model==='bottle'?-.09:-.54,pitch:model==='bottle'?.07:.275,zoom:1,fold:1});
const empty=()=>({image:'',name:'',angle:0,scale:100,x:0,y:0,caption:false,cover:false});
function newDesign(name='Sola Tea',style='sola'){
  return {name,model:'box',style,w:88,h:120,d:48,colors:style==='sola'?[...defaultColors]:['#6839cc','#ffffff','#352254','#aa89ff','#8050dc'],brand:style==='sola'?'Sola':'',kicker:'ORGANIC INFUSION',flavor:style==='sola'?'Blood Orange':'',detail:'20 TEA BAGS    /    40 G',typeSize:100,font:'serif',bg:'#f0f0ec',light:1,dots:true,shadow:true,finish:'matte',art:Object.fromEntries(faces.map(k=>[k,empty()]))}
}

// The portfolio and the editor use the same artwork and template defaults.
const teaVariants = {
  orange: { label: 'Blood Orange', colors: defaultColors, paper: '#fff0dd' },
  ruby: { label: 'Ruby Grapefruit', colors: ['#6032aa','#f2dff9','#312255','#ff939c','#ee4372'], paper: '#eee6fc' },
  lime: { label: 'Key Lime', colors: ['#1b5a41','#fff4cc','#214735','#e4be41','#96b136'], paper: '#e4f1d6' }
};
function teaDesign(brand, variant) {
  const preset = Object.hasOwn(teaVariants,variant) ? teaVariants[variant] : teaVariants.orange;
  const design = newDesign();
  design.brand = (brand || '').trim().slice(0,18) || 'Sola';
  design.name = design.brand + ' · ' + preset.label;
  design.colors = preset.colors.slice();
  design.flavor = preset.label;
  return design;
}
