import React from 'react';
import { X, Crown, Check, MessageCircle, Shield, Zap, Star, Loader2 } from 'lucide-react';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  userEmail?: string;
  text?: any;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose, onConfirm, loading, userEmail, text }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity" 
        onClick={!loading ? onClose : undefined}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-void border border-border rounded-[32px] overflow-hidden shadow-2xl animate-fade-in">
        
        {/* Header Visual */}
        <div className="relative h-40 bg-[#050505] overflow-hidden flex items-center justify-center">
             <div className="absolute inset-0 opacity-30 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>
             <div className="absolute top-[-50%] left-[-20%] w-[140%] h-[140%] bg-[radial-gradient(circle_at_center,_rgba(233,32,79,0.15)_0%,_transparent_60%)] animate-pulse-slow"></div>
             
             <button 
                onClick={onClose} 
                className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-colors z-20"
             >
                <X size={20} />
             </button>

             <div className="relative z-10 flex flex-col items-center">
                 <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E9204F] to-[#b8143a] flex items-center justify-center shadow-[0_0_30px_rgba(233,32,79,0.4)] mb-3 rotate-3">
                     <Crown size={32} className="text-black" fill="currentColor" />
                 </div>
                 <h2 className="text-2xl font-black italic uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/60">
                     Seja Premium
                 </h2>
             </div>
        </div>

        <div className="p-8 pt-6">
            <p className="text-center text-secondary text-sm mb-8 leading-relaxed">
                Desbloqueie todo o potencial do GameHub. <br/>
                Sem anúncios, downloads rápidos e suporte VIP.
            </p>

            {/* Benefits List */}
            <div className="space-y-4 mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#E9204F]/10 flex items-center justify-center text-[#E9204F] shrink-0">
                        <Zap size={16} />
                    </div>
                    <div>
                        <h3 className="font-bold text-primary text-sm uppercase">Downloads Turbo</h3>
                        <p className="text-[11px] text-secondary">Baixe seus jogos na velocidade máxima.</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#E9204F]/10 flex items-center justify-center text-[#E9204F] shrink-0">
                        <Shield size={16} />
                    </div>
                    <div>
                        <h3 className="font-bold text-primary text-sm uppercase">Zero Anúncios</h3>
                        <p className="text-[11px] text-secondary">Navegação limpa, sem interrupções.</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#E9204F]/10 flex items-center justify-center text-[#E9204F] shrink-0">
                        <Star size={16} />
                    </div>
                    <div>
                        <h3 className="font-bold text-primary text-sm uppercase">Conteúdo Exclusivo</h3>
                        <p className="text-[11px] text-secondary">Acesso antecipado a lançamentos.</p>
                    </div>
                </div>
            </div>

            {/* Action Area */}
            <div className="bg-card border border-border rounded-xl p-4 mb-6 text-center">
                <p className="text-[10px] uppercase font-bold text-secondary mb-2">Ativação Manual via Pix</p>
                <div className="flex items-center justify-center gap-2">
                    <span className="text-2xl font-black text-primary">R$ 9,99</span>
                    <span className="text-xs text-secondary font-medium">/ mês</span>
                </div>
            </div>

            <button
                onClick={onConfirm}
                disabled={loading}
                className="w-full py-4 bg-[#25D366] hover:bg-[#20bd5a] text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-lg flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
                {loading ? (
                    <Loader2 className="animate-spin" />
                ) : (
                    <>
                        <MessageCircle size={20} fill="currentColor" className="text-white" />
                        <span>Solicitar no WhatsApp</span>
                    </>
                )}
            </button>
            
            <p className="text-center text-[10px] text-secondary/40 mt-4 leading-tight">
                Ao clicar, você será redirecionado para o WhatsApp com uma mensagem preenchida. 
                <br/>Seu pedido ficará pendente até a confirmação.
            </p>
        </div>
      </div>
    </div>
  );
};