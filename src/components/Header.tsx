import React from 'react';
import { 
  Activity, 
  Syringe, 
  Scale, 
  SmilePlus, 
  UtensilsCrossed, 
  Sparkles, 
  User,
  CloudCheck,
  LogOut
} from 'lucide-react';
import { UserProfile } from '../types';
import { formatBirthDate } from '../lib/patientUtils';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userProfile: UserProfile;
  onOpenProfile: () => void;
  cloudStatus?: 'loading' | 'connected' | 'error';
  syncId?: string;
  onOpenSyncModal?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  userProfile,
  onOpenProfile,
  cloudStatus = 'connected',
  syncId,
  onOpenSyncModal,
  onLogout,
}) => {
  const tabs = [
    { id: 'dashboard', label: 'Visão Geral', icon: Activity },
    { id: 'injections', label: 'Injeções & Dose', icon: Syringe },
    { id: 'weight', label: 'Perda de Peso', icon: Scale },
    { id: 'symptoms', label: 'Sintomas & Saciedade', icon: SmilePlus },
    { id: 'meals', label: 'Refeições & Água', icon: UtensilsCrossed },
    { id: 'ai-assistant', label: 'Assistente IA', icon: Sparkles, badge: 'IA' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-teal-600/20">
              Tz
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-slate-900 text-lg leading-tight tracking-tight">
                  TirzeTrack
                </h1>
                <span className="bg-teal-50 text-teal-700 text-xs px-2 py-0.5 rounded-full font-medium border border-teal-200">
                  {userProfile.currentDoseMg} mg
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 font-medium hidden sm:block">
                Paciente: <strong className="text-slate-900 font-bold">{userProfile.name}</strong> {userProfile.birthDate ? `(${formatBirthDate(userProfile.birthDate)})` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Cloud Persistence Badge */}
            <button
              onClick={onOpenSyncModal}
              className="flex items-center space-x-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-emerald-200 transition"
              title="Seus dados estão salvos na nuvem (Firestore) e acessíveis de qualquer dispositivo."
              id="cloud-sync-badge"
            >
              <CloudCheck className="w-4 h-4 text-emerald-600" />
              <span className="hidden md:inline">Nuvem Conectada</span>
            </button>

            {/* User Profile Quick Trigger */}
            <button
              onClick={onOpenProfile}
              className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors border border-slate-200/60"
              id="user-profile-button"
            >
              <User className="w-4 h-4 text-teal-600" />
              <span className="hidden sm:inline font-medium">{userProfile.name}</span>
            </button>

            {/* Logout / Switch Patient Button */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center space-x-1 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 hover:border-rose-200 transition"
                title="Trocar de Paciente ou Sair"
                id="btn-switch-patient"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Trocar Paciente</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation Bar */}
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto no-scrollbar pb-0.5 pt-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                id={`tab-btn-${tab.id}`}
                className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
                  isActive
                    ? 'border-teal-600 text-teal-700 bg-teal-50/50 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
