/* Classification du sujet par plus proche voisin. Le corpus est local.
   Les réponses proviennent des rubriques du site dans la langue choisie. */
(()=>{
 const en=document.documentElement.lang==='en';
 const $=s=>document.querySelector(s);
 const data=[
  ['career','Pourquoi SEF|systèmes électriques du futur|choix de filière|spécialisation|semestre 8|S8|why SEF|choice of specialisation|electrical systems of the future|semester 8','.road article:first-child p','Pourquoi SEF ?','Why SEF?'],
  ['career','CERE|3A|troisième année|conversion électrique et réseaux énergie|après SEF|projet professionnel|PPP|objectifs carrière|métier visé|orientation|ingénieur études|career goals|future job|after SEF|third year|final year plans','.road article:nth-child(3) p','Mon orientation','Career plan'],
  ['career','quel stage|stage recherché|stage 2027|disponibilité|durée du stage|stage de quatre mois|disponible quand|internship dates|looking for internship|available when|summer internship|quel stage recherches tu|which internship','#contact h2+p','Projet de stage','Internship plans'],
  ['onee','ONEE|stage au Maroc|qu’as-tu fait à l’ONEE|mission à Fès|expérience professionnelle|AutoCAD|postes HTB|schémas de repérage|stage effectué|premier stage|internship at ONEE|work experience|Morocco substation drawings|Fez|internship 2026','.journey article:nth-child(2) p','Stage à l’ONEE','ONEE internship'],
  ['equilibre','un résultat chiffré|pont Steinmetz|rééquilibrage du réseau|déséquilibre de tension|charge monophasée|compensation|taux inverse|résultats PLECS|any results|grid unbalance|negative sequence|voltage unbalance|quantified result','#equilibre .inside>h3+p','Étude de compensation','Unbalance study'],
  ['onduleur','onduleur|filtre|électronique de puissance|alimentation ferroviaire|redresseur|ondulation|15 kV|quelle difficulté|MLI|inverter|ripple|rectifier|power electronics|railway supply|PWM|challenge','#onduleur .question+p+p','Étude de l’onduleur','Inverter study'],
  ['solaire','photovoltaïque|centrale solaire|Grand Brassac|raccordement|protection HTA BT|17,5 MWc|énergies renouvelables|solar farm|grid connection|renewables|solar plant|PV','#solaire .question+p+p','Étude photovoltaïque','Solar project'],
  ['bob','robot BoB|interruptions|Nios II|langage C|FPGA|embarqué|préemption|oscilloscope|embedded systems|preemption|microprocessor|interrupt routine|robotics','#bob .question+p+p','Relevés de BoB','BoB measurements'],
  ['cv','CV|télécharger CV|curriculum vitae|resume download|english cv|cv français anglais|pdf|compétences techniques|logiciels et outils|skills|tools|software',null,'Accéder aux CV','Open CVs', 'J’utilise PLECS, MATLAB et Simulink pour la modélisation, AutoCAD pour les schémas, C et Python pour la programmation. Mon CV est disponible en français et en anglais.', 'I use PLECS, MATLAB and Simulink for modelling, AutoCAD for drawings, and C and Python for programming. Both English and French CVs are available.'],
  ['parcours','qui es tu|présentation|parcours scolaire|formation|études|école|CPGE|MPSI|Casablanca|Toulouse|ENSEEIHT|niveau actuel|where do you study|education|who are you|engineering degree|academic background','.journey article:first-child p','Mon parcours','Background'],
  ['contact','contact|comment te contacter|email|coordonnées|mail|LinkedIn|how can I reach you|send a message|write to you',null,'Coordonnées','Contact details','Vous pouvez m’écrire à mohamedalaebahrar@gmail.com ou me retrouver sur LinkedIn.','Email me at mohamedalaebahrar@gmail.com or get in touch via LinkedIn.'],
  ['mobility','langues parlées|langues|anglais|espagnol|mobilité internationale|arabe|international mobility|languages spoken|languages|multilingual','#mobility p:last-child','Mobilité','International experience'],
  ['activities','activités|sport|échecs|guitare|TIPE|musique|loisirs|centres intérêt|Markov|hobbies|chess|guitar|music|interests','#activities p','Activités','Activities'],
  ['civic','engagement citoyen|bibliothèque|entraide|leadership|civic engagement|library|teamwork|community','#civic p','Engagement','Community'],
  ['labo','pertes Joule|simulateur|facteur de puissance|pourquoi augmenter tension|courant efficace|modèle triphasé|simulator|resistive losses|power factor|why raise voltage','#labo .head>p','Essayer le simulateur','Try the simulator'],
  ['projets','tes projets|projets techniques|exemples|projet réalisé|travaux|portfolio|engineering work|your projects|project list',null,'Mes projets','Projects','Quatre études portent sur le déséquilibre du réseau, l’onduleur ferroviaire, le raccordement photovoltaïque et le robot BoB.','Explore four studies covering voltage unbalance, a railway inverter, a solar grid connection and BoB the robot.']
 ];
 const ignore=new Set('le la les un une des quels quel quelle quelles tes ton ta vous tu de est du et as qu fait en au a sur the is what where do you i how can my your which me about in tell to an avec par plus ses mon sa se son que moi il elle je pour sais dans of s t d y l this it be at why pourquoi'.split(' '));
 const tokens=text=>text.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w&&!ignore.has(w));
 const features=text=>{
  const vector=new Map();
  for(const token of tokens(text)){
   vector.set(token,1.5);
   if(token.length<4)continue;
   const padded='^'+token+'$';
   for(let i=0;i<padded.length-2;i++)vector.set('~'+padded.slice(i,i+3),1/Math.sqrt(token.length));
  }
  return vector;
 };
 const corpus=data.flatMap((item,i)=>item[1].split('|').map(q=>({i,v:features(q)})));
 const counts=new Map();
 for(const {v} of corpus)for(const k of v.keys())counts.set(k,(counts.get(k)||0)+1);
 function normalize(v){
  let n=0;
  for(const [k,value] of v){
   const w=value*(1+Math.log((1+corpus.length)/(1+(counts.get(k)||0))));
   v.set(k,w);n+=w*w;
  }
  if(n)for(const [k,w] of v)v.set(k,w/Math.sqrt(n));
  return v;
 }
 corpus.forEach(row=>normalize(row.v));
 function match(q){
  const v=normalize(features(q));let best=null,score=.38;
  for(const row of corpus){
   let sim=0;for(const [k,w] of row.v)sim+=w*(v.get(k)||0);
   if(sim>score){score=sim;best=data[row.i]}
  }
  return best;
 }
 const field=$('#query'),box=$('.answer'),action=$('.answer button');
 function answer(){
  const item=match(field.value);
  box.hidden=false;
  $('.answer p').textContent=item?(item[2]?$(item[2]).textContent:item[en?6:5]):(en?'No matching answer. Try a topic such as “ONEE”, “SEF” or “inverter”, or contact me directly.':'Je n’ai pas trouvé de réponse assez proche. Essayez « ONEE », « SEF » ou « onduleur », ou écrivez-moi directement.');
  action.textContent=item?item[en?4:3]:en?'Contact':'Me contacter';
  const id=item?item[0]:'contact';delete action.dataset.go;delete action.dataset.open;
  action.dataset[document.getElementById(id).tagName==='DIALOG'?'open':'go']=id;
  action.scrollIntoView({block:'nearest'});
 }
 $('#ask').onsubmit=e=>{e.preventDefault();answer()};
 document.querySelectorAll('.suggestions button').forEach(b=>b.onclick=()=>{field.value=b.textContent;answer()});
})();
