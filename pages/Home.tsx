import React, { useState } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  Users, 
  Shield, 
  BookOpen, 
  Zap, 
  Quote, 
  Mic, 
  ShoppingBag, 
  Calendar as CalendarIcon, 
  Info, 
  CreditCard, 
  MessageSquare, 
  PlayCircle,
  Menu,
  X,
  ExternalLink
} from 'lucide-react';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';

interface HomeProps {
  onLogin: () => void;
}

export const Home: React.FC<HomeProps> = ({ onLogin }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Over ons', href: '#over-ons' },
    { name: 'Community', href: '#community' },
    { name: 'Membership', href: '#membership' },
    { name: 'Podcast', href: '#podcast' },
    { name: 'Shop', href: '#shop' },
    { name: 'Events', href: '#events' },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans scroll-smooth">
      {/* Header / Navbar */}
      <nav className="border-b border-gray-100 bg-white/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Logo />
          
          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href} 
                className="text-sm font-medium text-gray-600 hover:text-elenchus-green transition-colors"
              >
                {link.name}
              </a>
            ))}
            <div className="flex items-center space-x-4 pl-4 border-l border-gray-100">
              <button 
                onClick={onLogin} 
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Inloggen
              </button>
              <Button onClick={onLogin} size="sm">Word Lid</Button>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="lg:hidden p-2 text-gray-600"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white border-b border-gray-100 py-4 px-4 space-y-4 shadow-xl">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href} 
                className="block text-base font-medium text-gray-600 hover:text-elenchus-green"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
            <div className="pt-4 border-t border-gray-100 flex flex-col space-y-3">
              <button 
                onClick={onLogin} 
                className="text-left text-base font-medium text-gray-600"
              >
                Inloggen
              </button>
              <Button onClick={onLogin} className="w-full">Word Lid</Button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <header className="relative overflow-hidden bg-gradient-to-b from-elenchus-light/30 to-white pt-20 pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <div className="inline-flex items-center space-x-2 py-1.5 px-4 rounded-full bg-elenchus-green/10 text-elenchus-green text-xs font-bold tracking-wider uppercase mb-4">
              <Zap size={14} />
              <span>Privé Community & Leerplatform</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Beheers de Kunst van <br/>
              <span className="text-elenchus-green">Helder Denken.</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-500 leading-relaxed max-w-2xl mx-auto font-light">
              Sluit je aan bij een minimalistisch toevluchtsoord gewijd aan filosofie, diep werk en betekenisvolle verbinding. Geen ruis, alleen signaal.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button onClick={onLogin} size="lg" className="px-10 py-4 text-lg shadow-xl shadow-elenchus-green/20 w-full sm:w-auto">
                Krijg Nu Toegang
              </Button>
              <a href="#membership" className="flex items-center font-medium text-gray-600 hover:text-gray-900 px-6 py-3 transition-colors">
                Bekijk Memberships <ArrowRight size={18} className="ml-2" />
              </a>
            </div>
            
            <div className="pt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-sm text-gray-400 font-medium">
              <span className="flex items-center"><CheckCircle2 size={18} className="mr-2 text-elenchus-green" /> 1.200+ Leden</span>
              <span className="flex items-center"><CheckCircle2 size={18} className="mr-2 text-elenchus-green" /> 15+ Audioboeken</span>
              <span className="flex items-center"><CheckCircle2 size={18} className="mr-2 text-elenchus-green" /> Wekelijkse Live Calls</span>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-elenchus-green/5 rounded-full blur-3xl -z-0"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-elenchus-green/5 rounded-full blur-3xl -z-0"></div>
      </header>

      {/* Over ons Section */}
      <section id="over-ons" className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="absolute -top-10 -left-10 w-32 h-32 bg-elenchus-light rounded-full -z-10"></div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 tracking-tight">
                Een Toevluchtsoord voor de Geest
              </h2>
              <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
                <p>
                  Het internet is luidruchtig. Sociale media zijn ontworpen om je af te leiden en je aandacht te verkopen. Elenchus is anders. 
                </p>
                <p>
                  We hebben dit platform gebouwd als een kalme, digitale retraite waar je je kunt concentreren op wat er echt toe doet: 
                  leren, grote ideeën bespreken en verbinden met mensen die jouw waarden delen.
                </p>
                <p>
                  Of je nu je kritisch denken wilt aanscherpen, stoïcijnse filosofie wilt bestuderen of gewoon 
                  betere gesprekken wilt voeren, je hoort hier thuis.
                </p>
              </div>
              <div className="mt-10 grid grid-cols-2 gap-6">
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="text-elenchus-green font-bold text-2xl mb-1">100%</div>
                  <div className="text-sm text-gray-500">Advertentievrij</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="text-elenchus-green font-bold text-2xl mb-1">Privé</div>
                  <div className="text-sm text-gray-500">Gecureerd Netwerk</div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square bg-gray-100 rounded-3xl overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-700">
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1000" 
                  alt="Community collaboration" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-gray-100 max-w-xs hidden sm:block">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-elenchus-green flex items-center justify-center text-white">
                    <Users size={16} />
                  </div>
                  <span className="font-bold text-gray-900">Onze Missie</span>
                </div>
                <p className="text-sm text-gray-500">Het herstellen van diepgaande menselijke verbinding en intellectuele groei in het digitale tijdperk.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-4">Verhalen uit de Community</h2>
            <p className="text-gray-500 text-lg">Hoor van de mensen die hun digitale leven al hebben getransformeerd.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                text: "Ik voelde me overweldigd door sociale media. Elenchus gaf me weer een plek om helder na te denken en echt te leren.",
                author: "Sarah J.",
                role: "Lid sinds 2023",
                avatar: "https://picsum.photos/seed/sarah/100/100"
              },
              {
                text: "De kwaliteit van de gesprekken hier is ongeëvenaard. Het voelt als een moderne universiteitscampus, maar dan online en toegankelijk.",
                author: "Mark D.",
                role: "Oprichter Lid",
                avatar: "https://picsum.photos/seed/mark/100/100"
              },
              {
                text: "De cursussen zijn fantastisch, maar de gemeenschap is wat me elke dag terug laat komen. Eindelijk een plek zonder ruis.",
                author: "Elena R.",
                role: "Bijdrager",
                avatar: "https://picsum.photos/seed/elena/100/100"
              }
            ].map((t, idx) => (
              <div key={idx} className="bg-white p-8 rounded-3xl shadow-soft border border-gray-100 relative group hover:border-elenchus-green/30 transition-colors">
                <Quote className="absolute top-6 right-6 text-gray-100 group-hover:text-elenchus-green/10 transition-colors" size={48} />
                <p className="text-gray-700 italic mb-8 relative z-10 leading-relaxed text-lg">"{t.text}"</p>
                <div className="flex items-center">
                  <img src={t.avatar} alt={t.author} className="w-12 h-12 rounded-full mr-4 border-2 border-white shadow-sm" referrerPolicy="no-referrer" />
                  <div>
                    <p className="font-bold text-gray-900">{t.author}</p>
                    <p className="text-gray-500 text-sm">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section id="community" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-4">Een Gecureerde Community</h2>
            <p className="text-gray-500 text-lg">Geen algoritmes, geen advertenties. Alleen betekenisvolle interactie.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: MessageSquare,
                title: "Diepe Discussies",
                desc: "Ga verder dan de oppervlakte in onze gespecialiseerde forums."
              },
              {
                icon: Users,
                title: "Gelijkgestemden",
                desc: "Verbind met ondernemers, academici en creatievelingen."
              },
              {
                icon: Shield,
                title: "Veilige Ruimte",
                desc: "Een omgeving gebaseerd op respect en intellectuele eerlijkheid."
              },
              {
                icon: Zap,
                title: "Directe Impact",
                desc: "Pas wat je leert direct toe met de hulp van de community."
              }
            ].map((item, idx) => (
              <div key={idx} className="text-center p-6">
                <div className="w-16 h-16 bg-elenchus-light text-elenchus-green rounded-2xl flex items-center justify-center mb-6 mx-auto">
                  <item.icon size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Section */}
      <section id="membership" className="py-24 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Kies Je Membership</h2>
            <p className="text-gray-400 text-lg">Investeer in je groei en krijg toegang tot een wereld van kennis.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Basis Plan */}
            <div className="bg-gray-800 p-8 rounded-3xl border border-gray-700 flex flex-col">
              <h3 className="text-xl font-bold mb-2">Basis</h3>
              <div className="text-4xl font-bold mb-6">€0<span className="text-lg text-gray-400 font-normal">/mnd</span></div>
              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-center text-gray-300"><CheckCircle2 size={18} className="mr-3 text-elenchus-green" /> Toegang tot Community</li>
                <li className="flex items-center text-gray-300"><CheckCircle2 size={18} className="mr-3 text-elenchus-green" /> Maandelijkse Nieuwsbrief</li>
                <li className="flex items-center text-gray-300"><CheckCircle2 size={18} className="mr-3 text-elenchus-green" /> Dashboard & Kalender</li>
                <li className="flex items-center text-gray-300"><CheckCircle2 size={18} className="mr-3 text-elenchus-green" /> Livestream toegang</li>
              </ul>
              <Button onClick={onLogin} className="w-full bg-white !text-gray-900 hover:bg-gray-100">Kies Basis</Button>
            </div>

            {/* Premium Plan */}
            <div className="bg-elenchus-green p-8 rounded-3xl border-2 border-white/20 flex flex-col relative transform lg:scale-105 shadow-2xl">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white text-elenchus-green text-xs font-bold py-1 px-4 rounded-full uppercase tracking-widest">Meest Gekozen</div>
              <h3 className="text-xl font-bold mb-2">Premium</h3>
              <div className="text-4xl font-bold mb-6">€8<span className="text-lg text-green-100 font-normal">/mnd</span></div>
              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-center text-white"><CheckCircle2 size={18} className="mr-3 text-white" /> Alles in Basis</li>
                <li className="flex items-center text-white"><CheckCircle2 size={18} className="mr-3 text-white" /> Toegang tot Luisterboeken</li>
                <li className="flex items-center text-white"><CheckCircle2 size={18} className="mr-3 text-white" /> Wekelijkse Live Q&A</li>
                <li className="flex items-center text-white"><CheckCircle2 size={18} className="mr-3 text-white" /> Onbeperkt berichten sturen</li>
              </ul>
              <Button onClick={onLogin} className="w-full bg-white !text-elenchus-green hover:bg-gray-100">Kies Premium</Button>
            </div>

            {/* Diamond Plan */}
            <div className="bg-gray-800 p-8 rounded-3xl border border-gray-700 flex flex-col">
              <h3 className="text-xl font-bold mb-2">Diamond</h3>
              <div className="text-4xl font-bold mb-6">€11<span className="text-lg text-gray-400 font-normal">/mnd</span></div>
              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-center text-gray-300"><CheckCircle2 size={18} className="mr-3 text-elenchus-green" /> Alles in Premium</li>
                <li className="flex items-center text-gray-300"><CheckCircle2 size={18} className="mr-3 text-elenchus-green" /> Maandelijkse reflectie-journal</li>
                <li className="flex items-center text-gray-300"><CheckCircle2 size={18} className="mr-3 text-elenchus-green" /> Toegang tot Exclusieve Events</li>
                <li className="flex items-center text-gray-300"><CheckCircle2 size={18} className="mr-3 text-elenchus-green" /> VIP Support</li>
              </ul>
              <Button onClick={onLogin} className="w-full bg-white !text-gray-900 hover:bg-gray-100">Kies Diamond</Button>
            </div>
          </div>
          
          <p className="text-center mt-12 text-gray-500 text-sm">
            Nog niet zeker? <button onClick={onLogin} className="text-elenchus-green font-medium hover:underline">Meld je aan voor onze gratis nieuwsbrief</button> om een voorproefje te krijgen.
          </p>
        </div>
      </section>

      {/* Podcast Section */}
      <section id="podcast" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-elenchus-light rounded-[3rem] p-8 md:p-16 flex flex-col lg:flex-row items-center gap-12">
            <div className="lg:w-1/2 space-y-6">
              <div className="inline-flex items-center space-x-2 text-elenchus-green font-bold text-sm uppercase tracking-widest">
                <Mic size={20} />
                <span>De Elenchus Podcast</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-gray-900 leading-tight">
                Luister naar Diepgaande Gesprekken.
              </h2>
              <p className="text-lg text-gray-600">
                Elke week duiken we in de wereld van filosofie, psychologie en modern leven met experts en visionairs.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <button className="flex items-center space-x-2 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition-colors">
                  <PlayCircle size={20} />
                  <span>Apple Podcasts</span>
                </button>
                <button className="flex items-center space-x-2 bg-[#1DB954] text-white px-6 py-3 rounded-xl hover:bg-[#1ed760] transition-colors">
                  <PlayCircle size={20} />
                  <span>Spotify</span>
                </button>
              </div>
            </div>
            <div className="lg:w-1/2 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="aspect-square bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <img src="https://picsum.photos/seed/pod1/300/300" alt="Podcast 1" className="w-full h-full object-cover rounded-xl mb-3" referrerPolicy="no-referrer" />
                  <p className="text-xs font-bold text-gray-900 truncate">Ep 42: Stoïcijnse Rust</p>
                </div>
                <div className="aspect-square bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <img src="https://picsum.photos/seed/pod2/300/300" alt="Podcast 2" className="w-full h-full object-cover rounded-xl mb-3" referrerPolicy="no-referrer" />
                  <p className="text-xs font-bold text-gray-900 truncate">Ep 41: Digitale Focus</p>
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="aspect-square bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <img src="https://picsum.photos/seed/pod3/300/300" alt="Podcast 3" className="w-full h-full object-cover rounded-xl mb-3" referrerPolicy="no-referrer" />
                  <p className="text-xs font-bold text-gray-900 truncate">Ep 40: De Kunst van Dialectiek</p>
                </div>
                <div className="aspect-square bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <img src="https://picsum.photos/seed/pod4/300/300" alt="Podcast 4" className="w-full h-full object-cover rounded-xl mb-3" referrerPolicy="no-referrer" />
                  <p className="text-xs font-bold text-gray-900 truncate">Ep 39: Minimalisme Nu</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop Section */}
      <section id="shop" className="py-24 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-4">De Elenchus Shop</h2>
              <p className="text-gray-500 text-lg">Fysieke hulpmiddelen voor een heldere geest. Van journals tot minimalistische bureau-accessoires.</p>
            </div>
            <Button variant="outline" className="flex items-center">
              Bekijk Alle Producten <ExternalLink size={16} className="ml-2" />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                name: "The Deep Work Journal",
                price: "€34,00",
                image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600"
              },
              {
                name: "Minimalist Focus Timer",
                price: "€45,00",
                image: "https://images.unsplash.com/photo-1509048191080-d2984bad6ad5?auto=format&fit=crop&q=80&w=600"
              },
              {
                name: "Stoic Quote Cards",
                price: "€25,00",
                image: "https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?auto=format&fit=crop&q=80&w=600"
              },
              {
                name: "Elenchus Linen Tote",
                price: "€18,00",
                image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600"
              }
            ].map((product, idx) => (
              <div key={idx} className="group cursor-pointer">
                <div className="aspect-[4/5] bg-gray-200 rounded-2xl overflow-hidden mb-4 relative">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    referrerPolicy="no-referrer"
                  />
                  <button className="absolute bottom-4 right-4 bg-white p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    <ShoppingBag size={20} className="text-elenchus-green" />
                  </button>
                </div>
                <h3 className="font-bold text-gray-900">{product.name}</h3>
                <p className="text-gray-500">{product.price}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section id="events" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-4">Komende Events</h2>
            <p className="text-gray-500 text-lg">Ontmoet de community live, online of in de echte wereld.</p>
          </div>

          <div className="space-y-4">
            {[
              {
                date: "24 MAA",
                title: "Wekelijkse Community Q&A",
                time: "19:00 - 20:00 CET",
                type: "Online (Zoom)",
                tag: "Leden"
              },
              {
                date: "28 MAA",
                title: "Gastspreker: De Psychologie van Focus",
                time: "20:00 - 21:30 CET",
                type: "Online (Live)",
                tag: "Openbaar"
              },
              {
                date: "02 APR",
                title: "Meetup Amsterdam: Filosofie in het Park",
                time: "14:00 - 17:00 CET",
                type: "Fysiek",
                tag: "Leden"
              }
            ].map((event, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row items-center bg-gray-50 rounded-2xl p-6 hover:bg-elenchus-light transition-colors group cursor-pointer">
                <div className="flex flex-col items-center justify-center w-20 h-20 bg-white rounded-xl shadow-sm mb-4 sm:mb-0 sm:mr-8">
                  <span className="text-xs font-bold text-gray-400 uppercase">{event.date.split(' ')[1]}</span>
                  <span className="text-2xl font-black text-elenchus-green">{event.date.split(' ')[0]}</span>
                </div>
                <div className="flex-grow text-center sm:text-left mb-4 sm:mb-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                    <h3 className="text-xl font-bold text-gray-900">{event.title}</h3>
                    <span className="inline-block px-2 py-0.5 rounded bg-gray-200 text-[10px] font-bold text-gray-500 uppercase w-fit mx-auto sm:mx-0">{event.tag}</span>
                  </div>
                  <div className="flex flex-wrap justify-center sm:justify-start items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center"><CalendarIcon size={14} className="mr-1" /> {event.time}</span>
                    <span className="flex items-center"><Info size={14} className="mr-1" /> {event.type}</span>
                  </div>
                </div>
                <Button onClick={onLogin} variant="outline" size="sm" className="group-hover:bg-elenchus-green group-hover:text-white transition-colors">
                  Aanmelden
                </Button>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <p className="text-gray-500 mb-6 italic">Wil je zelf een event organiseren? Dat kan als Premium lid.</p>
            <Button onClick={onLogin} variant="outline">Bekijk Volledige Kalender</Button>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 bg-elenchus-green relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-6">Klaar voor een heldere geest?</h2>
          <p className="text-green-100 text-xl mb-10 max-w-2xl mx-auto font-light">
            Sluit je vandaag nog aan bij 1.200+ leden die bouwen aan betere gewoontes en diepere connecties.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button onClick={onLogin} size="lg" className="bg-white !text-elenchus-green hover:bg-gray-100 shadow-2xl border-none px-12 py-5 text-xl">
              Start Je Reis
            </Button>
          </div>
          <p className="mt-8 text-green-200/60 text-sm">Geen creditcard nodig voor de proefperiode.</p>
        </div>
        
        {/* Decorative background */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-64 h-64 border-4 border-white rounded-full"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 border-8 border-white rounded-full"></div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-16 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <Logo />
              <p className="mt-6 text-gray-500 max-w-sm leading-relaxed">
                Een premium community platform gewijd aan de kunst van helder denken, filosofie en betekenisvolle verbinding.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-6 uppercase text-xs tracking-widest">Platform</h4>
              <ul className="space-y-4 text-sm text-gray-500">
                <li><a href="#over-ons" className="hover:text-elenchus-green transition-colors">Over ons</a></li>
                <li><a href="#community" className="hover:text-elenchus-green transition-colors">Community</a></li>
                <li><a href="#membership" className="hover:text-elenchus-green transition-colors">Membership</a></li>
                <li><a href="#events" className="hover:text-elenchus-green transition-colors">Events</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-6 uppercase text-xs tracking-widest">Support</h4>
              <ul className="space-y-4 text-sm text-gray-500">
                <li><a href="#" className="hover:text-elenchus-green transition-colors">Helpcentrum</a></li>
                <li><a href="#" className="hover:text-elenchus-green transition-colors">Privacybeleid</a></li>
                <li><a href="#" className="hover:text-elenchus-green transition-colors">Voorwaarden</a></li>
                <li><a href="#" className="hover:text-elenchus-green transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <div className="mb-4 md:mb-0">
              &copy; {new Date().getFullYear()} Elenchus Community. Alle rechten voorbehouden.
            </div>
            <div className="flex space-x-6">
              <a href="#" className="hover:text-gray-600">Instagram</a>
              <a href="#" className="hover:text-gray-600">Twitter</a>
              <a href="#" className="hover:text-gray-600">LinkedIn</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
