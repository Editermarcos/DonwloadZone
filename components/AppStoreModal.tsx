

import React, { useEffect, useState } from 'react';
import { X, Share2, Star, Download, Flag, Check, Zap, Link } from 'lucide-react';
import { Game } from '../types';
import { ReportModal } from './ReportModal';
import { Session } from '@supabase/supabase-js';

interface AppStoreModalProps {
  game: Game | null;
  onClose: () => void;
  onDownload?: (gameId: string) => void;
  text?: any;
  session: Session | null;
  isPremium?: boolean; // New prop
}

export const AppStoreModal: React.FC<AppStoreModalProps> = ({ game, onClose, onDownload, text, session, isPremium = false }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (game) {
      setIsVisible(true);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [game]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
      onClose();
    }, 300);
  };

  const handleDownloadClick = () => {
    if (game && onDownload) {
        onDownload(game.id);
    }
  };

  const handleShare = async () => {
      if (!game) return;
      
      const shareData = {
          title: game.title,
          text: `${text?.share_text || 'Confira este jogo:'} ${game.title}`,
          url: `${window.location.origin}?game=${game.id}`
      };

      try {
          if (navigator.share) {
              await navigator.share(shareData);
          } else {
              // Fallback for desktop
              await navigator.clipboard.writeText(shareData.url);
              setIsCopied(true);
              setTimeout(() => setIsCopied(false), 2000);
          }
      } catch (err: any) {
          // Ignore AbortError which happens when user cancels the share dialog
          if (err.name !== 'AbortError') {
              console.error('Error sharing:', err);
          }
      }
  };

  if (!game && !isVisible) return null;
  if (!game) return null;

  // Logic for selecting download link
  const finalDownloadUrl = (isPremium && game.premiumDownloadUrl) 
      ? game.premiumDownloadUrl 
      : game.downloadUrl;

  const isUsingPremiumLink = isPremium && !!game.premiumDownloadUrl;

  return (
    <>
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
        {/* Backdrop */}
        <div 
            className={`absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity duration-300 ${isClosing ? 'opacity-0' : 'opacity-100'}`}
            onClick={handleClose}
        />

        {/* Modal Content */}
        <div 
            className={`
            relative w-full max-w-2xl h-[95vh] sm:h-[90vh] bg-void sm:rounded-3xl rounded-t-[32px] overflow-hidden shadow-2xl flex flex-col border border-border
            transform transition-transform duration-300 ease-out
            ${isClosing ? 'translate-y-full' : 'translate-y-0'}
            animate-slide-up
            `}
        >
            {/* Drag Indicator */}
            <div className="absolute top-0 left-0 right-0 h-6 flex justify-center items-center z-20 bg-gradient-to-b from-black/50 to-transparent sm:hidden pointer-events-none">
                <div className="w-12 h-1 bg-white/50 rounded-full mt-2" />
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar pb-24 bg-void">
                
            {/* Header Image Background */}
            <div className="relative h-72 w-full">
                <img src={game.bannerUrl} className="w-full h-full object-cover grayscale-[30%]" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-void/40 to-void"></div>
                
                {/* Nav Buttons */}
                <div className="absolute top-6 right-6 z-20 flex space-x-3">
                    <button onClick={handleClose} className="p-2.5 bg-black/60 border border-white/10 rounded-full text-white hover:bg-white hover:text-black transition-colors backdrop-blur-md">
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* App Header Info */}
            <div className="px-6 -mt-16 relative z-10">
                <div className="flex justify-between items-end mb-8">
                    <img src={game.iconUrl} alt={game.title} className="w-28 h-28 rounded-2xl border-4 border-void shadow-2xl grayscale-[20%]" />
                    <div className="flex space-x-3 mb-2">
                         {/* Report Button */}
                         <button 
                            onClick={() => setIsReportOpen(true)}
                            className="p-3 bg-card border border-border rounded-full text-secondary hover:text-red-500 hover:border-red-500/30 hover:bg-red-500/5 transition-colors"
                            title={text?.report_issue || "Relatar Erro"}
                        >
                            <Flag size={20} />
                        </button>
                        
                        <button 
                            onClick={handleShare}
                            className="p-3 bg-card border border-border rounded-full text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10 transition-colors relative"
                            title={isCopied ? (text?.link_copied || 'Link copiado') : (text?.share_title || 'Compartilhar')}
                        >
                            {isCopied ? <Check size={20} className="text-green-500" /> : <Share2 size={20} />}
                        </button>
                        
                        <a 
                            href={finalDownloadUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={handleDownloadClick}
                            className={`
                                font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-full hover:opacity-90 transition active:scale-95 shadow-lg flex items-center gap-2
                                ${isUsingPremiumLink ? 'bg-[#E9204F] text-black shadow-[0_0_15px_rgba(233,32,79,0.3)]' : 'bg-primary text-void'}
                            `}
                        >
                            {isUsingPremiumLink ? <Zap size={16} fill="currentColor"/> : <Download size={16} />}
                            {isUsingPremiumLink ? 'Turbo' : 'Instalar'}
                        </a>
                    </div>
                </div>
                
                <h1 className="text-3xl font-black uppercase tracking-tight leading-none mb-2 text-primary">{game.title}</h1>
                <p className="text-secondary font-medium text-sm mb-6 flex items-center gap-2">
                    {game.subtitle} <span className="w-1 h-1 rounded-full bg-secondary/30"></span> <span className="text-secondary/60 uppercase text-xs">{game.category}</span>
                </p>
                
                {/* Premium Warning for Free Users */}
                {!isPremium && (
                    <div className="mb-6 bg-card border border-border rounded-xl p-3 flex items-center gap-3">
                        <div className="p-2 bg-black/5 dark:bg-white/5 rounded-lg text-secondary">
                            <Link size={16} />
                        </div>
                        <div>
                             <p className="text-[10px] uppercase font-bold text-secondary/50">Download Grátis (Com Anúncios)</p>
                             <p className="text-xs text-primary font-bold">Seja Premium para links diretos.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Stats Row */}
            <div className="mx-6 p-5 rounded-2xl bg-card border border-border flex justify-between items-center mb-10 shadow-sm">
                <div className="flex flex-col items-center">
                    <div className="flex items-center text-primary font-bold text-lg gap-1">
                        <span>{game.rating}</span>
                        <Star size={12} className="fill-primary text-primary" />
                    </div>
                    <div className="text-[9px] text-secondary uppercase tracking-widest">Avaliações</div>
                </div>
                <div className="w-px h-8 bg-border"></div>
                <div className="flex flex-col items-center">
                    <div className="text-primary font-bold text-lg">{game.ageRating}</div>
                    <div className="text-[9px] text-secondary uppercase tracking-widest">Idade</div>
                </div>
                <div className="w-px h-8 bg-border"></div>
                <div className="flex flex-col items-center">
                    <div className="text-primary font-bold text-lg">{game.size}</div>
                    <div className="text-[9px] text-secondary uppercase tracking-widest">Tamanho</div>
                </div>
            </div>

            {/* Preview Gallery */}
            <div className="mb-10">
                <div className="px-6 mb-4 flex items-center gap-3">
                    <div className="h-4 w-1 bg-primary"></div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Preview</h2>
                </div>
                <div className="flex overflow-x-auto px-6 pb-4 space-x-4 no-scrollbar snap-x">
                    {game.screenshots.map((shot, idx) => (
                        <img 
                            key={idx} 
                            src={shot} 
                            alt="screenshot" 
                            className="h-[350px] w-auto rounded-lg object-cover snap-center border border-border grayscale-[10%]"
                        />
                    ))}
                </div>
            </div>

            {/* Description */}
            <div className="px-6 mb-12">
                <div className="px-0 mb-4 flex items-center gap-3">
                    <div className="h-4 w-1 bg-primary"></div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Sobre</h2>
                </div>
                <p className="text-sm leading-7 text-secondary font-light">
                    {game.description}
                </p>
                
                <div className="mt-8 grid grid-cols-2 gap-3">
                    <div className="p-4 rounded-xl bg-card border border-border">
                        <span className="text-secondary/50 text-[10px] uppercase font-bold block mb-1">Desenvolvedor</span>
                        <span className="text-primary font-bold text-sm">{game.developer}</span>
                    </div>
                    <div className="p-4 rounded-xl bg-card border border-border">
                        <span className="text-secondary/50 text-[10px] uppercase font-bold block mb-1">Categoria</span>
                        <span className="text-primary font-bold text-sm">{game.category}</span>
                    </div>
                </div>
            </div>
            </div>
        </div>
        </div>

        <ReportModal 
            isOpen={isReportOpen}
            onClose={() => setIsReportOpen(false)}
            gameId={game.id}
            gameTitle={game.title}
            text={text}
            session={session}
        />
    </>
  );
};