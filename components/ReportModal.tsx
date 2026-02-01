import React, { useState } from 'react';
import { X, AlertTriangle, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { Session } from '@supabase/supabase-js';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: string;
  gameTitle: string;
  session: Session | null;
  text?: any;
}

export const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, gameId, gameTitle, session, text }) => {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const userEmail = session?.user?.email || null;
    const userId = session?.user?.id || null;

    try {
      // 1. Insert the Report
      const { error } = await supabase.from('reports').insert([
        {
          game_id: gameId,
          game_title: gameTitle,
          message: message,
          user_id: userId,
          email: userEmail
        }
      ]);

      if (error) throw error;

      // 2. If User is Logged In, Create a Private Notification
      if (userId) {
          const notifTitle = text?.report_received_title || 'Relato Recebido';
          const notifMsgPrefix = text?.report_received_msg || 'Recebemos seu alerta sobre';
          const thankYou = text?.thank_you_help || 'Obrigado por ajudar a manter a comunidade segura.';
          
          await supabase.from('notifications').insert([
            {
                user_id: userId, // Creates a private notification
                title: notifTitle,
                message: `${notifMsgPrefix}: ${gameTitle}. ${thankYou}`,
                type: 'success',
                is_read: false
            }
          ]);
      }

      setSuccess(true);
      // Optional: Close automatically after a few seconds
      // setTimeout(onClose, 3000); 
    } catch (err) {
      console.error('Error reporting issue:', err);
      alert('Ocorreu um erro ao enviar o relatório. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setMessage('');
    setSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={resetAndClose} />
      
      <div className="relative w-full max-w-sm bg-card border border-red-500/20 rounded-3xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.1)] animate-fade-in overflow-hidden">
        
        {/* Header Decorator */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>

        <button 
            onClick={resetAndClose}
            className="absolute top-4 right-4 p-2 text-secondary/50 hover:text-primary transition-colors z-10"
        >
            <X size={20} />
        </button>

        {success ? (
            <div className="flex flex-col items-center justify-center py-8 text-center animate-fade-in">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4 border border-red-500/30">
                    <CheckCircle2 size={32} className="text-red-500" />
                </div>
                <h2 className="text-xl font-black text-primary uppercase tracking-wide mb-2">
                    {text?.report_success_title || 'Relato Enviado!'}
                </h2>
                <p className="text-secondary text-sm mb-6 max-w-[200px]">
                    {text?.report_success_desc || 'Obrigado pela compreensão! Nossa equipe já foi notificada.'}
                </p>
                <button 
                    onClick={resetAndClose}
                    className="px-8 py-3 bg-card border border-border hover:border-red-500/50 text-primary font-bold rounded-xl text-xs uppercase tracking-widest transition-all"
                >
                    {text?.report_close || 'Fechar'}
                </button>
            </div>
        ) : (
            <form onSubmit={handleSubmit}>
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mb-3 text-red-500 animate-pulse-slow">
                        <AlertTriangle size={24} />
                    </div>
                    <h2 className="text-lg font-black text-primary uppercase tracking-wide">
                        {text?.report_title || 'Relatar Problema'}
                    </h2>
                    <p className="text-xs text-secondary mt-2 leading-relaxed">
                        <span className="text-red-500 font-bold block mb-1">
                            {text?.report_desc_prefix || 'Nos desculpe pelo erro.'}
                        </span>
                        {text?.report_desc || 'Descreva o que aconteceu para corrigirmos.'}
                    </p>
                </div>

                <div className="space-y-4">
                    <div className="relative group">
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            required
                            placeholder={text?.report_placeholder || 'Link quebrado, jogo errado, bug...'}
                            className="w-full h-32 bg-void border border-border rounded-xl p-4 text-sm text-primary focus:outline-none focus:border-red-500/50 transition-colors resize-none placeholder-secondary/30"
                        />
                    </div>
                    
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-900/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? <Loader2 className="animate-spin" size={16} /> : (
                            <>
                                {text?.report_send || 'Enviar Relato'}
                                <Send size={14} />
                            </>
                        )}
                    </button>
                </div>
            </form>
        )}
      </div>
    </div>
  );
};