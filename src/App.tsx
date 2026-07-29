import React, { useState, useEffect, useRef } from 'react';
import { 
  initialUserProfile, 
  initialInjectionLogs, 
  initialWeightLogs, 
  initialSymptomLogs, 
  initialTodayMeals,
  demoUserProfile,
  demoInjectionLogs,
  demoWeightLogs,
  demoSymptomLogs,
  demoTodayMeals
} from './mockData';
import { UserProfile, InjectionLog, WeightLog, SymptomLog, MealItem } from './types';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { InjectionTracker } from './components/InjectionTracker';
import { WeightTracker } from './components/WeightTracker';
import { SymptomTracker } from './components/SymptomTracker';
import { MealAndWaterTracker } from './components/MealAndWaterTracker';
import { AiAssistantView } from './components/AiAssistantView';
import { UserProfileModal } from './components/UserProfileModal';
import { CloudSyncModal } from './components/CloudSyncModal';
import { ConfirmationModal } from './components/ConfirmationModal';
import { PatientAuthScreen } from './components/PatientAuthScreen';
import { generatePatientSyncId } from './lib/patientUtils';
import { ShieldCheck, Download, Upload, RotateCcw, Trash2 } from 'lucide-react';
import { auth, db } from './lib/firebase';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  collection, 
  writeBatch,
  getDocs
} from 'firebase/firestore';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [autoOpenModalTab, setAutoOpenModalTab] = useState<'injection' | 'weight' | 'symptom' | 'meal' | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync / Cloud state
  const [currentSyncId, setCurrentSyncId] = useState<string>(() => {
    return localStorage.getItem('tz_cloud_sync_id') || '';
  });
  const [showSyncModal, setShowSyncModal] = useState(false);

  // Patient Login & Session State (Name + Birth Date)
  const [patientSession, setPatientSession] = useState<{ name: string; birthDate: string } | null>(() => {
    const name = localStorage.getItem('tz_patient_name');
    const birthDate = localStorage.getItem('tz_patient_birthdate');
    if (name && birthDate) {
      return { name, birthDate };
    }
    return null;
  });

  const handlePatientLogin = (name: string, birthDate: string) => {
    const syncId = generatePatientSyncId(name, birthDate);
    localStorage.setItem('tz_patient_name', name);
    localStorage.setItem('tz_patient_birthdate', birthDate);
    localStorage.setItem('tz_cloud_sync_id', syncId);
    setPatientSession({ name, birthDate });
    setCurrentSyncId(syncId);
    setUserProfile((prev) => ({
      ...prev,
      name,
      birthDate,
    }));
  };

  const handlePatientLogout = () => {
    localStorage.removeItem('tz_patient_name');
    localStorage.removeItem('tz_patient_birthdate');
    localStorage.removeItem('tz_cloud_sync_id');
    setPatientSession(null);
    setCurrentSyncId('');
  };

  const handleLoadDemoPatient = () => {
    handlePatientLogin(demoUserProfile.name, demoUserProfile.birthDate || '1992-04-15');
    handleLoadDemoData();
  };

  // Load state from localStorage or default initial (zeroed) state
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('tz_user_profile');
    return saved ? JSON.parse(saved) : initialUserProfile;
  });

  const [injectionLogs, setInjectionLogs] = useState<InjectionLog[]>(() => {
    const saved = localStorage.getItem('tz_injection_logs');
    return saved ? JSON.parse(saved) : initialInjectionLogs;
  });

  const [weightLogs, setWeightLogs] = useState<WeightLog[]>(() => {
    const saved = localStorage.getItem('tz_weight_logs');
    return saved ? JSON.parse(saved) : initialWeightLogs;
  });

  const [symptomLogs, setSymptomLogs] = useState<SymptomLog[]>(() => {
    const saved = localStorage.getItem('tz_symptom_logs');
    return saved ? JSON.parse(saved) : initialSymptomLogs;
  });

  const [todayMeals, setTodayMeals] = useState<MealItem[]>(() => {
    const saved = localStorage.getItem('tz_today_meals');
    return saved ? JSON.parse(saved) : initialTodayMeals;
  });

  const [waterAmountMl, setWaterAmountMl] = useState<number>(() => {
    const saved = localStorage.getItem('tz_water_amount');
    return saved ? JSON.parse(saved) : 0;
  });

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showDemoConfirm, setShowDemoConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  // Helper to generate local unique cloud sync id
  const getOrCreateSyncId = () => {
    let syncId = localStorage.getItem('tz_cloud_sync_id');
    if (!syncId) {
      syncId = `tz-${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36)}`;
      localStorage.setItem('tz_cloud_sync_id', syncId);
    }
    return syncId;
  };

  // 1. Firebase Auth Setup with Graceful Fallback
  useEffect(() => {
    let syncId = localStorage.getItem('tz_cloud_sync_id');
    if (!syncId) {
      syncId = getOrCreateSyncId();
      setCurrentSyncId(syncId);
    } else if (!currentSyncId) {
      setCurrentSyncId(syncId);
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && !localStorage.getItem('tz_cloud_sync_id')) {
        setCurrentSyncId(user.uid);
        localStorage.setItem('tz_cloud_sync_id', user.uid);
      }
    });

    signInAnonymously(auth).catch(() => {
      // Anonymous auth disabled in console - fallback to unique sync ID seamlessly
      if (!currentSyncId) {
        const fallbackId = getOrCreateSyncId();
        setCurrentSyncId(fallbackId);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time Firestore Listeners when currentSyncId exists
  useEffect(() => {
    if (!currentSyncId) return;

    // Listen for Profile & Water
    const userDocRef = doc(db, 'users', currentSyncId);
    const unsubUser = onSnapshot(userDocRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.userProfile) setUserProfile(data.userProfile);
        if (typeof data.waterAmountMl === 'number') setWaterAmountMl(data.waterAmountMl);
      } else {
        // Initial setup for this user profile in Firestore
        setDoc(userDocRef, { userProfile, waterAmountMl }, { merge: true }).catch(console.error);
      }
    });

    // Listen for Injections
    const injColRef = collection(db, 'users', currentSyncId, 'injections');
    const unsubInj = onSnapshot(injColRef, (snapshot) => {
      const logs: InjectionLog[] = [];
      snapshot.forEach((docSnap) => {
        logs.push({ id: docSnap.id, ...docSnap.data() } as InjectionLog);
      });
      // Sort by date ascending
      logs.sort((a, b) => a.date.localeCompare(b.date));
      setInjectionLogs(logs);
    });

    // Listen for Weights
    const weightColRef = collection(db, 'users', currentSyncId, 'weights');
    const unsubWeight = onSnapshot(weightColRef, (snapshot) => {
      const logs: WeightLog[] = [];
      snapshot.forEach((docSnap) => {
        logs.push({ id: docSnap.id, ...docSnap.data() } as WeightLog);
      });
      logs.sort((a, b) => a.date.localeCompare(b.date));
      setWeightLogs(logs);
    });

    // Listen for Symptoms
    const symptomColRef = collection(db, 'users', currentSyncId, 'symptoms');
    const unsubSymptom = onSnapshot(symptomColRef, (snapshot) => {
      const logs: SymptomLog[] = [];
      snapshot.forEach((docSnap) => {
        logs.push({ id: docSnap.id, ...docSnap.data() } as SymptomLog);
      });
      logs.sort((a, b) => a.date.localeCompare(b.date));
      setSymptomLogs(logs);
    });

    // Listen for Meals
    const mealColRef = collection(db, 'users', currentSyncId, 'meals');
    const unsubMeals = onSnapshot(mealColRef, (snapshot) => {
      const meals: MealItem[] = [];
      snapshot.forEach((docSnap) => {
        meals.push({ id: docSnap.id, ...docSnap.data() } as MealItem);
      });
      setTodayMeals(meals);
    });

    return () => {
      unsubUser();
      unsubInj();
      unsubWeight();
      unsubSymptom();
      unsubMeals();
    };
  }, [currentSyncId]);

  // Sync to localStorage as secondary backup
  useEffect(() => {
    localStorage.setItem('tz_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('tz_injection_logs', JSON.stringify(injectionLogs));
  }, [injectionLogs]);

  useEffect(() => {
    localStorage.setItem('tz_weight_logs', JSON.stringify(weightLogs));
  }, [weightLogs]);

  useEffect(() => {
    localStorage.setItem('tz_symptom_logs', JSON.stringify(symptomLogs));
  }, [symptomLogs]);

  useEffect(() => {
    localStorage.setItem('tz_today_meals', JSON.stringify(todayMeals));
  }, [todayMeals]);

  useEffect(() => {
    localStorage.setItem('tz_water_amount', JSON.stringify(waterAmountMl));
  }, [waterAmountMl]);

  // Firestore Sync Helper Actions
  const handleSaveProfile = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
    if (currentSyncId) {
      setDoc(doc(db, 'users', currentSyncId), { userProfile: updatedProfile }, { merge: true }).catch(console.error);
    }
  };

  const handleAddInjection = (log: Omit<InjectionLog, 'id'>) => {
    const id = `inj-${Date.now()}`;
    const newLog: InjectionLog = { ...log, id };
    setInjectionLogs((prev) => [...prev, newLog]);
    if (currentSyncId) {
      setDoc(doc(db, 'users', currentSyncId, 'injections', id), log).catch(console.error);
    }
  };

  const handleAddWeight = (log: Omit<WeightLog, 'id'>) => {
    const id = `w-${Date.now()}`;
    const newLog: WeightLog = { ...log, id };
    setWeightLogs((prev) => [...prev, newLog]);
    if (currentSyncId) {
      setDoc(doc(db, 'users', currentSyncId, 'weights', id), log).catch(console.error);
    }
  };

  const handleAddSymptom = (log: Omit<SymptomLog, 'id'>) => {
    const id = `s-${Date.now()}`;
    const newLog: SymptomLog = { ...log, id };
    setSymptomLogs((prev) => [...prev, newLog]);
    if (currentSyncId) {
      setDoc(doc(db, 'users', currentSyncId, 'symptoms', id), log).catch(console.error);
    }
  };

  const handleAddMeal = (meal: Omit<MealItem, 'id'>) => {
    const id = `m-${Date.now()}`;
    const newMeal: MealItem = { ...meal, id };
    setTodayMeals((prev) => [...prev, newMeal]);
    if (currentSyncId) {
      setDoc(doc(db, 'users', currentSyncId, 'meals', id), meal).catch(console.error);
    }
  };

  const handleDeleteMeal = (id: string) => {
    setTodayMeals((prev) => prev.filter((m) => m.id !== id));
    if (currentSyncId) {
      deleteDoc(doc(db, 'users', currentSyncId, 'meals', id)).catch(console.error);
    }
  };

  const handleAddWater = (amount: number) => {
    const newWater = waterAmountMl + amount;
    setWaterAmountMl(newWater);
    if (currentSyncId) {
      setDoc(doc(db, 'users', currentSyncId), { waterAmountMl: newWater }, { merge: true }).catch(console.error);
    }
  };

  const handleResetWater = () => {
    setWaterAmountMl(0);
    if (currentSyncId) {
      setDoc(doc(db, 'users', currentSyncId), { waterAmountMl: 0 }, { merge: true }).catch(console.error);
    }
  };

  const handleSwitchSyncId = (newSyncId: string) => {
    setCurrentSyncId(newSyncId);
    localStorage.setItem('tz_cloud_sync_id', newSyncId);
  };

  // Quick modal trigger handler from dashboard
  const handleOpenLogModal = (type: 'injection' | 'weight' | 'symptom' | 'meal') => {
    setAutoOpenModalTab(type);
    if (type === 'injection') setActiveTab('injections');
    if (type === 'weight') setActiveTab('weight');
    if (type === 'symptom') setActiveTab('symptoms');
    if (type === 'meal') setActiveTab('meals');
  };

  // Zerar o App (Clear all user records to 0/empty)
  const handleClearAllData = async () => {
    setIsClearing(true);
    try {
      setUserProfile(initialUserProfile);
      setInjectionLogs([]);
      setWeightLogs([]);
      setSymptomLogs([]);
      setTodayMeals([]);
      setWaterAmountMl(0);
      localStorage.removeItem('tz_user_profile');
      localStorage.removeItem('tz_injection_logs');
      localStorage.removeItem('tz_weight_logs');
      localStorage.removeItem('tz_symptom_logs');
      localStorage.removeItem('tz_today_meals');
      localStorage.removeItem('tz_water_amount');

      if (currentSyncId) {
        const batch = writeBatch(db);
        // Delete Subcollections
        const injSnaps = await getDocs(collection(db, 'users', currentSyncId, 'injections'));
        injSnaps.forEach((d) => batch.delete(d.ref));
        const weightSnaps = await getDocs(collection(db, 'users', currentSyncId, 'weights'));
        weightSnaps.forEach((d) => batch.delete(d.ref));
        const symptomSnaps = await getDocs(collection(db, 'users', currentSyncId, 'symptoms'));
        symptomSnaps.forEach((d) => batch.delete(d.ref));
        const mealSnaps = await getDocs(collection(db, 'users', currentSyncId, 'meals'));
        mealSnaps.forEach((d) => batch.delete(d.ref));

        // Reset root user doc
        batch.set(doc(db, 'users', currentSyncId), {
          userProfile: initialUserProfile,
          waterAmountMl: 0,
        });

        await batch.commit();
      }
      setActiveTab('dashboard');
    } catch (err) {
      console.error('Error clearing Firestore data:', err);
    } finally {
      setIsClearing(false);
      setShowClearConfirm(false);
    }
  };

  // Load Demo Data into state and cloud
  const handleLoadDemoData = async () => {
    try {
      setUserProfile(demoUserProfile);
      setInjectionLogs(demoInjectionLogs);
      setWeightLogs(demoWeightLogs);
      setSymptomLogs(demoSymptomLogs);
      setTodayMeals(demoTodayMeals);
      setWaterAmountMl(1750);
      setActiveTab('dashboard');

      if (currentSyncId) {
        const batch = writeBatch(db);
        batch.set(doc(db, 'users', currentSyncId), {
          userProfile: demoUserProfile,
          waterAmountMl: 1750,
        });
        demoInjectionLogs.forEach((inj) => {
          const { id, ...data } = inj;
          batch.set(doc(db, 'users', currentSyncId, 'injections', id), data);
        });
        demoWeightLogs.forEach((w) => {
          const { id, ...data } = w;
          batch.set(doc(db, 'users', currentSyncId, 'weights', id), data);
        });
        demoSymptomLogs.forEach((s) => {
          const { id, ...data } = s;
          batch.set(doc(db, 'users', currentSyncId, 'symptoms', id), data);
        });
        demoTodayMeals.forEach((m) => {
          const { id, ...data } = m;
          batch.set(doc(db, 'users', currentSyncId, 'meals', id), data);
        });
        await batch.commit();
      }
    } catch (err) {
      console.error('Error pushing demo data to Firestore:', err);
    } finally {
      setShowDemoConfirm(false);
    }
  };

  // Backup JSON export
  const handleExportData = () => {
    const data = {
      userProfile,
      injectionLogs,
      weightLogs,
      symptomLogs,
      todayMeals,
      waterAmountMl,
      syncId: currentSyncId,
      exportDate: new Date().toISOString(),
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tirzetrack_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Backup JSON import
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.userProfile) setUserProfile(data.userProfile);
        if (Array.isArray(data.injectionLogs)) setInjectionLogs(data.injectionLogs);
        if (Array.isArray(data.weightLogs)) setWeightLogs(data.weightLogs);
        if (Array.isArray(data.symptomLogs)) setSymptomLogs(data.symptomLogs);
        if (Array.isArray(data.todayMeals)) setTodayMeals(data.todayMeals);
        if (typeof data.waterAmountMl === 'number') setWaterAmountMl(data.waterAmountMl);

        if (currentSyncId) {
          const batch = writeBatch(db);
          batch.set(doc(db, 'users', currentSyncId), {
            userProfile: data.userProfile || userProfile,
            waterAmountMl: data.waterAmountMl || 0,
          });
          if (Array.isArray(data.injectionLogs)) {
            data.injectionLogs.forEach((inj: InjectionLog) => {
              const { id, ...rest } = inj;
              batch.set(doc(db, 'users', currentSyncId, 'injections', id || `inj-${Date.now()}`), rest);
            });
          }
          if (Array.isArray(data.weightLogs)) {
            data.weightLogs.forEach((w: WeightLog) => {
              const { id, ...rest } = w;
              batch.set(doc(db, 'users', currentSyncId, 'weights', id || `w-${Date.now()}`), rest);
            });
          }
          if (Array.isArray(data.symptomLogs)) {
            data.symptomLogs.forEach((s: SymptomLog) => {
              const { id, ...rest } = s;
              batch.set(doc(db, 'users', currentSyncId, 'symptoms', id || `s-${Date.now()}`), rest);
            });
          }
          if (Array.isArray(data.todayMeals)) {
            data.todayMeals.forEach((m: MealItem) => {
              const { id, ...rest } = m;
              batch.set(doc(db, 'users', currentSyncId, 'meals', id || `m-${Date.now()}`), rest);
            });
          }
          await batch.commit();
        }

        alert('Backup importado e sincronizado com a nuvem com sucesso!');
      } catch (err) {
        alert('Arquivo de backup inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!patientSession) {
    return (
      <PatientAuthScreen
        onLogin={handlePatientLogin}
        onLoadDemo={handleLoadDemoPatient}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between selection:bg-teal-100 selection:text-teal-900">
      <div>
        {/* Navigation Header */}
        <Header
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setAutoOpenModalTab(null);
          }}
          userProfile={userProfile}
          onOpenProfile={() => setShowProfileModal(true)}
          syncId={currentSyncId}
          onOpenSyncModal={() => setShowSyncModal(true)}
          onLogout={handlePatientLogout}
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              userProfile={userProfile}
              injectionLogs={injectionLogs}
              weightLogs={weightLogs}
              symptomLogs={symptomLogs}
              todayMeals={todayMeals}
              waterAmountMl={waterAmountMl}
              onAddWater={handleAddWater}
              setActiveTab={setActiveTab}
              onOpenLogModal={handleOpenLogModal}
            />
          )}

          {activeTab === 'injections' && (
            <InjectionTracker
              injectionLogs={injectionLogs}
              userProfile={userProfile}
              onAddInjection={handleAddInjection}
              autoOpenModal={autoOpenModalTab === 'injection'}
            />
          )}

          {activeTab === 'weight' && (
            <WeightTracker
              weightLogs={weightLogs}
              userProfile={userProfile}
              onAddWeight={handleAddWeight}
              autoOpenModal={autoOpenModalTab === 'weight'}
            />
          )}

          {activeTab === 'symptoms' && (
            <SymptomTracker
              symptomLogs={symptomLogs}
              onAddSymptom={handleAddSymptom}
              autoOpenModal={autoOpenModalTab === 'symptom'}
            />
          )}

          {activeTab === 'meals' && (
            <MealAndWaterTracker
              todayMeals={todayMeals}
              waterAmountMl={waterAmountMl}
              userProfile={userProfile}
              onAddMeal={handleAddMeal}
              onDeleteMeal={handleDeleteMeal}
              onAddWater={handleAddWater}
              onResetWater={handleResetWater}
              autoOpenModal={autoOpenModalTab === 'meal'}
            />
          )}

          {activeTab === 'ai-assistant' && (
            <AiAssistantView
              userProfile={userProfile}
              todayMeals={todayMeals}
              weightLogs={weightLogs}
              symptomLogs={symptomLogs}
            />
          )}
        </main>
      </div>

      {/* Footer & Data Controls */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>TirzeTrack — Sincronização em Nuvem (Firebase Firestore) Ativa</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={() => setShowClearConfirm(true)}
              className="text-rose-600 hover:text-rose-700 font-semibold flex items-center space-x-1 transition bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg border border-rose-200"
              title="Limpar todos os registros e zerar o app"
              id="btn-clear-app"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Zerar App</span>
            </button>

            <button
              onClick={() => setShowDemoConfirm(true)}
              className="text-slate-700 hover:text-slate-900 font-medium flex items-center space-x-1 transition bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg"
              title="Carregar dados de demonstração"
              id="btn-demo-data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Carregar Exemplo</span>
            </button>

            <button
              onClick={handleExportData}
              className="hover:text-teal-700 flex items-center space-x-1 font-medium transition"
              title="Exportar backup dos dados em formato JSON"
              id="btn-export-json"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Backup</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="hover:text-teal-700 flex items-center space-x-1 font-medium transition"
              title="Importar backup dos dados"
              id="btn-import-json"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Importar Backup</span>
            </button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportFile}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>
      </footer>

      {/* Profile Modal */}
      {showProfileModal && (
        <UserProfileModal
          userProfile={userProfile}
          onSave={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Cloud Sync Modal */}
      {showSyncModal && (
        <CloudSyncModal
          currentSyncId={currentSyncId}
          onClose={() => setShowSyncModal(false)}
          onSwitchSyncId={handleSwitchSyncId}
        />
      )}

      {/* Confirmation Modal - Zerar App */}
      {showClearConfirm && (
        <ConfirmationModal
          title="Zerar todos os dados do App?"
          description="Esta ação apagará permanentemente todos os seus registros de peso, injeções, sintomas, refeições e hidratação do app e da nuvem (Firestore). Deseja continuar?"
          confirmLabel="Sim, Zerar Tudo"
          confirmVariant="danger"
          isLoading={isClearing}
          onConfirm={handleClearAllData}
          onClose={() => setShowClearConfirm(false)}
        />
      )}

      {/* Confirmation Modal - Carregar Exemplo */}
      {showDemoConfirm && (
        <ConfirmationModal
          title="Carregar dados de exemplo?"
          description="Isso substituirá seus dados atuais pelos dados de demonstração da Ana Silva. Deseja continuar?"
          confirmLabel="Carregar Exemplo"
          confirmVariant="primary"
          onConfirm={handleLoadDemoData}
          onClose={() => setShowDemoConfirm(false)}
        />
      )}
    </div>
  );
}
