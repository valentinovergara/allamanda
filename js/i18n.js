// El idioma sale del país desde el que se abre la página. El país se deduce de la zona horaria
// del dispositivo, así que no hay consultas de IP ni servicios externos. La persona puede cambiarlo y se recuerda.
const T={
es:{title:'Allamanda viva',loading:'Sembrando la enredadera…',scene:'Escena 3D de una enredadera Allamanda cathartica. Arrastra para rotar.',controls:'Controles',language:'Idioma',
  general:'Vista general',closeup:'Flor de cerca',spin:'Girar',spinStop:'Detener giro',photo:'Modo foto',developing:'Revelando {0} %',photoDone:'Foto lista',save:'Guardar imagen',
  plant:'Planta',color:'Color',light:'Luz',lightEnv:'Luz y entorno',play:'Ver crecer y florecer',stop:'Detener',newPlant:'Generar otra planta',
  support:'Soporte',arch:'Arco',obelisk:'Obelisco',trellis:'Celosía',varieties:'Variedades',petals:'Pétalos',edge:'Borde',throat:'Garganta',leaves:'Follaje',
  env:'Entorno',garden:'Jardín',studio:'Estudio',moods:'Momentos',overcast:'Nublado',sunny:'Pleno sol',dawn:'Amanecer',golden:'Hora dorada',night:'Noche',
  'l.bloom':'Floración','l.growth':'Crecimiento','l.abund':'Cantidad de flores','l.lush':'Frondosidad','l.wind':'Viento','l.dew':'Rocío','l.hour':'Hora del día','l.az':'Dirección de la luz','l.cloud':'Nubes','l.power':'Intensidad','l.temp':'Temperatura','l.fill':'Luz ambiente','l.spot':'Foco cálido','l.blur':'Desenfoque al acercar',
  bloom:['Sin botones','Botones verdes','Botones maduros','Desenrollándose','Abriendo','Plena flor'],wind:['Quieto','Brisa','Viento','Ventarrón'],cloud:['Despejado','Algunas','Parcial','Nublado'],temp:['Neutra','Cálida','Fría'],
  sprout:'Brote',vines:'guías de {0} m',dry:'Seco',off:'Apagado',
  'var.jardin':'La de mi jardín, rosa y violeta','var.amarilla':'Amarilla, la especie silvestre','var.hendersonii':'Hendersonii, dorado intenso','var.crema':'Crema','var.rojo':'Rojo vino','var.purpura':'Púrpura, como A. blanchetii','var.azul':'Azul, imposible en la naturaleza','var.propia':'Tu propia variedad',
  noWebgl:'Este navegador no tiene WebGL activo, y la escena 3D lo necesita. Prueba con otro navegador o activa la aceleración gráfica.',noFlowers:'Todavía no hay flores: sube Crecimiento y Floración',saveFail:'La imagen no se guardó. Puedes intentarlo de nuevo.',logTitle:'Log del proyecto',close:'Cerrar'},
en:{title:'Living Allamanda',loading:'Planting the vine…',scene:'3D scene of an Allamanda cathartica vine. Drag to rotate.',controls:'Controls',language:'Language',
  general:'Full view',closeup:'Flower close-up',spin:'Spin',spinStop:'Stop spin',photo:'Photo mode',developing:'Developing {0}%',photoDone:'Photo ready',save:'Save image',
  plant:'Plant',color:'Color',light:'Light',lightEnv:'Light and setting',play:'Watch it grow and bloom',stop:'Stop',newPlant:'Grow another plant',
  support:'Support',arch:'Arch',obelisk:'Obelisk',trellis:'Trellis',varieties:'Varieties',petals:'Petals',edge:'Edge',throat:'Throat',leaves:'Leaves',
  env:'Setting',garden:'Garden',studio:'Studio',moods:'Moments',overcast:'Overcast',sunny:'Full sun',dawn:'Dawn',golden:'Golden hour',night:'Night',
  'l.bloom':'Bloom','l.growth':'Growth','l.abund':'Number of flowers','l.lush':'Foliage density','l.wind':'Wind','l.dew':'Dew','l.hour':'Time of day','l.az':'Light direction','l.cloud':'Clouds','l.power':'Intensity','l.temp':'Temperature','l.fill':'Ambient light','l.spot':'Warm spotlight','l.blur':'Close-up blur',
  bloom:['No buds','Green buds','Ripe buds','Unfurling','Opening','Full bloom'],wind:['Still','Breeze','Wind','Gale'],cloud:['Clear','A few','Partly cloudy','Overcast'],temp:['Neutral','Warm','Cool'],
  sprout:'Sprout',vines:'{0} m vines',dry:'Dry',off:'Off',
  'var.jardin':'From my garden, pink and violet','var.amarilla':'Yellow, the wild species','var.hendersonii':'Hendersonii, deep gold','var.crema':'Cream','var.rojo':'Wine red','var.purpura':'Purple, like A. blanchetii','var.azul':'Blue, impossible in nature','var.propia':'Your own variety',
  noWebgl:'WebGL is off in this browser, and the 3D scene needs it. Try another browser or turn on graphics acceleration.',noFlowers:'No flowers yet: raise Growth and Bloom',saveFail:'The image wasn’t saved. You can try again.',logTitle:'Project log',close:'Close'},
pt:{title:'Alamanda viva',loading:'Plantando a trepadeira…',scene:'Cena 3D de uma trepadeira Allamanda cathartica. Arraste para girar.',controls:'Controles',language:'Idioma',
  general:'Vista geral',closeup:'Flor de perto',spin:'Girar',spinStop:'Parar giro',photo:'Modo foto',developing:'Revelando {0} %',photoDone:'Foto pronta',save:'Salvar imagem',
  plant:'Planta',color:'Cor',light:'Luz',lightEnv:'Luz e ambiente',play:'Ver crescer e florescer',stop:'Parar',newPlant:'Gerar outra planta',
  support:'Suporte',arch:'Arco',obelisk:'Obelisco',trellis:'Treliça',varieties:'Variedades',petals:'Pétalas',edge:'Borda',throat:'Garganta',leaves:'Folhas',
  env:'Ambiente',garden:'Jardim',studio:'Estúdio',moods:'Momentos',overcast:'Nublado',sunny:'Sol pleno',dawn:'Amanhecer',golden:'Hora dourada',night:'Noite',
  'l.bloom':'Floração','l.growth':'Crescimento','l.abund':'Quantidade de flores','l.lush':'Densidade das folhas','l.wind':'Vento','l.dew':'Orvalho','l.hour':'Hora do dia','l.az':'Direção da luz','l.cloud':'Nuvens','l.power':'Intensidade','l.temp':'Temperatura','l.fill':'Luz ambiente','l.spot':'Foco quente','l.blur':'Desfoque de perto',
  bloom:['Sem botões','Botões verdes','Botões maduros','Desenrolando','Abrindo','Plena floração'],wind:['Parado','Brisa','Vento','Ventania'],cloud:['Limpo','Algumas','Parcial','Nublado'],temp:['Neutra','Quente','Fria'],
  sprout:'Broto',vines:'ramos de {0} m',dry:'Seco',off:'Apagado',
  'var.jardin':'A do meu jardim, rosa e violeta','var.amarilla':'Amarela, a espécie silvestre','var.hendersonii':'Hendersonii, dourado intenso','var.crema':'Creme','var.rojo':'Vinho','var.purpura':'Roxa, como A. blanchetii','var.azul':'Azul, impossível na natureza','var.propia':'Sua própria variedade',
  noWebgl:'O WebGL está desativado neste navegador, e a cena 3D precisa dele. Tente outro navegador ou ative a aceleração gráfica.',noFlowers:'Ainda não há flores: aumente Crescimento e Floração',saveFail:'A imagem não foi salva. Você pode tentar de novo.',logTitle:'Log do projeto',close:'Fechar'}};

export const LANGS=Object.keys(T);
// zonas horarias de los países de habla hispana y portuguesa; el resto del mundo ve inglés
const ES=/^(America\/(Bogota|Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana|Ensenada|Santa_Isabel|Guatemala|El_Salvador|Tegucigalpa|Managua|Costa_Rica|Panama|Havana|Santo_Domingo|Puerto_Rico|Caracas|Guayaquil|Lima|La_Paz|Asuncion|Montevideo|Santiago|Punta_Arenas|Coyhaique|Argentina\/.+|Buenos_Aires|Cordoba|Rosario|Mendoza|Catamarca|Jujuy)|Pacific\/(Galapagos|Easter)|Europe\/Madrid|Atlantic\/Canary|Africa\/(Ceuta|Malabo)|Mexico\/.+|Chile\/.+|Cuba)$/;
const PT=/^(America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Porto_Acre|Rio_Branco|Boa_Vista|Araguaina|Santarem|Eirunepe|Noronha)|Brazil\/.+|Europe\/Lisbon|Portugal|Atlantic\/(Azores|Madeira|Cape_Verde)|Africa\/(Luanda|Maputo|Bissau|Sao_Tome)|Asia\/Dili)$/;
export function detect(tz=Intl.DateTimeFormat().resolvedOptions().timeZone,nav=navigator.language){
  if(ES.test(tz))return'es';if(PT.test(tz))return'pt';
  if(!tz||/^(UTC|Etc\/)/.test(tz)){const l=(nav||'').slice(0,2);return T[l]?l:'en'}
  return'en'}
const KEY='allamanda-idioma';
let cur;try{cur=localStorage.getItem(KEY)}catch{}
if(!T[cur])cur=detect();
export const lang=()=>cur;
export function setLang(l){cur=l;try{localStorage.setItem(KEY,l)}catch{}}
export function t(k,v){let s=T[cur][k];if(s===undefined){const i=k.lastIndexOf('.');s=T[cur][k.slice(0,i)]?.[k.slice(i+1)]}return v===undefined?s:s.replace('{0}',v)}
export function translatePage(){document.documentElement.lang=cur;document.title=t('title');
  for(const e of document.querySelectorAll('[data-i18n]'))e.textContent=t(e.dataset.i18n);
  for(const e of document.querySelectorAll('[data-i18n-aria]'))e.setAttribute('aria-label',t(e.dataset.i18nAria))}
