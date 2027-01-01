// Rulers, regions, chapters and other fixed game data. Text pairs are [English, Hindi].
import {SHAPES} from './map-data.js';

// look: h headgear, hc its colour, s skin, m moustache, b beard, f female, r robe
export const RULERS = {
  prithviraj: {n:['Prithviraj Chauhan','पृथ्वीराज चौहान'], home:'delhi', c:'#e2483a', style:'attack', from:['Ajmer and Delhi','अजमेर और दिल्ली'],
    p:['Archer’s aim: 15 more seconds in every attack','अचूक निशाना: हर हमले में 15 सेकंड ज़्यादा'], look:{h:'turban',hc:'#e2483a',s:'#b97a4b',m:2,r:'#7d1f2d'}},
  pratap: {n:['Maharana Pratap','महाराणा प्रताप'], home:'mewar', c:'#f08a1d', style:'attack', from:['Mewar','मेवाड़'],
    p:['Never bows: 25 more seconds when defending','कभी न झुके: बचाव में 25 सेकंड ज़्यादा'], look:{h:'helmet',hc:'#c9ced6',s:'#b0713f',m:3,r:'#8c3b12'}},
  shivaji: {n:['Chhatrapati Shivaji Maharaj','छत्रपति शिवाजी महाराज'], home:'sahyadri', c:'#ff6a3d', style:'trick', from:['Maharashtra','महाराष्ट्र'],
    p:['Swift raids: one more march every turn','तेज़ छापे: हर बारी में एक और कूच'], look:{h:'jiretop',hc:'#d8432b',s:'#c08a5a',m:2,b:1,r:'#f2ead8'}},
  rajaraja: {n:['Rajaraja Chola','राजराज चोल'], home:'chola', c:'#c2185b', style:'solid', from:['Tamil Nadu','तमिलनाडु'],
    p:['Master of the seas: sails from any coast without a port','समुद्र का स्वामी: बंदरगाह के बिना भी समुद्री हमला'], look:{h:'crown',hc:'#f2b632',s:'#9a5f38',m:1,r:'#a3174b'}},
  krishnadevaraya: {n:['Krishnadevaraya','कृष्णदेवराय'], home:'vijayanagara', c:'#8e44ad', style:'solid', from:['Vijayanagara','विजयनगर'],
    p:['Golden empire: 20% more gold','स्वर्ण साम्राज्य: 20% ज़्यादा सोना'], look:{h:'kullayi',hc:'#f4efe2',s:'#a5683e',m:1,r:'#5f2a7d'}},
  rudrama: {n:['Rani Rudrama Devi','रानी रुद्रमा देवी'], home:'telangana', c:'#d63384', style:'solid', from:['Telangana','तेलंगाना'],
    p:['Fort builder: buildings cost half','दुर्ग निर्माता: इमारतें आधे दाम में'], look:{h:'crown',hc:'#f2b632',s:'#a96c42',f:1,r:'#b3256b'}},
  durgavati: {n:['Rani Durgavati','रानी दुर्गावती'], home:'gondwana', c:'#2e9e5b', style:'attack', from:['Gondwana','गोंडवाना'],
    p:['War elephants: a failed attack loses half as many troops','युद्ध हाथी: हारे हमले में आधा ही नुकसान'], look:{h:'veil',hc:'#2e9e5b',s:'#ad7145',f:1,r:'#c8452f'}},
  bhoj: {n:['Raja Bhoj','राजा भोज'], home:'malwa', c:'#c99a06', style:'trick', from:['Malwa','मालवा'],
    p:['Scholar king: one free hint in every battle','विद्वान राजा: हर युद्ध में एक संकेत मुफ़्त'], look:{h:'mukut',hc:'#f2b632',s:'#b97f50',m:1,b:1,r:'#2b5d8a'}},
  siddharaja: {n:['Siddharaja Jayasimha','सिद्धराज जयसिंह'], home:'gujarat', c:'#00897b', style:'trade', from:['Gujarat','गुजरात'],
    p:['Merchant ports: 8 more gold from each coastal region','व्यापारी बंदरगाह: हर तटीय प्रदेश से 8 सोना ज़्यादा'], look:{h:'turban',hc:'#0f9c8c',s:'#bb8153',m:1,r:'#e9dcc0'}},
  narasimhadeva: {n:['Narasimhadeva','नरसिंहदेव'], home:'kalinga', c:'#3f7fd6', style:'attack', from:['Odisha','ओडिशा'],
    p:['Sun chariot: army pieces cost a quarter less','सूर्य रथ: सेना के मोहरे एक-चौथाई सस्ते'], look:{h:'mukut',hc:'#f29a32',s:'#9d6239',m:2,r:'#24539b'}},
  lakshmana: {n:['Lakshmana Sena','लक्ष्मण सेन'], home:'bengal', c:'#5b9a1f', style:'solid', from:['Bengal','बंगाल'],
    p:['Court of poets: every alliance offer is accepted','कवियों की सभा: हर संधि प्रस्ताव स्वीकार'], look:{h:'mukut',hc:'#e8e2d0',s:'#b67c50',m:1,r:'#456f1b'}},
  lalitaditya: {n:['Lalitaditya','ललितादित्य'], home:'kashmir', c:'#4b6bdc', style:'trade', from:['Kashmir','कश्मीर'],
    p:['Long march: can attack over one region without a knight','लंबा कूच: घोड़े के बिना भी एक प्रदेश लाँघकर हमला'], look:{h:'crown',hc:'#d7e2f2',s:'#d3a079',m:1,b:1,r:'#2d3f8f'}},
  chakradhwaj: {n:['Chakradhwaj Singha','चक्रध्वज सिंह'], home:'kamarupa', c:'#00a3c4', style:'trick', from:['Assam','असम'],
    p:['River scouts: spies are free','नदी के गुप्तचर: जासूस मुफ़्त'], look:{h:'topknot',hc:'#f2b632',s:'#c8935f',m:1,r:'#0b6f88'}},
};
export const STYLES = {
  attack:['Attacks your king at every chance','हर मौके पर आपके राजा पर हमला'],
  solid:['Defends well and waits for a mistake','मज़बूत बचाव, आपकी गलती का इंतज़ार'],
  trick:['Sets traps and plays surprising moves','जाल बिछाना और चौंकाने वाली चालें'],
  trade:['Trades pieces and wins the endgame','मोहरों की अदला-बदली, फिर अंत में जीत'],
};
const meta = { // name, terrain, strength 1 to 5
  kashmir:[['Kashmir','कश्मीर'],'mountain',4], himachal:[['Himalaya','हिमालय'],'mountain',3], punjab:[['Panchanada','पंचनद'],'plain',2],
  delhi:[['Delhi','दिल्ली'],'plain',4], mewar:[['Mewar','मेवाड़'],'desert',4], marwar:[['Marwar','मारवाड़'],'desert',2],
  awadh:[['Awadh','अवध'],'plain',2], braj:[['Braj','ब्रज'],'plain',2], magadh:[['Magadh','मगध'],'plain',3], bengal:[['Bengal','बंगाल'],'coast',4],
  kamarupa:[['Kamarupa','कामरूप'],'forest',4], manipur:[['Manipur','मणिपुर'],'forest',2], gujarat:[['Gujarat','गुजरात'],'coast',4],
  gondwana:[['Gondwana','गोंडवाना'],'forest',4], malwa:[['Malwa','मालवा'],'plain',4], kosala:[['Dakshina Kosala','दक्षिण कोसल'],'forest',2],
  kalinga:[['Kalinga','कलिंग'],'coast',4], vidarbha:[['Vidarbha','विदर्भ'],'forest',2], sahyadri:[['Sahyadri','सह्याद्रि'],'mountain',4],
  telangana:[['Telangana','तेलंगाना'],'plain',4], andhra:[['Andhra','आंध्र'],'coast',3], vijayanagara:[['Vijayanagara','विजयनगर'],'mountain',4],
  kerala:[['Kerala','केरल'],'coast',2], chola:[['Chola Nadu','चोल नाडु'],'coast',4], pallava:[['Tondai Nadu','तोंडै नाडु'],'coast',2],
};
// label position tweaks [x,y]
const at = {mewar:[150,283],manipur:[532,312],bengal:[407,331],kamarupa:[530,243],andhra:[222,520],himachal:[201,134],kashmir:[165,60],gujarat:[72,331],kerala:[172,618],pallava:[238,567],awadh:[298,262],delhi:[168,196],magadh:[374,285],kalinga:[343,386],marwar:[112,222],telangana:[222,452],vidarbha:[228,391]};
export const COAST = ['gujarat','sahyadri','vijayanagara','kerala','chola','pallava','andhra','kalinga','bengal'];
export const REGIONS = {};
for (const s of SHAPES) REGIONS[s.id] = {id:s.id, d:s.d, c:at[s.id]||s.c, adj:s.adj, a:s.a, n:meta[s.id][0], ter:meta[s.id][1], tier:meta[s.id][2], sea:COAST.includes(s.id)};
export const IDS = SHAPES.map(s=>s.id);
export const HOME = {}; for (const k in RULERS) HOME[RULERS[k].home] = k;

export const TERRAIN = {
  forest:{n:['Forest','जंगल'], th:['fork'], w:['forks','फ़ोर्क']},
  mountain:{n:['Mountains','पहाड़'], th:['endgame'], w:['endgames','अंत का खेल']},
  desert:{n:['Desert','रेगिस्तान'], th:['pin','skewer','discovered'], w:['pins and skewers','पिन और स्क्यूअर']},
  plain:{n:['Plains','मैदान'], th:['mate'], w:['checkmates','शह और मात']},
  coast:{n:['Coast','समुद्र तट'], th:['hanging','sacrifice','promotion'], w:['winning material','मोहरे जीतना']},
};
export const LEVELS = [
  {id:'easy',n:['Easy','सरल'],time:120,rate:800,bot:1,atk:1,inc:.75,d:['Gentle puzzles and careless rivals','आसान पहेलियाँ, लापरवाह विरोधी']},
  {id:'normal',n:['Normal','सामान्य'],time:80,rate:1000,bot:2,atk:2,inc:1.5,d:['A fair fight','बराबरी की लड़ाई']},
  {id:'hard',n:['Hard','कठिन'],time:55,rate:1250,bot:3,atk:3,inc:2.1,d:['Clever rivals and deeper puzzles','चतुर विरोधी, गहरी पहेलियाँ']},
  {id:'expert',n:['Expert','महारथी'],time:40,rate:1550,bot:5,atk:3,inc:2.8,d:['For tournament players','टूर्नामेंट खिलाड़ियों के लिए']},
];
export const BUILD = {
  wall:{n:['Walls','दीवार'],cost:30,d:['20 more seconds when this region is attacked','यहाँ हमला होने पर 20 सेकंड ज़्यादा']},
  market:{n:['Market','बाज़ार'],cost:35,d:['8 more gold every turn','हर बारी 8 सोना ज़्यादा']},
  school:{n:['School','गुरुकुल'],cost:40,d:['One hint every turn','हर बारी एक संकेत']},
  port:{n:['Port','बंदरगाह'],cost:30,sea:1,d:['Attack other coasts by ship','जहाज़ से दूसरे तटों पर हमला']},
};
export const PIECES = {
  n:{n:['Knight','घोड़ा'],cost:40,max:2,d:['Jump over one region to attack','एक प्रदेश लाँघकर हमला करें']},
  b:{n:['Bishop','ऊँट'],cost:40,max:2,d:['Shows a hint in battle','युद्ध में संकेत दिखाता है']},
  r:{n:['Rook','हाथी'],cost:60,max:2,d:['Adds 20 seconds in battle','युद्ध में 20 सेकंड जोड़ता है']},
  q:{n:['Queen','वज़ीर'],cost:120,max:1,d:['Forgives one wrong move','एक गलत चाल माफ़']},
};
export const TITLES = [[0,'Sainik','सैनिक'],[60,'Ashvarohi','अश्वारोही'],[160,'Nayak','नायक'],[320,'Senapati','सेनापति'],[600,'Samanta','सामंत'],[1000,'Raja','राजा'],[1700,'Maharaja','महाराजा'],[2800,'Samrat','सम्राट']];
export const MEDALS = {
  first:[['First blood','पहली जीत'],['Win your first battle','पहला युद्ध जीतें']],
  streak:[['Five in a row','लगातार पाँच'],['Win 5 puzzle battles without a loss','बिना हारे 5 पहेली युद्ध जीतें']],
  forks:[['Forest hunter','जंगल का शिकारी'],['Solve 10 forks','10 फ़ोर्क हल करें']],
  boss:[['Fort breaker','दुर्ग भेदी'],['Beat a ruler in a fort battle','किसी शासक को किले के युद्ध में हराएँ']],
  mate:[['Perfect siege','अचूक घेराबंदी'],['Checkmate a ruler','किसी शासक को मात दें']],
  sea:[['Sea lord','समुद्र का स्वामी'],['Take a region by ship','जहाज़ से कोई प्रदेश जीतें']],
  betray:[['No friends','कोई मित्र नहीं'],['Break an alliance','संधि तोड़ें']],
  war:[['Conqueror','विजेता'],['Win a war','एक महायुद्ध जीतें']],
  hard:[['Against all odds','असंभव को संभव'],['Win a war on Hard or Expert','कठिन या महारथी स्तर पर महायुद्ध जीतें']],
  story:[['Student of chess','शतरंज का शिष्य'],['Finish 5 story chapters','कहानी के 5 अध्याय पूरे करें']],
  legend:[['Legend of Bharat','भारत की गाथा'],['Finish all 10 chapters','सभी 10 अध्याय पूरे करें']],
  daily:[['Every dawn','हर सुबह'],['Play the daily challenge 3 days in a row','लगातार 3 दिन दैनिक चुनौती खेलें']],
};
// Campaign: one chess idea per chapter
export const CHAPTERS = [
  {r:'siddharaja',th:['hanging'],rate:750,n:['The unguarded treasure','बिना पहरे का ख़ज़ाना'],idea:['Loose pieces','असुरक्षित मोहरे'],
   s:['The markets of Gujarat are rich, but the guards are asleep.','गुजरात के बाज़ार भरे हैं, पर पहरेदार सो रहे हैं।'],
   l:['A piece that nobody protects is free to take. Before every move, look for enemy pieces without a defender.','जिस मोहरे की रक्षा कोई नहीं करता, उसे मुफ़्त में लिया जा सकता है। हर चाल से पहले ऐसे मोहरे ढूँढें।']},
  {r:'durgavati',th:['fork'],rate:850,n:['Ambush in the forest','जंगल में घात'],idea:['The fork','फ़ोर्क'],
   s:['Gondwana’s forests hide a rider who can strike two camps at once.','गोंडवाना के जंगल में एक सवार छिपा है जो दो शिविरों पर एक साथ वार करता है।'],
   l:['A fork attacks two pieces with one move. Your opponent can save only one. Knights and queens are best at it.','फ़ोर्क में एक ही चाल दो मोहरों पर हमला करती है। विरोधी एक ही बचा सकता है। घोड़ा और वज़ीर इसमें सबसे अच्छे हैं।']},
  {r:'pratap',th:['mate1'],rate:800,n:['One arrow','एक ही तीर'],idea:['Checkmate in one','एक चाल में मात'],
   s:['In Mewar, a battle can end with a single arrow.','मेवाड़ में युद्ध एक ही तीर से ख़त्म हो सकता है।'],
   l:['Look at every check first. It is checkmate when the king cannot move, the check cannot be blocked and the attacker cannot be taken.','पहले हर शह देखें। मात तब होती है जब राजा हट न सके, शह रोकी न जा सके और हमलावर को मारा न जा सके।']},
  {r:'bhoj',th:['pin','skewer'],rate:1000,n:['The chained guard','जंजीर में बँधा पहरेदार'],idea:['Pins and skewers','पिन और स्क्यूअर'],
   s:['Raja Bhoj’s guard dares not step aside, because his king stands behind him.','राजा भोज का पहरेदार हट नहीं सकता, क्योंकि उसके पीछे राजा खड़ा है।'],
   l:['A pinned piece cannot move without exposing a bigger one behind it. Use bishops, rooks and queens along open lines.','पिन हुआ मोहरा हटे तो पीछे का बड़ा मोहरा खुल जाता है। खुली लाइनों पर ऊँट, हाथी और वज़ीर का प्रयोग करें।']},
  {r:'lakshmana',th:['backrank','mate1','mate2'],rate:950,n:['The locked palace','बंद महल'],idea:['Back-rank mate','पिछली पंक्ति की मात'],
   s:['The palace walls protect the king, and they also trap him.','महल की दीवारें राजा को बचाती हैं, और उसे क़ैद भी करती हैं।'],
   l:['A castled king behind his own pawns has no way out. A rook or queen on the last row can finish the game.','अपने ही प्यादों के पीछे राजा के पास रास्ता नहीं होता। आख़िरी पंक्ति पर हाथी या वज़ीर खेल ख़त्म कर सकता है।']},
  {r:'chakradhwaj',th:['discovered'],rate:1150,n:['Boats in the mist','कोहरे में नावें'],idea:['Discovered attack','छिपा हुआ हमला'],
   s:['One boat moves away on the Brahmaputra, and the archers behind it open fire.','ब्रह्मपुत्र पर एक नाव हटती है और पीछे से तीर बरसते हैं।'],
   l:['When one piece moves, it can open a line for the piece behind it. You make two threats with one move.','एक मोहरा हटकर पीछे वाले मोहरे की लाइन खोल सकता है। एक चाल से दो ख़तरे बनते हैं।']},
  {r:'rudrama',th:['mate2'],rate:1100,n:['Two gates','दो द्वार'],idea:['Checkmate in two','दो चाल में मात'],
   s:['Warangal has two gates. Force the first one and the second will open.','वारंगल के दो द्वार हैं। पहला तोड़ो, दूसरा खुल जाएगा।'],
   l:['Find a move that leaves only one answer, then finish. Checks and captures limit the replies most.','ऐसी चाल ढूँढें जिसका एक ही जवाब हो, फिर मात दें। शह और मार सबसे कम जवाब छोड़ती हैं।']},
  {r:'krishnadevaraya',th:['sacrifice'],rate:1250,n:['The golden gift','सोने का उपहार'],idea:['The sacrifice','बलिदान'],
   s:['Vijayanagara gives away gold to win an empire.','विजयनगर साम्राज्य जीतने के लिए सोना लुटा देता है।'],
   l:['Giving up a piece is right when you can see what you get back. Count the moves to the end before you play it.','मोहरा देना तब सही है जब आप देख सकें कि बदले में क्या मिलेगा। चलने से पहले अंत तक गिनें।']},
  {r:'rajaraja',th:['promotion','endgame'],rate:1200,n:['The long voyage','लंबी यात्रा'],idea:['Pawn endgames','प्यादों का अंत'],
   s:['A small boat that reaches the far shore becomes a warship.','दूर किनारे तक पहुँची छोटी नाव युद्धपोत बन जाती है।'],
   l:['In the endgame, a passed pawn is worth more every step. Bring your king along and clear the path.','अंत के खेल में आगे बढ़ता प्यादा हर क़दम पर क़ीमती होता है। राजा को साथ लाएँ और रास्ता साफ़ करें।']},
  {r:'lalitaditya',th:['mate3','mate2','sacrifice','fork'],rate:1450,n:['The throne of Bharat','भारत का सिंहासन'],idea:['Everything together','सब कुछ एक साथ'],
   s:['Beyond the snow waits the last king, who has never lost a war.','बर्फ़ के पार आख़िरी राजा है, जो कभी युद्ध नहीं हारा।'],
   l:['Nobody tells you the theme now. Check every check, capture and threat, in that order.','अब कोई विषय नहीं बताएगा। पहले हर शह, फिर हर मार, फिर हर धमकी देखें।']},
];
export const INTRO = [
  ['Long ago, Bharat was a land of many kingdoms.','बहुत समय पहले, भारत अनेक राज्यों की भूमि था।'],
  ['Every fort wanted the throne, and the wars never ended.','हर दुर्ग सिंहासन चाहता था, और युद्ध कभी थमते नहीं थे।'],
  ['Then the wise brought out an old game of this land: Chaturanga.','तब विद्वान इस धरती का एक पुराना खेल लेकर आए: चतुरंग।'],
  ['From that day, every battle would be fought on 64 squares.','उस दिन से हर युद्ध 64 खानों पर लड़ा जाने लगा।'],
  ['Thirteen rulers from many ages have answered the call.','अनेक युगों के तेरह शासकों ने चुनौती स्वीकार की।'],
  ['Only one will become Samrat. Will it be you?','सम्राट केवल एक बनेगा। क्या वह आप होंगे?'],
];
export const LINES = {
  hi:[['I am {n}. Show me your skill.','मैं हूँ {n}। अपना कौशल दिखाओ।'],['You have marched far. You will go no further.','बहुत दूर आ गए हो। अब आगे नहीं जाओगे।'],['My fort has never fallen. Make your move.','मेरा दुर्ग कभी नहीं गिरा। चाल चलो।']],
  win:[['Well fought. The fort is yours.','अच्छा लड़े। यह दुर्ग अब तुम्हारा है।'],['You play like a true king.','तुम सच्चे राजा की तरह खेलते हो।']],
  lose:[['Go home and train. Then come back.','लौट जाओ, अभ्यास करो, फिर आना।'],['My walls still stand.','मेरी दीवारें अब भी खड़ी हैं।']],
};
