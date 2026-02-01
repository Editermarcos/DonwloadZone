import React from 'react';
import { Game } from '../types';
import { Play, Heart } from 'lucide-react';

interface HeroCardProps {
  game: Game;
  onClick: (game: Game) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent, gameId: string) => void;
}

export const HeroCard: React.FC<HeroCardProps> = ({ game, onClick, isFavorite, onToggleFavorite }) => {
  return (
    <div 
      onClick={() => onClick(game)}
      className="group relative w-full h-[280px] rounded-[24px] overflow-hidden cursor-pointer transform transition-all duration-300 active:scale-[0.98] border border-white/5 hover:border-white/20"
    >
      <img 
        src={game.bannerUrl} 
        alt={game.title} 
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      
      {/* Favorite Button (Top Right) */}
      <button 
        onClick={(e) => onToggleFavorite && onToggleFavorite(e, game.id)}
        className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white hover:bg-white hover:text-black transition-all active:scale-90"
      >
        <Heart size={20} className={isFavorite ? "fill-red-500 text-red-500" : "text-white"} />
      </button>

      <div className="absolute inset-0 bg-gradient-to-t from-void via-void/40 to-transparent opacity-90">
        <div className="absolute bottom-0 left-0 p-5 w-full flex flex-col items-start">
          {/* Changed badge from bg-scarlet to bg-white text-black */}
          <div className="bg-white text-black text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full mb-2">
            Destaque
          </div>
          <h2 className="text-2xl font-black text-white mb-1 leading-none uppercase italic">{game.title}</h2>
          <p className="text-creme/80 text-xs mb-3 line-clamp-1 max-w-[90%]">{game.description}</p>
          
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <img src={game.iconUrl} alt="icon" className="w-8 h-8 rounded-lg border border-white/10" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-creme">{game.subtitle}</span>
                <span className="text-[10px] text-creme/50 uppercase tracking-wide">{game.category}</span>
              </div>
            </div>
            <button className="bg-white text-black w-10 h-10 rounded-full flex items-center justify-center hover:bg-creme transition-colors">
              <Play size={16} fill="currentColor" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};