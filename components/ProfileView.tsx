import React, { useMemo } from 'react';
import { Crown, Clock, Zap, LogOut, User as UserIcon, Settings, ChevronRight, Shield, Timer, Loader2 } from 'lucide-react';
import { Game } from '../types';
import { Session } from '@supabase/supabase-js';
import { CompactGameRow } from './CompactGameRow';

interface ProfileViewProps {
  session: Session | null;
  onLoginRequest: () => void;
  onLogout: () => void;
  favoriteGames: Game[];
  onToggleFavorite: (e: React.MouseEvent, gameId: string) => void;
  onSelectGame: (game: Game) => void;
  premiumExpiry: string | null;
  onActivatePremium: () => void;
  downloadCount: number;
  onOpenSettings: () => void;
  premiumStatus: 'none' | 'pending' | 'approved'; // New Prop
  text?: any;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  session,
  onLoginRequest,
  onLogout,
  favoriteGames,
  onToggleFavorite,
  onSelectGame,
  premiumExpiry,
  onActivatePremium,
  downloadCount,
  onOpenSettings,
  premiumStatus,
  text
}) => {
  
  const userMeta = session?.user?.user_metadata;
  const userName = userMeta?.full_name || session?.user?.email?.split('@')[0] || 'Gamer';
  
  const daysRemaining = useMemo(() => {
    if (!premiumExpiry) return 0;
    const end = new Date(premiumExpiry);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  }, [premiumExpiry]);

  const isPremium = premiumStatus === 'approved' && daysRemaining > 0;
  const isPending = premiumStatus === 'pending';

  if (!session) {
      return (
          <div className="min-h-screen pt-32 px-6 flex flex-col items-center justify-center text-center pb-32">
              <div className="w-24 h-24 rounded-full border border-border bg-card flex items-center justify-center mb-6">
                  <UserIcon size={40} className="text-secondary" />
              </div>
              <h1 className="text-3xl font-black text-primary uppercase tracking-tight mb-2">{text?.profile_login_title}</h1>
              <p className="text-secondary text-sm mb-8 max-w-xs">{text?.profile_login_desc}</p>
              <button 
                onClick={onLoginRequest}
                className="w-full max-w-sm py-4 bg-primary text-void font-bold uppercase tracking-widest rounded-lg hover:opacity-90 transition-colors"
              >
                  {text?.profile_login_btn}
              </button>
          </div>
      );
  }

  return (
    <div className="min-h-screen pt-24 pb-32 px-6 max-w-2xl mx-auto animate-fade-in">
        
        {/* Profile Header */}
        <div className="flex items-center space-x-5 mb-10">
            <div className={`w-20 h-20 rounded-full p-1 ${isPremium ? 'bg-gradient-to-tr from-gray-300 via-[#E9204F] to-gray-300 animate-shine shadow-lg' : 'border-2 border-border bg-card'}`}>
                <div className="w-full h-full rounded-full bg-void flex items-center justify-center overflow-hidden border border-white/10">
                     <span className={`text-2xl font-black ${isPremium ? 'text-transparent bg-clip-text bg-gradient-to-br from-[#E9204F] to-[#b8143a]' : 'text-secondary'}`}>
                        {userName.charAt(0).toUpperCase()}
                     </span>
                </div>
            </div>
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <h1 className={`text-2xl font-black uppercase tracking-tight ${isPremium ? 'text-transparent bg-clip-text bg-gradient-to-r from-gray-100 via-[#ffb3c6] to-gray-200' : 'text-primary'}`}>
                        {userName}
                    </h1>
                    {isPremium && <Crown size={16} className="text-[#E9204F] fill-[#E9204F]" />}
                </div>
                <p className="text-xs text-secondary font-mono tracking-wide">{session.user.email}</p>
                <div className={`mt-2 inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase ${isPremium ? 'bg-gradient-to-r from-[#E9204F]/20 to-[#b8143a]/20 border border-[#E9204F]/30 text-[#E9204F]' : 'bg-card border border-border text-secondary'}`}>
                    {isPremium ? (text?.member_elite || 'Membro Elite') : (text?.member_free || 'Conta Gratuita')}
                </div>
            </div>
        </div>

        {/* Premium Status Card */}
        <div className="mb-10 relative group overflow-hidden rounded-2xl">
            {isPremium && (
                <div className="absolute inset-0 bg-gradient-to-r from-gray-500/20 via-[#E9204F]/10 to-gray-500/20 animate-shimmer pointer-events-none z-0"></div>
            )}
            
            <div className={`border rounded-2xl p-6 relative z-10 bg-card/80 backdrop-blur-md transition-all shadow-sm ${isPremium ? 'border-[#E9204F]/30 shadow-[0_0_20px_rgba(233,32,79,0.05)]' : 'border-border'}`}>
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className={`text-lg font-black uppercase tracking-widest mb-1 ${isPremium ? 'text-[#E9204F]' : 'text-primary'}`}>
                            {text?.vip_status}
                        </h2>
                        <p className="text-xs text-secondary">{text?.vip_desc}</p>
                    </div>
                    <div className={`p-2 rounded-lg border ${isPremium ? 'border-[#E9204F]/50 text-[#E9204F] bg-[#E9204F]/10' : 'border-border text-secondary'}`}>
                        {isPending ? <Timer size={20} className="text-yellow-500"/> : <Crown size={20} />}
                    </div>
                </div>

                {isPremium ? (
                    <div>
                        <div className="flex items-center gap-3 mb-3 text-secondary">
                            <Clock size={16} className="text-[#E9204F]"/>
                            <span className="text-sm text-primary font-bold">{daysRemaining} {text?.days_remaining}</span>
                        </div>
                        <div className="w-full bg-void rounded-full h-1.5 border border-white/5">
                            <div className="bg-gradient-to-r from-[#E9204F] to-[#b8143a] h-1.5 rounded-full shadow-[0_0_10px_rgba(233,32,79,0.5)]" style={{ width: `${Math.min((daysRemaining / 30) * 100, 100)}%` }}></div>
                        </div>
                    </div>
                ) : isPending ? (
                     <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-center gap-3">
                        <Loader2 size={20} className="text-yellow-500 animate-spin shrink-0"/>
                        <div>
                            <p className="text-xs font-bold text-primary uppercase">Pedido em Análise</p>
                            <p className="text-[10px] text-secondary">Aguardando aprovação via WhatsApp.</p>
                        </div>
                     </div>
                ) : (
                    <button 
                        onClick={onActivatePremium}
                        className="w-full py-3 border border-border hover:bg-primary hover:text-void text-primary text-xs font-bold uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 group-hover:border-primary/50"
                    >
                        <Zap size={14} /> {text?.activate_premium}
                    </button>
                )}
            </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4 mb-10">
            <div className={`bg-card border p-4 rounded-xl flex flex-col items-center justify-center shadow-sm ${isPremium ? 'border-white/10' : 'border-border'}`}>
                <span className={`text-2xl font-black ${isPremium ? 'text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400' : 'text-primary'}`}>{favoriteGames.length}</span>
                <span className="text-[10px] text-secondary uppercase tracking-widest mt-1">{text?.favorites}</span>
            </div>
             <div className={`bg-card border p-4 rounded-xl flex flex-col items-center justify-center shadow-sm ${isPremium ? 'border-white/10' : 'border-border'}`}>
                <span className={`text-2xl font-black ${isPremium ? 'text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400' : 'text-primary'}`}>{downloadCount}</span>
                <span className="text-[10px] text-secondary uppercase tracking-widest mt-1">{text?.downloads}</span>
            </div>
        </div>

        {/* Favorites Section */}
        <div className="mb-10">
             <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
                <h3 className="text-sm font-bold uppercase text-secondary tracking-widest">{text?.fav_library}</h3>
                <span className="text-xs text-secondary/50">{favoriteGames.length}</span>
            </div>
            
            {favoriteGames.length > 0 ? (
                <div className="space-y-3">
                    {favoriteGames.map(game => (
                        <CompactGameRow 
                            key={game.id} 
                            game={game} 
                            onClick={onSelectGame} 
                            isFavorite={true}
                            onToggleFavorite={onToggleFavorite}
                        />
                    ))}
                </div>
            ) : (
                <div className="py-10 text-center border border-dashed border-border rounded-xl bg-card">
                    <p className="text-secondary/50 text-xs">{text?.empty_library}</p>
                </div>
            )}
        </div>

        {/* Settings / Logout */}
        <div className="space-y-3">
            <button 
                onClick={onOpenSettings}
                className="w-full flex items-center justify-between p-4 bg-card border border-border rounded-xl text-secondary hover:text-primary hover:border-primary/20 transition-all group shadow-sm"
            >
                <div className="flex items-center gap-3">
                    <Settings size={18} />
                    <span className="text-sm font-bold uppercase tracking-wide">{text?.settings}</span>
                </div>
                <ChevronRight size={16} className="text-secondary/30 group-hover:text-primary" />
            </button>
            
            <button 
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 p-4 mt-6 border border-red-500/30 text-red-500/80 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all uppercase text-xs font-bold tracking-widest"
            >
                <LogOut size={16} /> {text?.logout}
            </button>
        </div>
    </div>
  );
};