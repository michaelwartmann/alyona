// ALL LESSON CONTENT LIVES HERE. This is the file to change when you want Alyona to teach something new.
// How words are written: the word, then the same word with the stressed vowel in CAPITALS (кОт), then the meaning.

// Letters: [capital, how it sounds, what the voice says]
const FRIENDS=[['А','a','а'],['К','k','ка'],['М','m','эм'],['О','o','о'],['Т','t','тэ'],['Е','je','е']];
const LIARS=[['В','w','вэ'],['Н','n','эн'],['Р','r','эр'],['С','s','эс'],['У','u','у'],['Х','ch','ха']];
const NEW=[['И','i','и'],['П','p','пэ'],['Л','l','эль'],['Д','d','дэ'],['Ф','f','эф'],['Ц','z','цэ'],['Ш','sch','ша'],['Я','ja','я']];

// Reading quiz: [WORD, stressed, right meaning, [two wrong meanings]]
const W1=[['КОТ','кОт',{de:'Katze',en:'cat'},[{de:'Kot',en:'dirt'},{de:'Ente',en:'duck'}]],['ТОМАТ','томАт',{de:'Tomate',en:'tomato'},[{de:'Atom',en:'atom'},{de:'Motte',en:'moth'}]],['МАМА','мАма',{de:'Mama',en:'mom'},[{de:'Oma',en:'grandma'},{de:'Tante',en:'aunt'}]]];
const W2=[['МОТОР','мотОр',{de:'Motor',en:'engine'},[{de:'Monitor',en:'monitor'},{de:'Moor',en:'swamp'}]],['ХОР','хОр',{de:'Chor',en:'choir'},[{de:'Hof',en:'yard'},{de:'Ohr',en:'ear'}]],['КОСМОС','кОсмос',{de:'Weltall',en:'space'},[{de:'Kosmetik',en:'make-up'},{de:'Kasse',en:'till'}]],['ТРАКТОР','трАктор',{de:'Traktor',en:'tractor'},[{de:'Trichter',en:'funnel'},{de:'Tracht',en:'costume'}]]];
const W3=[['ТАКСИ','таксИ',{de:'Taxi',en:'taxi'},[{de:'Dachs',en:'badger'},{de:'Tasse',en:'cup'}]],['ПИЦЦА','пИцца',{de:'Pizza',en:'pizza'},[{de:'Pilz',en:'mushroom'},{de:'Platz',en:'square'}]],['ПАРК','пАрк',{de:'Park',en:'park'},[{de:'Paket',en:'parcel'},{de:'Paar',en:'couple'}]],['ЛАМПА','лАмпа',{de:'Lampe',en:'lamp'},[{de:'Lama',en:'llama'},{de:'Lappen',en:'rag'}]],['ШОКОЛАД','шоколАд',{de:'Schokolade',en:'chocolate'},[{de:'Schock',en:'shock'},{de:'Schale',en:'bowl'}]]];

// Café menu: [WORD, stressed, price]
const MENU=[['КОФЕ','кОфе','150 ₽'],['КАКАО','какАо','170 ₽'],['ПИЦЦА','пИцца','490 ₽'],['ТОРТ','тОрт','220 ₽']];

// Speaking trainer: [sentence, stressed, meaning, video in media/ where her lips match, or null]. {n} is the learner's name.
const SENT=[
 ['Привет!','привЕт!',{de:'Hallo!',en:'Hi!'},'say-privet'],
 ['Меня зовут {n}.','менЯ зовУт {n}.',{de:'Ich heiße {n}.',en:'My name is {n}.'},null],
 ['Как дела?','как делА?',{de:'Wie geht’s?',en:'How are you?'},'say-kakdela'],
 ['Хорошо, спасибо.','хорошО, спасИбо.',{de:'Gut, danke.',en:'Good, thanks.'},'say-horosho'],
 ['Я из Германии.','я из гермАнии.',{de:'Ich komme aus Deutschland.',en:'I’m from Germany.'},'say-germania'],
 ['Я учу русский.','я учУ рУсский.',{de:'Ich lerne Russisch.',en:'I’m learning Russian.'},'say-uchu'],
 ['Очень приятно!','Очень приЯтно!',{de:'Freut mich!',en:'Nice to meet you!'},'say-priyatno'],
 ['Пока!','покА!',{de:'Tschüss!',en:'Bye!'},'say-poka']
];
const PRAISE=['Отлично!','Молодец!','Класс!','Хорошо!','Правильно!'];

// Common first names in Cyrillic (everything else is written by rule)
const NAMES={michael:'Михаэль',marvin:'Марвин',thomas:'Томас',stefan:'Штефан',stephan:'Штефан',christian:'Кристиан',julia:'Юлия',sophie:'Софи',lukas:'Лукас',jonas:'Йонас',paul:'Пауль',anna:'Анна',maria:'Мария',peter:'Петер',sebastian:'Себастьян',alexander:'Александр',daniel:'Даниэль',david:'Давид',felix:'Феликс',max:'Макс',tim:'Тим',jan:'Ян',kim:'Ким',lisa:'Лиза',laura:'Лаура',sarah:'Сара',hannah:'Ханна',lena:'Лена',leon:'Леон',ben:'Бен',finn:'Финн',noah:'Ноа',emma:'Эмма',mia:'Миа',nina:'Нина',alina:'Алина',rudi:'Руди',monika:'Моника',markus:'Маркус',martin:'Мартин',andreas:'Андреас',frank:'Франк',jürgen:'Юрген',uwe:'Уве',klaus:'Клаус',sven:'Свен',tobias:'Тобиас',florian:'Флориан',kevin:'Кевин',dennis:'Деннис',erik:'Эрик',eric:'Эрик',niklas:'Никлас',moritz:'Мориц',johannes:'Йоханнес',katharina:'Катарина',christina:'Кристина',nicole:'Николь',sandra:'Сандра'};
