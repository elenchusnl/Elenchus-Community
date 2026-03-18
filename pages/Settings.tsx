
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { Camera, Mail, Lock, User, Save, Zap, Check, Star, Crown } from 'lucide-react';
import { useAuth } from '../components/FirebaseProvider';
import { db, auth } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { updateEmail, updatePassword } from 'firebase/auth';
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

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
};

export const Settings: React.FC = () => {
  const { user, firebaseUser } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as 'profile' | 'account' | 'membership') || 'profile';
  const [activeTab, setActiveTab] = useState<'profile' | 'account' | 'membership'>(initialTab);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // Profile State
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');

  // Account State
  const [email, setEmail] = useState(firebaseUser?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAvatar(user.avatar);
      setBio(user.bio || '');
    }
    if (firebaseUser) {
      setEmail(firebaseUser.email || '');
    }
  }, [user, firebaseUser]);

  const handleSave = async () => {
    if (!user) return;
    setIsLoading(true);
    setMessage(null);

    try {
      if (activeTab === 'profile') {
        const userRef = doc(db, 'users', user.id);
        const path = `users/${user.id}`;
        try {
          await updateDoc(userRef, {
            name,
            avatar,
            bio
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
        setMessage({ type: 'success', text: 'Profiel succesvol bijgewerkt!' });
      } else if (activeTab === 'account') {
        // Account updates
        if (email !== firebaseUser?.email) {
          await updateEmail(firebaseUser!, email);
        }
        if (newPassword) {
          if (newPassword !== confirmPassword) {
            throw new Error("Wachtwoorden komen niet overeen.");
          }
          await updatePassword(firebaseUser!, newPassword);
        }
        setMessage({ type: 'success', text: 'Accountinstellingen succesvol bijgewerkt!' });
      }
    } catch (error: any) {
      console.error("Error updating settings:", error);
      setMessage({ type: 'error', text: error.message || 'Er is een fout opgetreden.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgrade = async (level: string) => {
    if (!user) return;
    
    try {
      await updateDoc(doc(db, 'users', user.id), {
        membershipLevel: level as MembershipLevel
      });
      setMessage({ type: 'success', text: `Gefeliciteerd! Je bent nu een ${level.charAt(0).toUpperCase() + level.slice(1)} lid.` });
    } catch (error) {
      console.error("Error upgrading membership:", error);
      setMessage({ type: 'error', text: "Er is een fout opgetreden bij het upgraden." });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Instellingen</h1>
        <p className="text-gray-500 mt-1">Beheer je profiel en accountvoorkeuren.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border ${message.type === 'success' ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        {/* Sidebar / Tabs */}
        <div className="w-full md:w-64 bg-gray-50/50 border-b md:border-b-0 md:border-r border-gray-100 p-4 md:p-6 flex flex-row md:flex-col gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all whitespace-nowrap text-sm ${
              activeTab === 'profile' ? 'bg-white shadow-sm text-elenchus-green font-medium' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <User size={18} />
            <span>Profiel</span>
          </button>
          <button
            onClick={() => setActiveTab('account')}
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all whitespace-nowrap text-sm ${
              activeTab === 'account' ? 'bg-white shadow-sm text-elenchus-green font-medium' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Lock size={18} />
            <span>Account</span>
          </button>
          <button
            onClick={() => setActiveTab('membership')}
            className={`md:hidden flex items-center space-x-3 px-4 py-3 rounded-xl transition-all whitespace-nowrap text-sm ${
              activeTab === 'membership' ? 'bg-white shadow-sm text-elenchus-green font-medium' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Zap size={18} />
            <span>Membership</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 md:p-10">
          {activeTab === 'profile' && (
            <div className="space-y-8 max-w-lg animate-fadeIn">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Openbaar Profiel</h2>
                
                {/* Avatar */}
                <div className="flex items-center space-x-6 mb-8">
                    <div className="relative group cursor-pointer">
                        <img src={avatar} alt="Profiel" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-sm" />
                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="text-white" size={24} />
                        </div>
                    </div>
                    <div>
                        <Button variant="outline" size="sm" onClick={() => {
                          const newAvatar = prompt("Voer een URL in voor je nieuwe profielfoto:", avatar);
                          if (newAvatar) setAvatar(newAvatar);
                        }}>Foto Wijzigen</Button>
                        <p className="text-xs text-gray-400 mt-2">Voer een URL in voor je profielfoto.</p>
                    </div>
                </div>

                {/* Fields */}
                <div className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Weergavenaam</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none transition-all text-sm" 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                        <textarea 
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            rows={4}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none transition-all resize-none text-sm"
                            placeholder="Vertel iets over jezelf..."
                        />
                        <p className="text-xs text-gray-400 mt-1 text-right">{bio.length}/160</p>
                    </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'account' && (
             <div className="space-y-8 max-w-lg animate-fadeIn">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Account & Beveiliging</h2>
                    
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">E-mailadres</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input 
                                    type="email" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none transition-all text-sm" 
                                />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-gray-100">
                             <h3 className="text-sm font-bold text-gray-900 mb-4">Wachtwoord Wijzigen</h3>
                             <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Huidig Wachtwoord</label>
                                    <input 
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none transition-all text-sm" 
                                        placeholder="••••••••"
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Nieuw Wachtwoord</label>
                                        <input 
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none transition-all text-sm" 
                                            placeholder="••••••••"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Bevestig Nieuw Wachtwoord</label>
                                        <input 
                                            type="password" 
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none transition-all text-sm" 
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>
                             </div>
                        </div>

                        <div className="pt-6 border-t border-gray-100">
                            <h3 className="text-sm font-bold text-red-600 mb-2">Gevarenzone</h3>
                            <button className="text-sm text-gray-500 hover:text-red-600 underline">Mijn account verwijderen</button>
                        </div>
                    </div>
                </div>
             </div>
          )}

          {activeTab === 'membership' && (
            <div className="space-y-8 animate-fadeIn">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Mijn Membership</h2>
              <div className="grid grid-cols-1 gap-6">
                {plans.map((plan) => (
                  <div 
                    key={plan.id}
                    className={`relative bg-white rounded-2xl p-6 border-2 transition-all ${
                      user?.membershipLevel === plan.id ? 'border-elenchus-green bg-elenchus-light/30' : 'border-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-xl bg-white shadow-sm`}>
                          {plan.icon}
                        </div>
                        <h3 className="font-bold text-gray-900">{plan.name}</h3>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold text-gray-900">{plan.price}</span>
                        <span className="text-xs text-gray-500">{plan.period}</span>
                      </div>
                    </div>

                    <ul className="space-y-2 mb-6">
                      {plan.features.slice(0, 3).map((feature, index) => (
                        <li key={index} className="flex items-start text-xs">
                          <Check className="text-elenchus-green mr-2 shrink-0" size={14} />
                          <span className="text-gray-600">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button 
                      variant={user?.membershipLevel === plan.id ? 'primary' : 'outline'}
                      size="sm"
                      className="w-full"
                      onClick={() => handleUpgrade(plan.id)}
                      disabled={user?.membershipLevel === plan.id}
                    >
                      {user?.membershipLevel === plan.id ? 'Huidig Plan' : 'Kies Plan'}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          {activeTab !== 'membership' && (
            <div className="mt-8 pt-8 border-t border-gray-100 flex justify-end">
               <Button onClick={handleSave} disabled={isLoading} className="flex items-center">
                  {isLoading ? 'Opslaan...' : <><Save size={18} className="mr-2" /> Wijzigingen Opslaan</>}
               </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
