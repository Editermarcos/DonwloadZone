import React, { useState } from 'react';
import { X, Send, Gamepad2, PenTool, Loader2, MessageSquarePlus, Monitor, Smartphone } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { Session } from '@supabase/supabase-js';

interface RequestGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: Session | null;
  text?: any;
}

export const RequestGameModal: React.FC<RequestGameModalProps> = ({ isOpen, onClose, session, text }) => {
  const [gameTitle, setGameTitle] = useState('');
  const [platform, setPlatform] = useState('Android');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('game_requests').insert([
        {
          user_id: session.user.id,
          game_title: gameTitle,
          platform: platform,
          additional_notes: notes,
        }
      ]);

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setGameTitle('');
        setNotes('');
        onClose();
      }, 2000);

    } catch (error) {
      console.error('Erro ao pedir jogo:', error);
      alert('Erro ao enviar pedido. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="bg-card border border-border w-full max-w-md p-6 rounded-3xl relative animate-fade-in shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-secondary/50 hover:text-primary transition-colors">
          <X size={24} />
        </button>

        {success ? (
          <div className="flex flex-col items-center justify-center py-10 text-center animate-fade-in">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4 border border-green-500/50">
              <Send className="text-green-500" size={32} />
            </div>
            <h2 className="text-2xl font-black text-primary uppercase tracking-widest mb-2">{text?.request_sent}</h2>
            <p className="text-secondary text-sm">{text?.request_sent_sub}</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-void rounded-xl border border-border">
                    <MessageSquarePlus className="text-primary" size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-black uppercase text-primary tracking-widest leading-none">{text?.request_title}</h2>
                    <p className="text-secondary text-xs mt-1">{text?.request_sub}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs uppercase font-bold text-secondary/50 ml-1">{text?.game_name}</label>
                <div className="relative">
                  <Gamepad2 className="absolute left-4 top-3.5 text-secondary/30" size={18} />
                  <input
                    type="text"
                    value={gameTitle}
                    onChange={(e) => setGameTitle(e.target.value)}
                    className="w-full bg-void border border-border rounded-xl py-3 pl-12 pr-4 text-primary focus:outline-none focus:border-primary/50 transition-colors placeholder-secondary/20"
                    placeholder="Ex: GTA San Andreas"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase font-bold text-secondary/50 ml-1">{text?.platform}</label>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => setPlatform('Android')}
                        className={`flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ${platform === 'Android' ? 'bg-primary text-void border-primary' : 'bg-void text-secondary border-border hover:bg-black/5 dark:hover:bg-white/10'}`}
                    >
                        <Smartphone size={16} />
                        <span className="text-xs font-bold uppercase">Mobile</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setPlatform('PC/Console')}
                        className={`flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ${platform === 'PC/Console' ? 'bg-primary text-void border-primary' : 'bg-void text-secondary border-border hover:bg-black/5 dark:hover:bg-white/10'}`}
                    >
                        <Monitor size={16} />
                        <span className="text-xs font-bold uppercase">PC / Console</span>
                    </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase font-bold text-secondary/50 ml-1">{text?.notes}</label>
                <div className="relative">
                  <PenTool className="absolute left-4 top-3.5 text-secondary/30" size={18} />
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-void border border-border rounded-xl py-3 pl-12 pr-4 text-primary focus:outline-none focus:border-primary/50 transition-colors placeholder-secondary/20 h-24 resize-none"
                    placeholder="..."
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-void hover:opacity-90 font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4 uppercase tracking-widest text-xs"
              >
                {loading ? <Loader2 className="animate-spin" /> : <>{text?.send_request} <Send size={14} /></>}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};