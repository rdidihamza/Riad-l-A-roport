/* ═══════════════════════════════════════════════════════
   RIAD L'AÉROPORT — Main JavaScript
   Includes: Header, Mobile Menu, Reveal, Nav, Chatbot
═══════════════════════════════════════════════════════ */

/* ─── HEADER: transparent → dark on scroll ──────────── */
const hdr = document.getElementById('hdr');
window.addEventListener('scroll', () => {
  hdr.classList.toggle('stuck', window.scrollY > 60);
});

/* ─── MOBILE MENU ────────────────────────────────────── */
document.getElementById('menuBtn').addEventListener('click', () => {
  document.getElementById('mobMenu').classList.add('open');
});
document.getElementById('menuClose').addEventListener('click', () => {
  document.getElementById('mobMenu').classList.remove('open');
});
function closeMob() {
  document.getElementById('mobMenu').classList.remove('open');
}

/* ─── SCROLL REVEAL ──────────────────────────────────── */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

document.querySelectorAll('[data-reveal]').forEach(el => revealObs.observe(el));

/* ─── STICKY SECTION NAV — active highlight ──────────── */
const sections = ['about', 'rooms', 'amenities', 'gallery', 'reviews', 'location', 'contact'];
const navLinks = document.querySelectorAll('.snav__a');

const secObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle('on', a.dataset.sec === e.target.id));
    }
  });
}, { threshold: 0.2, rootMargin: '-80px 0px -42% 0px' });

sections.forEach(id => {
  const el = document.getElementById(id);
  if (el) secObs.observe(el);
});

/* ─── NEWSLETTER ─────────────────────────────────────── */
function handleNL(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  const inp = e.target.querySelector('input');
  btn.textContent = 'Merci ✓';
  btn.style.background = '#025F56';
  inp.value = '';
  setTimeout(() => {
    btn.textContent = "S'abonner";
    btn.style.background = '';
  }, 3000);
}

/* ═══════════════════════════════════════════════════════
   CHATBOT ENGINE
   Rule-based · No API key · Multilingual (FR/EN/AR/ES/DE/IT/PT/NL/...)
═══════════════════════════════════════════════════════ */

const LS_KEY = 'riad_chat_v3';
let cbOpen   = false;
let history  = [];

try { history = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch(e) {}

/* ── Intent database ─────────────────────────────────── */
const intents = [
  {
    id: 'greeting',
    kw: ['bonjour','salut','salam','hello','hi','hey','bonsoir','coucou','hola','ciao','ola',
         'guten tag','guten morgen','merhaba','مرحبا','سلام','你好','こんにちは','안녕','привет','ahlan'],
    fr: 'Bonjour! 👋 Bienvenue au <strong>Riad l\'Aéroport</strong>!<br>Je suis disponible <strong>24h/24, 7j/7</strong> pour répondre à vos questions en français, anglais, arabe et bien d\'autres langues. Comment puis-je vous aider?',
    en: 'Hello! 👋 Welcome to <strong>Riad l\'Aeroport</strong>!<br>I\'m available <strong>24/7</strong> to help you in multiple languages. What can I assist you with?',
    ar: 'مرحباً! 👋 أهلاً بك في <strong>رياض المطار بمراكش</strong>!<br>أنا متاح <strong>24/7</strong> للإجابة على أسئلتك. كيف يمكنني مساعدتك؟',
    es: '¡Hola! 👋 ¡Bienvenido al <strong>Riad l\'Aeroport</strong>!<br>Estoy disponible <strong>24/7</strong> para ayudarle. ¿En qué puedo asistirle?',
    de: 'Hallo! 👋 Willkommen im <strong>Riad l\'Aeroport</strong>!<br>Ich bin <strong>24/7</strong> für Sie da. Wie kann ich Ihnen helfen?',
    it: 'Ciao! 👋 Benvenuto al <strong>Riad l\'Aeroport</strong>!<br>Sono disponibile <strong>24/7</strong> per aiutarti. Come posso assisterti?',
    pt: 'Olá! 👋 Bem-vindo ao <strong>Riad l\'Aeroport</strong>!<br>Estou disponível <strong>24/7</strong> para ajudá-lo. Como posso ajudar?',
    nl: 'Hallo! 👋 Welkom bij <strong>Riad l\'Aeroport</strong>!<br>Ik ben <strong>24/7</strong> beschikbaar om u te helpen. Hoe kan ik u assisteren?'
  },
  {
    id: 'price',
    kw: ['prix','tarif','coût','combien','price','cost','rate','mad','dirham','nuit','night',
         'tarifa','precio','preis','سعر','كم','prezzo','preço','prijs','cena','стоимость','fiyat'],
    fr: '🏷️ Nos tarifs commencent à <strong>616 MAD/nuit</strong> (~€57) sur Booking.com avec annulation gratuite.<br>Sur Agoda à partir de <strong>660 MAD/nuit</strong>.<br><br>Souhaitez-vous réserver maintenant?',
    en: '🏷️ Rates start from <strong>616 MAD/night</strong> (~€57) on Booking.com with free cancellation.<br>On Agoda from <strong>660 MAD/night</strong>.<br><br>Ready to book?',
    ar: '🏷️ تبدأ الأسعار من <strong>616 درهم/ليلة</strong> (~57€) على Booking.com مع إلغاء مجاني.<br>على Agoda من <strong>660 درهم/ليلة</strong>.',
    es: '🏷️ Los precios empiezan desde <strong>616 MAD/noche</strong> (~€57) en Booking.com con cancelación gratuita.<br>En Agoda desde <strong>660 MAD/noche</strong>.',
    de: '🏷️ Die Preise beginnen ab <strong>616 MAD/Nacht</strong> (~€57) auf Booking.com mit kostenloser Stornierung.<br>Auf Agoda ab <strong>660 MAD/Nacht</strong>.',
    it: '🏷️ I prezzi partono da <strong>616 MAD/notte</strong> (~€57) su Booking.com con cancellazione gratuita.<br>Su Agoda da <strong>660 MAD/notte</strong>.',
    pt: '🏷️ Os preços começam em <strong>616 MAD/noite</strong> (~€57) no Booking.com com cancelamento gratuito.<br>No Agoda a partir de <strong>660 MAD/noite</strong>.',
    nl: '🏷️ Prijzen starten vanaf <strong>616 MAD/nacht</strong> (~€57) op Booking.com met gratis annulering.<br>Op Agoda vanaf <strong>660 MAD/nacht</strong>.'
  },
  {
    id: 'airport',
    kw: ['aéroport','aeroport','airport','menara','navette','shuttle','taxi','transfert',
         'distance','loin','proche','walk','marche','مطار','navetta','aeropuerto',
         'flughafen','luchthaven','aeroporto','flughafen','аэропорт','havalimanı'],
    fr: '✈️ Nous sommes à <strong>6 minutes en taxi</strong> ou 25 minutes à pied de l\'aéroport Menara de Marrakech.<br><br>⚠️ Notre <strong>navette est fortement conseillée</strong> — le riad n\'a pas d\'enseigne visible et plusieurs clients sans navette se sont perdus! Réservez-la lors de votre réservation.',
    en: '✈️ We\'re <strong>6 minutes by taxi</strong> or 25 min walk from Marrakech Menara Airport.<br><br>⚠️ Our <strong>shuttle is highly recommended</strong> — there\'s no sign outside and guests who skipped it often got lost! Book it with your reservation.',
    ar: '✈️ نحن على بعد <strong>6 دقائق بالتاكسي</strong> أو 25 دقيقة سيراً من مطار مراكش المنارة.<br><br>⚠️ <strong>خدمة النقل موصى بها بشدة</strong> — لا توجد لافتة خارجية وكثير من النزلاء تاهوا بدونها!',
    es: '✈️ Estamos a <strong>6 minutos en taxi</strong> o 25 min a pie del aeropuerto Menara.<br><br>⚠️ Nuestro <strong>servicio de transporte es muy recomendado</strong> — no hay letrero exterior y muchos huéspedes se pierden sin él.',
    de: '✈️ Wir sind <strong>6 Minuten mit dem Taxi</strong> oder 25 Min. zu Fuß vom Flughafen Menara entfernt.<br><br>⚠️ Unser <strong>Shuttle wird dringend empfohlen</strong> — kein Schild außen, viele Gäste haben sich ohne ihn verirrt!',
    it: '✈️ Siamo a <strong>6 minuti in taxi</strong> o 25 min a piedi dall\'aeroporto Menara.<br><br>⚠️ Il nostro <strong>servizio navetta è caldamente consigliato</strong> — nessun cartello fuori e molti ospiti si perdono senza di esso!',
    pt: '✈️ Estamos a <strong>6 minutos de táxi</strong> ou 25 min a pé do aeroporto Menara.<br><br>⚠️ Nosso <strong>serviço de transporte é altamente recomendado</strong> — sem placa externa e muitos hóspedes se perdem sem ele!',
    nl: '✈️ Wij zijn <strong>6 minuten met de taxi</strong> of 25 min lopen van de luchthaven Menara.<br><br>⚠️ Onze <strong>shuttle wordt sterk aanbevolen</strong> — geen bord buiten en veel gasten verdwalen zonder!'
  },
  {
    id: 'booking',
    kw: ['réserver','reserver','réservation','reservation','book','booking','disponible',
         'dispo','available','reservar','buchen','prenota','reservar','reservar','حجز','rezervasyon'],
    fr: '📅 Vous pouvez réserver via:<br>• <strong>Booking.com</strong> — 616 MAD, annulation gratuite<br>• <strong>Agoda</strong> — 660 MAD, annulation gratuite<br>• <strong>WhatsApp direct</strong> — pour le meilleur tarif',
    en: '📅 Book via:<br>• <strong>Booking.com</strong> — 616 MAD, free cancellation<br>• <strong>Agoda</strong> — 660 MAD, free cancellation<br>• <strong>Direct WhatsApp</strong> — for the best rate',
    ar: '📅 يمكنك الحجز عبر:<br>• <strong>Booking.com</strong> — 616 درهم، إلغاء مجاني<br>• <strong>Agoda</strong> — 660 درهم، إلغاء مجاني<br>• <strong>واتساب مباشر</strong> — للحصول على أفضل سعر',
    es: '📅 Reserve a través de:<br>• <strong>Booking.com</strong> — 616 MAD, cancelación gratuita<br>• <strong>Agoda</strong> — 660 MAD, cancelación gratuita<br>• <strong>WhatsApp directo</strong> — mejor tarifa',
    de: '📅 Buchen Sie über:<br>• <strong>Booking.com</strong> — 616 MAD, kostenlose Stornierung<br>• <strong>Agoda</strong> — 660 MAD, kostenlose Stornierung<br>• <strong>WhatsApp direkt</strong> — bester Preis',
    it: '📅 Prenota tramite:<br>• <strong>Booking.com</strong> — 616 MAD, cancellazione gratuita<br>• <strong>Agoda</strong> — 660 MAD, cancellazione gratuita<br>• <strong>WhatsApp diretto</strong> — tariffa migliore',
    pt: '📅 Reserve via:<br>• <strong>Booking.com</strong> — 616 MAD, cancelamento gratuito<br>• <strong>Agoda</strong> — 660 MAD, cancelamento gratuito<br>• <strong>WhatsApp direto</strong> — melhor tarifa',
    nl: '📅 Boek via:<br>• <strong>Booking.com</strong> — 616 MAD, gratis annulering<br>• <strong>Agoda</strong> — 660 MAD, gratis annulering<br>• <strong>WhatsApp direct</strong> — beste prijs'
  },
  {
    id: 'checkin',
    kw: ['check-in','checkin','check in','arrivée','arrivee','check-out','checkout',
         'check out','départ','depart','heure','arrival','departure','time','horaire',
         'وقت','hora llegada','ankunft','arrivo','chegada','aankomst'],
    fr: '🕐 Check-in: <strong>14h00</strong> | Check-out: <strong>12h00</strong>.<br>Pour les arrivées tardives, contactez-nous via WhatsApp — nous sommes très flexibles!',
    en: '🕐 Check-in: <strong>2:00 PM</strong> | Check-out: <strong>12:00 PM</strong>.<br>For late arrivals, contact us via WhatsApp — we\'re very flexible!',
    ar: '🕐 تسجيل الوصول: <strong>14:00</strong> | المغادرة: <strong>12:00</strong>.<br>للوصول المتأخر، تواصل معنا عبر واتساب — نحن مرنون جداً!',
    es: '🕐 Check-in: <strong>14:00</strong> | Check-out: <strong>12:00</strong>.<br>Para llegadas tardías, contáctenos por WhatsApp — ¡somos muy flexibles!',
    de: '🕐 Check-in: <strong>14:00 Uhr</strong> | Check-out: <strong>12:00 Uhr</strong>.<br>Bei Spätankünften per WhatsApp kontaktieren — wir sind sehr flexibel!',
    it: '🕐 Check-in: <strong>14:00</strong> | Check-out: <strong>12:00</strong>.<br>Per arrivi in ritardo, contattateci via WhatsApp — siamo molto flessibili!',
    pt: '🕐 Check-in: <strong>14:00</strong> | Check-out: <strong>12:00</strong>.<br>Para chegadas tardias, contacte-nos via WhatsApp — somos muito flexíveis!',
    nl: '🕐 Check-in: <strong>14:00</strong> | Check-out: <strong>12:00</strong>.<br>Voor late aankomsten, neem contact op via WhatsApp — we zijn erg flexibel!'
  },
  {
    id: 'pool',
    kw: ['piscine','pool','nager','natation','swim','bain','baignade',
         'piscina','schwimmbad','zwembad','حمام سباحة','πισίνα','бассейн'],
    fr: '🏊 Oui! Nous avons une <strong>piscine extérieure</strong> disponible pour tous nos hôtes. Parfaite pour se rafraîchir après une journée d\'exploration à Marrakech!',
    en: '🏊 Yes! We have an <strong>outdoor swimming pool</strong> available for all guests. Perfect for cooling off after exploring Marrakech!',
    ar: '🏊 نعم! لدينا <strong>حمام سباحة خارجي</strong> متاح لجميع النزلاء. مثالي للاسترخاء بعد يوم مليء بالاستكشاف!',
    es: '🏊 ¡Sí! Tenemos una <strong>piscina exterior</strong> disponible para todos los huéspedes. ¡Perfecta para refrescarse!',
    de: '🏊 Ja! Wir haben einen <strong>Außenpool</strong>, der allen Gästen zur Verfügung steht. Perfekt zum Abkühlen!',
    it: '🏊 Sì! Abbiamo una <strong>piscina esterna</strong> disponibile per tutti gli ospiti. Perfetta per rinfrescarsi!',
    pt: '🏊 Sim! Temos uma <strong>piscina exterior</strong> disponível para todos os hóspedes.',
    nl: '🏊 Ja! We hebben een <strong>buitenzwembad</strong> beschikbaar voor alle gasten.'
  },
  {
    id: 'wifi',
    kw: ['wifi','wi-fi','internet','connexion','connection','réseau','network',
         'wlan','إنترنت','rete','internet','internet','wifi'],
    fr: '📶 Le WiFi est <strong>entièrement gratuit</strong> dans toutes les chambres et les espaces communs!',
    en: '📶 <strong>Free WiFi</strong> is available throughout the property — all rooms and common areas!',
    ar: '📶 <strong>واي فاي مجاني</strong> في جميع الغرف والمناطق المشتركة!',
    es: '📶 ¡<strong>WiFi gratuito</strong> disponible en toda la propiedad!',
    de: '📶 <strong>Kostenloses WLAN</strong> in allen Zimmern und Gemeinschaftsbereichen!',
    it: '📶 <strong>WiFi gratuito</strong> disponibile in tutta la struttura!',
    pt: '📶 <strong>WiFi gratuito</strong> disponível em toda a propriedade!',
    nl: '📶 <strong>Gratis WiFi</strong> beschikbaar in het hele pand!'
  },
  {
    id: 'parking',
    kw: ['parking','voiture','car','park','garer','garage','stationnement',
         'parcheggio','estacionamiento','parkplatz','موقف','parkeren'],
    fr: '🚗 Parking <strong>gratuit</strong> disponible sur place! Aucun souci pour votre voiture.',
    en: '🚗 <strong>Free on-site parking</strong> available! No need to worry about your car.',
    ar: '🚗 <strong>موقف مجاني</strong> متاح في الموقع! لا داعي للقلق بشأن سيارتك.',
    es: '🚗 ¡<strong>Estacionamiento gratuito</strong> disponible en el lugar!',
    de: '🚗 <strong>Kostenloser Parkplatz</strong> vor Ort verfügbar!',
    it: '🚗 <strong>Parcheggio gratuito</strong> disponibile in loco!',
    pt: '🚗 <strong>Estacionamento gratuito</strong> disponível no local!',
    nl: '🚗 <strong>Gratis parkeren</strong> op locatie beschikbaar!'
  },
  {
    id: 'location',
    kw: ['où','ou','adresse','situé','localisation','where','address','location','map',
         'quartier','médina','medina','marrakech','trouver','itinéraire','عنوان','donde',
         'wo','dove','onde','waar','كيف أصل','how to get','how to find','directions'],
    fr: '📍 Nous sommes au <strong>77 Lotissement Miftah Al Atlas, Marrakech</strong>.<br>Quartier moderne et calme, légèrement hors de la Médina.<br><br>⚠️ Pas d\'enseigne visible — <strong>utilisez notre navette</strong> pour nous trouver facilement!',
    en: '📍 We\'re at <strong>77 Lotissement Miftah Al Atlas, Marrakech</strong>.<br>Modern quiet neighborhood, just outside the Medina.<br><br>⚠️ No sign outside — <strong>use our shuttle</strong> to find us easily!',
    ar: '📍 نقع في <strong>77 لوتيسمان مفتاح الأطلس، مراكش</strong>.<br>حي حديث وهادئ، خارج المدينة القديمة قليلاً.<br><br>⚠️ لا توجد لافتة خارجية — <strong>استخدم خدمة النقل</strong> لإيجادنا بسهولة!',
    es: '📍 Estamos en <strong>77 Lotissement Miftah Al Atlas, Marrakech</strong>.<br>Barrio moderno y tranquilo, justo fuera de la Medina.<br><br>⚠️ Sin letrero exterior — ¡<strong>use nuestro transporte</strong> para encontrarnos fácilmente!',
    de: '📍 Wir befinden uns in der <strong>77 Lotissement Miftah Al Atlas, Marrakesch</strong>.<br>Modernes, ruhiges Viertel, direkt außerhalb der Medina.<br><br>⚠️ Kein Schild außen — <strong>nutzen Sie unseren Shuttle</strong>!',
    it: '📍 Siamo al <strong>77 Lotissement Miftah Al Atlas, Marrakech</strong>.<br>Quartiere moderno e tranquillo, appena fuori dalla Medina.<br><br>⚠️ Nessuna insegna fuori — <strong>usa la navetta</strong> per trovarci facilmente!',
    pt: '📍 Estamos em <strong>77 Lotissement Miftah Al Atlas, Marrakech</strong>.<br>Bairro moderno e tranquilo, fora da Medina.<br><br>⚠️ Sem placa externa — <strong>use nosso transporte</strong> para nos encontrar!',
    nl: '📍 We zijn gevestigd op <strong>77 Lotissement Miftah Al Atlas, Marrakech</strong>.<br>Moderne, rustige wijk, net buiten de Medina.<br><br>⚠️ Geen bord buiten — <strong>gebruik onze shuttle</strong> om ons gemakkelijk te vinden!'
  },
  {
    id: 'breakfast',
    kw: ['petit-déjeuner','petit déjeuner','breakfast','matin','morning','repas','meal',
         'manger','nourriture','food','colazione','desayuno','frühstück','ontbijt','فطور',
         'petit dej','brunch'],
    fr: '🥐 Le petit-déjeuner est disponible à l\'hôtel. Contactez-nous pour les options et les horaires exacts.',
    en: '🥐 Breakfast is available at the property. Contact us for options and exact serving times.',
    ar: '🥐 وجبة الإفطار متاحة في الفندق. اتصل بنا للاستفسار عن الخيارات والمواعيد.',
    es: '🥐 El desayuno está disponible en el hotel. Contáctenos para opciones y horarios.',
    de: '🥐 Frühstück ist im Hotel verfügbar. Kontaktieren Sie uns für Optionen und genaue Zeiten.',
    it: '🥐 La colazione è disponibile in hotel. Contattateci per le opzioni e gli orari.',
    pt: '🥐 O café da manhã está disponível no hotel. Contate-nos para opções e horários.',
    nl: '🥐 Ontbijt is beschikbaar in het hotel. Neem contact met ons op voor opties en tijden.'
  },
  {
    id: 'contact',
    kw: ['contact','appel','appeler','call','whatsapp','téléphone','telephone','phone',
         'email','mail','message','joindre','اتصال','contacto','kontakt','contatto',
         'contato','contact','telefon'],
    fr: '📱 Contactez-nous via <strong>WhatsApp</strong> pour la réponse la plus rapide — disponible <strong>24h/24</strong>!<br>Vous pouvez aussi nous écrire par email.',
    en: '📱 Contact us via <strong>WhatsApp</strong> for the fastest response — available <strong>24/7</strong>!<br>You can also email us anytime.',
    ar: '📱 تواصل معنا عبر <strong>واتساب</strong> للحصول على أسرع رد — متاح <strong>24/7</strong>!<br>يمكنك أيضاً مراسلتنا بالبريد الإلكتروني.',
    es: '📱 Contáctenos via <strong>WhatsApp</strong> para la respuesta más rápida — disponible <strong>24/7</strong>!<br>También puede enviarnos un correo electrónico.',
    de: '📱 Kontaktieren Sie uns per <strong>WhatsApp</strong> — <strong>24/7</strong> verfügbar!<br>Sie können uns auch jederzeit per E-Mail schreiben.',
    it: '📱 Contattateci tramite <strong>WhatsApp</strong> per la risposta più rapida — disponibile <strong>24/7</strong>!<br>Potete anche scriverci per email.',
    pt: '📱 Entre em contato via <strong>WhatsApp</strong> para a resposta mais rápida — disponível <strong>24/7</strong>!<br>Você também pode nos enviar um e-mail.',
    nl: '📱 Neem contact op via <strong>WhatsApp</strong> voor de snelste reactie — beschikbaar <strong>24/7</strong>!<br>U kunt ons ook altijd mailen.'
  },
  {
    id: 'review',
    kw: ['avis','note','review','rating','étoile','étoiles','star','stars','opinion',
         'recommandé','تقييم','reseña','bewertung','recensione','avaliação','beoordeling'],
    fr: '⭐ Nous avons une note de <strong>4.3/5</strong> basée sur <strong>145 avis Google</strong>!<br>47 avis mentionnent spécialement la proximité de l\'aéroport — notre grand atout.',
    en: '⭐ We have a <strong>4.3/5 rating</strong> from <strong>145 Google reviews</strong>!<br>47 reviews specifically praise our airport proximity — our #1 selling point.',
    ar: '⭐ تقييمنا <strong>4.3/5</strong> بناءً على <strong>145 تقييم Google</strong>!<br>47 تقييماً يذكر تحديداً قرب المطار — ميزتنا الكبرى.',
    es: '⭐ Tenemos <strong>4.3/5</strong> basado en <strong>145 reseñas de Google</strong>!<br>47 reseñas destacan específicamente la proximidad al aeropuerto.',
    de: '⭐ Wir haben <strong>4.3/5</strong> basierend auf <strong>145 Google-Bewertungen</strong>!<br>47 Bewertungen loben die Flughafennähe als Hauptvorteil.',
    it: '⭐ Abbiamo un punteggio di <strong>4.3/5</strong> da <strong>145 recensioni Google</strong>!<br>47 recensioni lodano specificamente la vicinanza all\'aeroporto.',
    pt: '⭐ Temos <strong>4.3/5</strong> com base em <strong>145 avaliações do Google</strong>!<br>47 avaliações elogiam especificamente a proximidade do aeroporto.',
    nl: '⭐ We hebben <strong>4.3/5</strong> op basis van <strong>145 Google-beoordelingen</strong>!<br>47 beoordelingen prijzen specifiek de nabijheid van de luchthaven.'
  },
  {
    id: 'rooftop',
    kw: ['terrasse','rooftop','toit','roof','vue','view','panorama','سطح','terrazza',
         'azotea','dachterrasse','dakterras','terrace'],
    fr: '🌅 Nous avons une <strong>terrasse rooftop</strong> avec une vue panoramique sur Marrakech — idéale pour admirer le coucher de soleil!',
    en: '🌅 We have a <strong>rooftop terrace</strong> with a stunning panoramic view of Marrakech — perfect for sunsets!',
    ar: '🌅 لدينا <strong>تراس على السطح</strong> بإطلالة بانورامية رائعة على مراكش — مثالي لمشاهدة غروب الشمس!',
    es: '🌅 Tenemos una <strong>terraza en la azotea</strong> con vistas panorámicas de Marrakech — ¡perfecta para los atardeceres!',
    de: '🌅 Wir haben eine <strong>Dachterrasse</strong> mit einem atemberaubenden Panoramablick über Marrakesch!',
    it: '🌅 Abbiamo una <strong>terrazza sul tetto</strong> con una splendida vista panoramica su Marrakech!',
    pt: '🌅 Temos uma <strong>terraço no telhado</strong> com uma deslumbrante vista panorâmica de Marrakech!',
    nl: '🌅 We hebben een <strong>dakterras</strong> met een adembenemend panoramisch uitzicht over Marrakech!'
  },
  {
    id: 'thankyou',
    kw: ['merci','thank you','thanks','gracias','danke','grazie','obrigado','dank','شكرا','spasibo'],
    fr: 'Avec plaisir! 😊 N\'hésitez pas si vous avez d\'autres questions. Nous espérons vous accueillir bientôt au Riad l\'Aéroport!',
    en: 'You\'re welcome! 😊 Feel free to ask if you have any other questions. We hope to welcome you soon at Riad l\'Aeroport!',
    ar: 'بكل سرور! 😊 لا تتردد في السؤال إذا كان لديك أسئلة أخرى. نأمل أن نرحب بك قريباً!',
    es: '¡De nada! 😊 No dude en preguntar si tiene más preguntas. ¡Esperamos recibirle pronto!',
    de: 'Gern geschehen! 😊 Zögern Sie nicht zu fragen, wenn Sie weitere Fragen haben. Wir hoffen, Sie bald willkommen zu heißen!',
    it: 'Prego! 😊 Non esitate a chiedere se avete altre domande. Speriamo di accogliervi presto!',
    pt: 'De nada! 😊 Sinta-se à vontade para perguntar se tiver mais dúvidas. Esperamos recebê-lo em breve!',
    nl: 'Graag gedaan! 😊 Aarzel niet om te vragen als u nog meer vragen heeft. We hopen u snel te verwelkomen!'
  }
];

/* Fallback messages */
const fallback = {
  fr: 'Je ne suis pas sûr de comprendre 😊<br>Vous pouvez me demander: <strong>prix</strong>, <strong>navette aéroport</strong>, <strong>localisation</strong>, <strong>réservations</strong>, <strong>piscine</strong>, <strong>WiFi</strong>, <strong>parking</strong>...<br>Ou contactez-nous directement via WhatsApp!',
  en: 'I\'m not sure I understood 😊<br>You can ask me about: <strong>pricing</strong>, <strong>airport shuttle</strong>, <strong>location</strong>, <strong>bookings</strong>, <strong>pool</strong>, <strong>WiFi</strong>, <strong>parking</strong>...<br>Or contact us directly via WhatsApp!',
  ar: 'لم أفهم سؤالك تماماً 😊<br>يمكنك السؤال عن: <strong>الأسعار</strong>، <strong>المطار</strong>، <strong>الحجز</strong>، <strong>المسبح</strong>، <strong>واي فاي</strong>...<br>أو تواصل معنا مباشرة عبر واتساب!',
  es: 'No estoy seguro de entender 😊<br>Puede preguntarme sobre: <strong>precios</strong>, <strong>transporte al aeropuerto</strong>, <strong>ubicación</strong>, <strong>reservas</strong>, <strong>piscina</strong>...<br>¡O contáctenos directamente por WhatsApp!',
  de: 'Ich bin nicht sicher, ob ich das verstanden habe 😊<br>Sie können mich fragen über: <strong>Preise</strong>, <strong>Flughafenshuttle</strong>, <strong>Standort</strong>, <strong>Buchungen</strong>, <strong>Pool</strong>...<br>Oder kontaktieren Sie uns direkt per WhatsApp!',
  it: 'Non sono sicuro di aver capito 😊<br>Puoi chiedermi: <strong>prezzi</strong>, <strong>navetta aeroporto</strong>, <strong>posizione</strong>, <strong>prenotazioni</strong>, <strong>piscina</strong>...<br>O contattateci direttamente via WhatsApp!',
  pt: 'Não tenho certeza se entendi 😊<br>Você pode me perguntar sobre: <strong>preços</strong>, <strong>transporte aeroporto</strong>, <strong>localização</strong>, <strong>reservas</strong>, <strong>piscina</strong>...<br>Ou fale conosco pelo WhatsApp!',
  nl: 'Ik weet niet zeker of ik dat begreep 😊<br>U kunt mij vragen over: <strong>prijzen</strong>, <strong>luchthavenshuttle</strong>, <strong>locatie</strong>, <strong>boekingen</strong>, <strong>zwembad</strong>...<br>Of neem rechtstreeks contact op via WhatsApp!'
};

/* ── Language detection ──────────────────────────────── */
function detectLang(txt) {
  const t = txt.toLowerCase().trim();

  // Arabic script
  if (/[\u0600-\u06FF]/.test(t)) return 'ar';

  // Check distinctive word patterns
  const checks = [
    { lang: 'nl', words: ['hallo','hoi','waar','hoe','prijs','goed','bedankt','ja','nee','het','de','een'] },
    { lang: 'pt', words: ['olá','ola','onde','como','quanto','obrigado','sim','não','piscina','quarto'] },
    { lang: 'it', words: ['ciao','dove','come','quanto','grazie','si','piscina','camera','prezzo'] },
    { lang: 'de', words: ['hallo','wo','wie','danke','bitte','ja','nein','preis','zimmer','gut'] },
    { lang: 'es', words: ['hola','donde','como','cuanto','gracias','si','piscina','habitacion','precio'] },
    { lang: 'fr', words: ['bonjour','salut','où','comment','combien','merci','oui','non','le','la','les',
                          'de','du','un','une','est','vous','je','et','pour','avec','dans','sur','par','chambre'] }
  ];
  const words = t.split(/\s+/);
  for (const { lang, words: wl } of checks) {
    if (words.some(w => wl.includes(w))) return lang;
  }
  return 'en'; // default
}

/* ── Intent matching ─────────────────────────────────── */
function matchIntent(txt) {
  const t = txt.toLowerCase();
  let best = null, bestScore = 0;
  for (const intent of intents) {
    let score = 0;
    for (const kw of intent.kw) {
      if (t.includes(kw)) score += kw.length;
    }
    if (score > bestScore) { bestScore = score; best = intent; }
  }
  return best;
}

/* ── Get response ────────────────────────────────────── */
function getResponse(txt) {
  const lang   = detectLang(txt);
  const intent = matchIntent(txt);
  const src    = intent || fallback;
  return src[lang] || src['en'] || src['fr'];
}

/* ── DOM helpers ─────────────────────────────────────── */
function addMsg(html, type) {
  const msgs = document.getElementById('cbMsgs');
  const wrap = document.createElement('div');
  wrap.className = `msg msg--${type}`;
  const bub  = document.createElement('div');
  bub.className = 'msg-bub';
  bub.innerHTML  = html;
  wrap.appendChild(bub);
  msgs.appendChild(wrap);
  msgs.scrollTop = msgs.scrollHeight;

  // Persist
  history.push({ html, type, ts: Date.now() });
  if (history.length > 60) history = history.slice(-60);
  try { localStorage.setItem(LS_KEY, JSON.stringify(history)); } catch(e) {}
}

function showTyping() {
  const msgs = document.getElementById('cbMsgs');
  const d    = document.createElement('div');
  d.id        = 'cbTyping';
  d.className = 'typing';
  d.innerHTML = '<span></span><span></span><span></span>';
  msgs.appendChild(d);
  msgs.scrollTop = msgs.scrollHeight;
}
function hideTyping() {
  const el = document.getElementById('cbTyping');
  if (el) el.remove();
}

/* ── Send message ────────────────────────────────────── */
function sendMsg(txt) {
  if (!txt.trim()) return;
  addMsg(txt, 'user');
  document.getElementById('cbInput').value = '';
  document.getElementById('cbQR').style.display = 'none';
  showTyping();
  setTimeout(() => {
    hideTyping();
    addMsg(getResponse(txt), 'bot');
  }, 700 + Math.random() * 500);
}

/* Quick reply shortcut */
function qr(txt) { sendMsg(txt); }

/* ── Panel open/close ────────────────────────────────── */
document.getElementById('cbBtn').addEventListener('click', () => {
  cbOpen = !cbOpen;
  document.getElementById('cbPanel').classList.toggle('open', cbOpen);
  document.getElementById('cbDot').classList.remove('show');

  if (cbOpen && document.getElementById('cbMsgs').children.length === 0) {
    if (history.length > 0) {
      // Restore chat history
      history.forEach(m => {
        const msgs = document.getElementById('cbMsgs');
        const wrap = document.createElement('div');
        wrap.className = `msg msg--${m.type}`;
        const bub = document.createElement('div');
        bub.className = 'msg-bub';
        bub.innerHTML  = m.html;
        wrap.appendChild(bub);
        msgs.appendChild(wrap);
      });
      document.getElementById('cbMsgs').scrollTop = 99999;
      document.getElementById('cbQR').style.display = 'none';
    }
  }
});

document.getElementById('cbClose').addEventListener('click', () => {
  cbOpen = false;
  document.getElementById('cbPanel').classList.remove('open');
});

document.getElementById('cbSend').addEventListener('click', () => {
  sendMsg(document.getElementById('cbInput').value);
});
document.getElementById('cbInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') sendMsg(e.target.value);
});

/* ── Auto-greet on first visit (3 sec delay) ─────────── */
setTimeout(() => {
  if (history.length === 0) {
    document.getElementById('cbDot').classList.add('show');
    setTimeout(() => {
      cbOpen = true;
      document.getElementById('cbPanel').classList.add('open');
      document.getElementById('cbDot').classList.remove('show');
      showTyping();
      setTimeout(() => {
        hideTyping();
        addMsg(
          'Bonjour! 👋 Bienvenue au <strong>Riad l\'Aéroport</strong>!<br>' +
          'Je suis disponible <strong>24h/24</strong> en <strong>français, anglais, arabe, espagnol, allemand</strong> et plus encore.<br>' +
          'Comment puis-je vous aider?',
          'bot'
        );
      }, 1100);
    }, 600);
  }
}, 3000);

/* ═══════════════════════════════════════════════════════
   ENHANCEMENTS — Moroccan Kinetic Animations
═══════════════════════════════════════════════════════ */

/* ── OFFERS BAR — fixed sticky ticker ────────────────── */
(function initOffersBar() {
  const bar   = document.getElementById('offersBar');
  const close = document.getElementById('offersClose');
  const hdr   = document.getElementById('hdr');
  const snav  = document.getElementById('snav');
  if (!bar || !close) return;

  close.addEventListener('click', () => {
    bar.classList.add('hidden');
    hdr  && hdr.classList.add('offers-gone');
    snav && snav.classList.add('offers-gone');
  });
})();

/* ── SCROLL PROGRESS BAR ─────────────────────────────── */
(function() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (total > 0 ? (scrolled / total) * 100 : 0) + '%';
  }, { passive: true });
})();

/* ── FLOATING GOLD PARTICLES IN HERO ────────────────── */
(function spawnParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  function createParticle() {
    const p = document.createElement('div');
    p.className = 'hero__particle';
    const size     = Math.random() * 3 + 1.5;
    const x        = Math.random() * 100;
    const duration = Math.random() * 14 + 9;
    const delay    = Math.random() * 8;
    p.style.cssText = [
      `width:${size}px`,
      `height:${size}px`,
      `left:${x}%`,
      `animation-duration:${duration}s`,
      `animation-delay:-${delay}s`
    ].join(';');
    container.appendChild(p);
    setTimeout(() => { if (p.parentNode) p.remove(); }, (duration + delay) * 1000 + 500);
  }

  for (let i = 0; i < 20; i++) createParticle();
  setInterval(createParticle, 950);
})();

/* ── COUNTER ANIMATION ───────────────────────────────── */
(function initCounters() {
  function animateCount(el, target, duration) {
    const numEl = el.querySelector('.count-val');
    if (!numEl) return;
    const start  = performance.now();
    const update = (ts) => {
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      numEl.textContent = Math.round(ease * target);
      if (p < 1) requestAnimationFrame(update);
      else {
        numEl.textContent = target;
        el.classList.add('counted');
      }
    };
    requestAnimationFrame(update);
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.dataset.counted) {
        e.target.dataset.counted = '1';
        const target   = parseInt(e.target.dataset.target, 10);
        const duration = parseInt(e.target.dataset.duration || '1800', 10);
        animateCount(e.target, target, duration);
      }
    });
  }, { threshold: 0.35 });

  document.querySelectorAll('.stat-item[data-target]').forEach(el => obs.observe(el));
})();

/* ── VIDEO PARALLAX ON HERO ──────────────────────────── */
(function initParallax() {
  const video = document.querySelector('.hero__video');
  if (!video) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
          video.style.transform = `translateY(${y * 0.28}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* ── TYPEWRITER EFFECT ON HERO TAGLINE ───────────────── */
(function initTypewriter() {
  const el = document.getElementById('heroTagline');
  if (!el) return;
  const text = el.getAttribute('data-text') || '';
  if (!text) return;
  el.textContent = '';
  el.style.opacity = '1';
  let i = 0;
  const type = () => {
    if (i < text.length) {
      el.textContent += text[i++];
      setTimeout(type, 32 + Math.random() * 22);
    }
  };
  setTimeout(type, 900);
})();

/* ── MOROCCAN STAR — SMOOTH MOUSE PARALLAX ───────────── */
(function initStarParallax() {
  const star = document.querySelector('.mstar');
  if (!star) return;
  let tX = 0, tY = 0, cX = 0, cY = 0;
  window.addEventListener('mousemove', e => {
    tX = (e.clientX - window.innerWidth  * 0.92) / window.innerWidth  * 16;
    tY = (e.clientY - window.innerHeight * 0.5)  / window.innerHeight * 12;
  });
  (function smoothFollow() {
    cX += (tX - cX) * 0.05;
    cY += (tY - cY) * 0.05;
    star.style.marginLeft = cX + 'px';
    star.style.marginTop  = cY + 'px';
    requestAnimationFrame(smoothFollow);
  })();
})();

/* ── KINETIC 3D CARD TILT (rooms) ────────────────────── */
(function initTilt() {
  document.querySelectorAll('.rcard').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform  = `perspective(800px) rotateY(${x * 5}deg) rotateX(${-y * 4}deg) scale(1.02)`;
      card.style.transition = 'transform .1s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform .5s ease';
    });
  });
})();

/* ── STAGGER ENTRANCE ON AMENITY ITEMS ───────────────── */
document.querySelectorAll('.amen-item').forEach((el, i) => {
  el.style.transitionDelay = (i * 0.08) + 's';
});
