import React from 'react';
import { Bell, Check, Info, AlertTriangle, Sparkles, Trash2, ArrowLeft, ExternalLink, CheckCircle2, Clock } from 'lucide-react';
import { Notification } from '../types';
import { supabase } from '../supabaseClient';

interface NotificationsViewProps {
  notifications: Notification[];
  onBack: () => void;
  onRefresh: () => void;
  onClearAll?: () => void;
  text?: any;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ notifications, onBack, onRefresh, onClearAll, text }) => {
  
  const handleMarkAsRead = async (id: string, userId: string | null) => {
    if (userId) {
        await supabase.from('notifications').update({ is_read: true }).eq('id', id);
        onRefresh();
    }
  };

  const handleDelete = async (id: string, userId: string | null) => {
      if (userId) {
          await supabase.from('notifications').delete().eq('id', id);
          onRefresh();
      }
  };

  const getTheme = (type: string) => {
      switch(type) {
          case 'success': 
            return {
                icon: <CheckCircle2 size={20} className="text-[#00FF88]" />,
                border: 'border-[#00FF88]/30',
                glow: 'shadow-[0_0_20px_-10px_rgba(0,255,136,0.3)]',
                bgIcon: 'bg-[#00FF88]/10',
                text: 'text-[#00FF88]'
            };
          case 'warning': 
            return {
                icon: <AlertTriangle size={20} className="text-yellow-400" />,
                border: 'border-yellow-400/30',
                glow: 'shadow-[0_0_20px_-10px_rgba(250,204,21,0.3)]',
                bgIcon: 'bg-yellow-400/10',
                text: 'text-yellow-400'
            };
          case 'welcome': 
            return {
                icon: <Sparkles size={20} className="text-purple-400" />,
                border: 'border-purple-400/30',
                glow: 'shadow-[0_0_20px_-10px_rgba(192,132,252,0.3)]',
                bgIcon: 'bg-purple-400/10',
                text: 'text-purple-400'
            };
          default: 
            return {
                icon: <Info size={20} className="text-blue-400" />,
                border: 'border-blue-400/30',
                glow: 'shadow-[0_0_20px_-10px_rgba(96,165,250,0.3)]',
                bgIcon: 'bg-blue-400/10',
                text: 'text-blue-400'
            };
      }
  };

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 max-w-2xl mx-auto animate-fade-in">
        
        <div className="flex items-center justify-between mb-8 sticky top-0 z-20 bg-void/80 backdrop-blur-xl py-4 -mt-4">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-3 rounded-full bg-card border border-white/10 hover:bg-white/10 text-white transition-colors">
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-2xl font-black uppercase text-white tracking-tight flex items-center gap-2">
                        {text?.notifications || 'Notificações'}
                    </h1>
                    <p className="text-xs text-secondary">{text?.recent_updates || 'Suas atualizações recentes'}</p>
                </div>
            </div>

            {notifications.length > 0 && onClearAll && (
                <button 
                    onClick={onClearAll}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-red-500/10 text-secondary hover:text-red-500 border border-transparent hover:border-red-500/30 transition-all text-[10px] font-bold uppercase tracking-widest"
                >
                    <Trash2 size={14} />
                    <span className="hidden sm:inline">{text?.clear_all || 'Limpar tudo'}</span>
                </button>
            )}
        </div>

        {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/10 rounded-3xl bg-white/5">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 animate-pulse">
                    <Bell size={24} className="text-secondary/30" />
                </div>
                <p className="text-secondary font-bold text-sm">{text?.clean_state || 'Tudo limpo por aqui!'}</p>
                <p className="text-secondary/50 text-xs mt-1">Você não tem novas notificações.</p>
            </div>
        ) : (
            <div className="space-y-4">
                {notifications.map((notif) => {
                    const theme = getTheme(notif.type);
                    const isUnread = !notif.is_read && notif.user_id;

                    return (
                        <div 
                            key={notif.id} 
                            className={`
                                relative overflow-hidden rounded-3xl border transition-all duration-300 group
                                ${isUnread 
                                    ? `bg-[#0A0A0A] ${theme.border} ${theme.glow}` 
                                    : 'bg-card border-white/5 opacity-80 hover:opacity-100'
                                }
                            `}
                        >
                            {/* Unread Indicator Line */}
                            {isUnread && (
                                <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${theme.bgIcon.replace('/10', '')}`}></div>
                            )}

                            <div className="p-5 pl-6">
                                <div className="flex gap-4 items-start">
                                    {/* Icon Box */}
                                    <div className={`shrink-0 w-12 h-12 rounded-2xl ${theme.bgIcon} flex items-center justify-center border border-white/5`}>
                                        {theme.icon}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0 pt-0.5">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className={`font-bold text-sm leading-tight ${notif.is_read ? 'text-secondary' : 'text-white'}`}>
                                                {notif.title}
                                            </h3>
                                            <div className="flex items-center gap-1.5 ml-2 shrink-0">
                                                <Clock size={10} className="text-secondary/40" />
                                                <span className="text-[10px] text-secondary/40 font-mono">
                                                    {new Date(notif.created_at).toLocaleDateString('pt-BR')}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        <p className="text-xs text-secondary/70 leading-relaxed font-medium mb-4">
                                            {notif.message}
                                        </p>

                                        {/* Action Button (Link) */}
                                        {notif.action_url && (
                                            <a 
                                                href={notif.action_url} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-gray-200 transition-all shadow-lg active:scale-95 mb-2"
                                            >
                                                {notif.action_label || 'Acessar'}
                                                <ExternalLink size={12} />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Footer Actions (Only for user notifications) */}
                            {notif.user_id ? (
                                <div className="px-5 py-3 bg-black/20 border-t border-white/5 flex items-center justify-between">
                                    {!notif.is_read ? (
                                        <button 
                                            onClick={() => handleMarkAsRead(notif.id, notif.user_id)}
                                            className={`
                                                flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all
                                                ${theme.bgIcon} ${theme.text} hover:opacity-80 border border-white/5
                                            `}
                                        >
                                            <Check size={12} />
                                            {text?.mark_read || 'Marcar como lida'}
                                        </button>
                                    ) : (
                                        <div className="flex items-center gap-2 text-[10px] text-secondary/30 font-bold uppercase tracking-widest px-2">
                                            <Check size={12} /> Lida
                                        </div>
                                    )}

                                    <button 
                                        onClick={() => handleDelete(notif.id, notif.user_id)}
                                        className="p-2 text-secondary/40 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                        title={text?.delete || "Excluir"}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ) : (
                                <div className="px-5 py-2 bg-black/20 border-t border-white/5">
                                    <span className="text-[9px] uppercase tracking-widest font-bold text-secondary/30 flex items-center gap-1.5">
                                        <Info size={12} /> {text?.global_msg || 'Mensagem Global'}
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        )}
    </div>
  );
};