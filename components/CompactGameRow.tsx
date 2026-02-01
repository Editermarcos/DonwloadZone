
import React from 'react';
import { Game } from '../types';
import { Heart, ChevronRight, Star, Zap, Flame, RotateCcw, AlertCircle } from 'lucide-react';

interface CompactGameRowProps {
  game: Game;
  onClick: (game: Game) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent, gameId: string) => void;
}

export const CompactGameRow: React.FC<CompactGameRowProps> = ({ game, onClick, isFavorite, onToggleFavorite }) => {
  
  const renderBadge = () => {
      if (!game.badge) return null;
      
      let badgeStyle: React.CSSProperties = {};
      let badgeClass = "";
      let icon = null;

      // Helper to try and determine icon from badge text if generic color is used
      const getIconFromText = (text: string) => {
          const lower = text.toLowerCase();
          if (lower.includes('novo') || lower.includes('new')) return <Zap size={8} fill="currentColor" />;
          if (lower.includes('hot') || lower.includes('alta') || lower.includes('fire')) return <Flame size={8} fill="currentColor" />;
          if (lower.includes('update') || lower.includes('atual')) return <RotateCcw size={8} />;
          if (lower.includes('star') || lower.includes('vip')) return <Star size={8} fill="currentColor" />;
          return null;
      };

      // 1. HEX Code Logic - Sólido para evitar transparência "bugada" sobre imagens complexas
      if (game.badgeColor?.startsWith('#')) {
         const hex = game.badgeColor;
         
         badgeStyle = {
             backgroundColor: hex, 
             color: '#ffffff',
             borderColor: 'rgba(255,255,255,0.3)',
             boxShadow: `0 2px 8px -1px ${hex}80` // Glow suave
         };
         badgeClass = "border"; 
         icon = getIconFromText(game.badge);
      } 
      // 2. Named Color Logic - Cores vibrantes e sólidas
      else if (game.badgeColor) {
         switch(game.badgeColor.toLowerCase()) {
            case 'red': 
                badgeClass = "bg-[#ef4444] text-white border border-white/20 shadow-[0_2px_8px_-1px_rgba(239,68,68,0.5)]"; 
                icon = <Flame size={8} fill="currentColor" />; 
                break;
            case 'green': 
                badgeClass = "bg-[#10b981] text-white border border-white/20 shadow-[0_2px_8px_-1px_rgba(16,185,129,0.5)]"; 
                icon = <Zap size={8} fill="currentColor" />; 
                break;
            case 'blue': 
                badgeClass = "bg-[#3b82f6] text-white border border-white/20 shadow-[0_2px_8px_-1px_rgba(59,130,246,0.5)]"; 
                icon = <RotateCcw size={8} />; 
                break;
            case 'yellow': 
                badgeClass = "bg-[#eab308] text-white border border-white/20 shadow-[0_2px_8px_-1px_rgba(234,179,8,0.5)]"; 
                icon = <Star size={8} fill="currentColor" />; 
                break;
            case 'purple': 
                badgeClass = "bg-[#a855f7] text-white border border-white/20 shadow-[0_2px_8px_-1px_rgba(168,85,247,0.5)]"; 
                icon = <Zap size={8} fill="currentColor" />;
                break;
            case 'orange':
                badgeClass = "bg-[#f97316] text-white border border-white/20 shadow-[0_2px_8px_-1px_rgba(249,115,22,0.5)]";
                icon = <Flame size={8} fill="currentColor" />;
                break;
            default: 
                badgeClass = "bg-gray-700 text-white border border-white/20";
         }
      } 
      // 3. Fallback Legacy Logic
      else {
         icon = getIconFromText(game.badge);
         const lower = game.badge.toLowerCase();
         if (lower.includes('novo')) badgeClass = "bg-[#10b981] text-white border-white/20 shadow-[0_2px_8px_-1px_rgba(16,185,129,0.5)]";
         else if (lower.includes('alta') || lower.includes('hot')) badgeClass = "bg-[#f97316] text-white border-white/20 shadow-[0_2px_8px_-1px_rgba(249,115,22,0.5)]";
         else if (lower.includes('atualizado')) badgeClass = "bg-[#3b82f6] text-white border-white/20 shadow-[0_2px_8px_-1px_rgba(59,130,246,0.5)]";
         else badgeClass = "bg-gray-700 text-white border-white/20";
      }

      return (
          <div 
            className={`absolute -top-1.5 -right-1.5 z-20 px-2 py-[2px] rounded-full flex items-center justify-center gap-1 min-w-[36px] transition-transform duration-300 group-hover:scale-110 ${badgeClass}`}
            style={badgeStyle}
          >
              {icon}
              <span className="text-[8px] font-black uppercase tracking-wider drop-shadow-md leading-none pb-[1px]">
                  {game.badge}
              </span>
          </div>
      );
  };

  return (
    <div 
      onClick={() => onClick(game)}
      className="group relative flex items-center gap-4 p-3 pr-4 rounded-2xl cursor-pointer bg-card border border-border hover:border-border/80 hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 active:scale-[0.99] shadow-sm hover:shadow-md"
    >
      {/* Image Wrapper - REMOVIDO overflow-hidden para o selo não ser cortado */}
      <div className="relative shrink-0 w-16 h-16">
        <div className="absolute inset-0 bg-black/5 dark:bg-white/5 rounded-xl transform rotate-3 scale-90 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Imagem com border-radius aplicado diretamente */}
        <img 
            src={game.iconUrl} 
            alt={game.title} 
            className="relative z-10 w-full h-full object-cover rounded-xl shadow-md border border-border grayscale-[10%] group-hover:grayscale-0 transition-all duration-500" 
        />
        
        {/* Selo renderizado "fora" da imagem, flutuando */}
        {renderBadge()}
      </div>
      
      {/* Text Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-center gap-1.5">
        <h3 className="text-primary font-bold text-base truncate uppercase tracking-wide transition-colors">
            {game.title}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold bg-void border border-border px-2.5 py-1 rounded-full text-secondary uppercase tracking-wider group-hover:border-border/50 transition-colors">
            {game.category}
          </span>
          <div className="flex items-center gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
              <Star size={10} className="text-secondary" fill="currentColor" />
              <span className="text-[10px] text-secondary font-medium">{game.rating}</span>
          </div>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-1">
        <button 
            onClick={(e) => onToggleFavorite && onToggleFavorite(e, game.id)}
            className={`p-2.5 rounded-full transition-all duration-300 ${isFavorite ? 'text-scarlet bg-scarlet/10' : 'text-secondary/20 hover:text-secondary hover:bg-black/5 dark:hover:bg-white/5'}`}
        >
            <Heart size={18} fill={isFavorite ? "currentColor" : "none"} strokeWidth={1.5} />
        </button>
        
        {/* Modern Circular Action Button */}
        <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-secondary/30 group-hover:text-primary group-hover:bg-card group-hover:border-primary transition-all duration-300 shadow-sm">
             <ChevronRight size={18} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
};
