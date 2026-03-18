
import React from 'react';
import { Check, Star, Crown, Zap } from 'lucide-react';
import { Button } from '../components/Button';
import { useAuth } from '../components/FirebaseProvider';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { MembershipLevel } from '../types';

const plans = [
  {
    id: 'basis',
    name: 'Basis',
    price: '€0',
    period: '/mnd',
    description: 'De perfecte start voor je community-ervaring.',
    icon: <Zap className="text-blue-500" size={24} />,
    features: [
      'Toegang tot community',
      'Maandelijkse Nieuwsbrief',
      'Dashboard & Kalender',
      'Livestream toegang'
    ],
    color: 'blue'
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '€8',
    period: '/mnd',
    description: 'Meest gekozen voor de volledige ervaring.',
    icon: <Star className="text-elenchus-green" size={24} />,
    features: [
      'Alles in Basis',
      'Toegang tot Luisterboeken',
      'Wekelijkse Live Q&A',
      'Onbeperkt berichten sturen'
    ],
    popular: true,
    color: 'green'
  },
  {
    id: 'diamond',
    name: 'Diamond',
    price: '€11',
    period: '/mnd',
    description: 'Het ultieme pakket voor de serieuze groeier.',
    icon: <Crown className="text-purple-500" size={24} />,
    features: [
      'Alles in Premium',
      'Maandelijkse reflectie-journal',
      'Toegang tot Exclusieve Events',
      'VIP Support'
    ],
    color: 'purple'
  }
];

export const Membership: React.FC = () => {
  const { user } = useAuth();

  const handleUpgrade = async (level: string) => {
    if (!user) return;
    
    try {
      await updateDoc(doc(db, 'users', user.id), {
        membershipLevel: level as MembershipLevel
      });
      alert(`Gefeliciteerd! Je bent nu een ${level.charAt(0).toUpperCase() + level.slice(1)} lid.`);
    } catch (error) {
      console.error("Error upgrading membership:", error);
      alert("Er is een fout opgetreden bij het upgraden.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Kies je Membership</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Word onderdeel van onze groeiende community en krijg toegang tot exclusieve content en events.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.id}
            className={`relative bg-white rounded-3xl p-8 shadow-soft border-2 transition-all hover:shadow-xl ${
              plan.popular ? 'border-elenchus-green scale-105 z-10' : 'border-gray-100'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-elenchus-green text-white px-4 py-1 rounded-full text-sm font-bold">
                Meest gekozen
              </div>
            )}

            <div className="flex items-center justify-between mb-6">
              <div className={`p-3 rounded-2xl bg-${plan.color}-50`}>
                {plan.icon}
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                <span className="text-gray-500">{plan.period}</span>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
            <p className="text-gray-600 mb-8 text-sm">{plan.description}</p>

            <ul className="space-y-4 mb-8">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <Check className="text-elenchus-green mr-3 shrink-0" size={18} />
                  <span className="text-gray-700 text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            <Button 
              variant={plan.popular ? 'primary' : 'outline'}
              className="w-full py-4 rounded-2xl font-bold"
              onClick={() => handleUpgrade(plan.id)}
              disabled={user?.membershipLevel === plan.id}
            >
              {user?.membershipLevel === plan.id ? 'Huidig Plan' : 'Kies Plan'}
            </Button>
          </div>
        ))}
      </div>

      <div className="mt-16 bg-gray-50 rounded-3xl p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Nog vragen?</h2>
        <p className="text-gray-600 mb-6">
          Neem contact op met onze support voor meer informatie over onze memberships.
        </p>
        <Button variant="outline">Contact Support</Button>
      </div>
    </div>
  );
};
