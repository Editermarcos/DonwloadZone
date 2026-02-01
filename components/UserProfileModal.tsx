import React, { useMemo } from 'react';
import { X, Crown, Clock, Calendar, Shield, Zap, LogOut, User as UserIcon } from 'lucide-react';
import { Game } from '../types';
import { Session } from '@supabase/supabase-js';
import { CompactGameRow } from './CompactGameRow';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: Session | null;
  onLogout: () => void;
  favoriteGames: Game[];
  onToggleFavorite: (e: React.MouseEvent, gameId: string) => void;
  onSelectGame: (game: Game) => void;
  premiumExpiry: string | null; // ISO Date string
  onActivatePremium: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  session,
  onLogout,
  favoriteGames,
  onToggleFavorite,
  onSelectGame,
  premiumExpiry,
  onActivatePremium
}) => {
  if (!isOpen || !session) return null;

  const userMeta = session.user.user_metadata;
  const userName = userMeta.full_name || session.user.email?.split('@')[0] || 'Gamer';
  
  // Calcular dias restantes
  const daysRemaining = useMemo(() => {
    if (!premiumExpiry) return 0;
    const end = new Date(premiumExpiry);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  }, [premiumExpiry]);

  const isPremium = daysRemaining > 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Slide-in Panel */}
      <div className="relative w-full max-w-md bg-void h-full shadow-2xl overflow-y-auto animate-slide-up sm:animate-none sm:border-l sm:border-border">
        
        {/* Header - CHANGED: from-primary/10 instead of from-scarlet/20 */}
        <div className="relative h-48 bg-gradient-to-b from-primary/10 to-void p-6 flex flex-col justify-end">
           <button 
             onClick={onClose} 
             className="absolute top-4 right-4 p-2 bg-black/20 rounded-full text-white/50 hover:text-white hover:bg-black/50 transition-all"
           >
             <X size={20} />
           </button>
           
           <div className="flex items-end space-x-4">
              {/* CHANGED: border-primary instead of border-scarlet */}
              <div className="w-20 h-20 rounded-full border-2 border-primary bg-card flex items-center justify-center relative shadow-lg">
                  <UserIcon size={40} className="text-secondary" />
                  {isPremium && (
                      <div className="absolute -top-2 -right-2 bg-[#E9204F] text-black p-1.5 rounded-full border-2 border-void">
                          <Crown size={12} fill="currentColor" />
                      </div>
                  )}
              </div>
              <div className="mb-1">
                  <h2 className="text-2xl font-black text-primary italic uppercase tracking-tight">Bem-vindo,</h2>
                  {/* CHANGED: text-primary instead of text-scarlet */}
                  <p className="text-primary font-bold text-lg">{userName}!</p>
              </div>
           </div>
        </div>

        <div className="p-6 space-y-8">
            
            {/* Premium Status Card */}
            <div className={`rounded-2xl p-1 relative overflow-hidden group transition-all duration-500 ${isPremium ? 'bg-gradient-to-br from-[#E9204F] via-[#ff4d73] to-[#b8143a]' : 'bg-black/10 dark:bg-white/10'}`}>
                <div className="bg-card rounded-xl p-5 relative h-full">
                    
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                             <Crown size={24} className={isPremium ? "text-[#E9204F]" : "text-secondary/30"} fill={isPremium ? "currentColor" : "none"} />
                             <h3 className="font-black uppercase tracking-widest text-primary">
                                 {isPremium ? 'Membro Premium' : 'Plano Grátis'}
                             </h3>
                        </div>
                        {isPremium && (
                             <span className="text-[10px] font-bold bg-[#E9204F]/20 text-[#E9204F] px-2 py-1 rounded uppercase">Ativo</span>
                        )}
                    </div>

                    {isPremium ? (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 text-secondary">
                                <Clock size={18} className="text-[#E9204F]"/>
                                <span className="text-sm font-medium">Expira em <span className="text-primary font-bold">{daysRemaining} dias</span></span>
                            </div>
                            <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-1.5 mt-2">
                                <div className="bg-[#E9204F] h-1.5 rounded-full" style={{ width: `${Math.min((daysRemaining / 30) * 100, 100)}%` }}></div>
                            </div>
                            <p className="text-[10px] text-secondary/40 uppercase tracking-wider">Aproveite downloads ilimitados.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <p className="text-sm text-secondary/60">Faça o upgrade para remover anúncios e desbloquear conteúdo exclusivo.</p>
                            {/* CHANGED: bg-primary text-void instead of bg-scarlet */}
                            <button 
                                onClick={onActivatePremium}
                                className="w-full py-3 bg-primary hover:opacity-90 text-void font-bold rounded-lg uppercase tracking-widest transition-all text-xs flex items-center justify-center gap-2 shadow-lg"
                            >
                                <Zap size={14} /> Ativar Premium (Grátis)
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Favorite Games Section */}
            <div>
                <div className="flex items-center gap-2 mb-4">
                    {/* CHANGED: bg-primary instead of bg-scarlet */}
                    <div className="w-1 h-5 bg-primary rounded-full"></div>
                    <h3 className="text-lg font-bold uppercase text-primary tracking-wider">Favoritos</h3>
                </div>
                
                {favoriteGames.length > 0 ? (
                    <div className="space-y-2">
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
                    <div className="text-center py-12 border-2 border-dashed border-border rounded-2xl">
                        <p className="text-secondary/50 text-sm">Você ainda não favoritou nenhum jogo.</p>
                    </div>
                )}
            </div>

            {/* Account Actions */}
            <div className="pt-6 border-t border-border">
                {/* CHANGED: hover:text-primary hover:bg-primary/5 instead of scarlet */}
                <button 
                    onClick={onLogout}
                    className="w-full py-4 flex items-center justify-center gap-2 text-secondary/50 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                >
                    <LogOut size={18} />
                    <span className="text-sm font-bold uppercase">Sair da Conta</span>
                </button>
            </div>
        </div>

      </div>
    </div>
  );
};