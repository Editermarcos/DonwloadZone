import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Game } from '../types';
import { Play, Info, Star, Gamepad2, Crown, ChevronRight, Zap, Shield, Sparkles, Megaphone, TrendingUp, Target, MessageCircle } from 'lucide-react';

interface FeaturedHeroProps {
  games: Game[];
  onSelect: (game: Game) => void;
  isPremium: boolean;
  onActivatePremium: () => void;
  text?: any; // Translations
}

export const FeaturedHero: React.FC<FeaturedHeroProps> = ({ games, onSelect, isPremium, onActivatePremium, text }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [imgError, setImgError] = useState(false);
  
  // Touch State for Swipe
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const slides = useMemo(() => {
    // Define types for slides
    const list: (Game | 'PREMIUM_AD' | 'ADVERTISE_AD')[] = [...games];
    
    // Add Advertise Banner
    list.splice(1, 0, 'ADVERTISE_AD');

    if (!isPremium) {
        list.unshift('PREMIUM_AD');
    }
    
    return list;
  }, [games, isPremium]);

  useEffect(() => {
    if (slides.length <= 1) return;

    const interval = setInterval(() => {
      handleNext();
    }, 6000);

    return () => clearInterval(interval);
  }, [currentIndex, slides.length]);

  useEffect(() => {
    setImgError(false);
  }, [currentIndex]);

  const changeSlide = (newIndex: number) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTimeout(() => {
        setCurrentIndex(newIndex);
        setIsAnimating(false);
    }, 400);
  };

  const handleNext = () => {
    changeSlide((currentIndex + 1) % slides.length);
  };

  const handlePrev = () => {
    changeSlide((currentIndex - 1 + slides.length) % slides.length);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      handleNext();
    } else if (distance < -minSwipeDistance) {
      handlePrev();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handleWhatsAppClick = () => {
      // Substitua pelo seu número real
      const phoneNumber = "5511999999999"; 
      const message = "Olá! Tenho interesse em anunciar no GameHub.";
      window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (!slides.length) return null;

  const currentItem = slides[currentIndex];
  const isPremiumAd = currentItem === 'PREMIUM_AD';
  const isAdvertiseAd = currentItem === 'ADVERTISE_AD';
  const gameItem = (!isPremiumAd && !isAdvertiseAd) ? (currentItem as Game) : null;

  return (
    <div className="flex flex-col gap-4 pt-24 pb-2">
      
      {/* Section Header */}
      <div className="px-6 flex items-center justify-center">
         <h2 className={`text-xl font-black italic uppercase tracking-tighter flex items-center gap-2 ${isPremium ? 'text-transparent bg-clip-text bg-gradient-to-r from-gray-200 via-[#ffb3c6] to-gray-200 drop-shadow-sm' : 'text-primary'}`}>
            <span className={`w-1 h-5 rounded-full ${isPremium ? 'bg-[#E9204F] box-shadow-glow' : 'bg-primary'}`}></span>
            {text?.featured_title || 'Em Destaque'}
         </h2>
      </div>

      {/* Floating Carousel Container */}
      <div className="w-full px-5">
        <div 
            className={`
                relative w-full h-[320px] sm:h-[380px] rounded-[32px] overflow-hidden transform transition-transform duration-300
                ${isPremium 
                    ? 'border-2 border-transparent bg-origin-border bg-gradient-to-br from-gray-500/30 via-[#E9204F]/20 to-gray-500/30 shadow-[0_0_25px_rgba(233,32,79,0.15)]' 
                    : 'bg-card border border-border shadow-2xl'
                }
            `}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
        >
            {/* Shimmer Overlay for Premium */}
            {isPremium && (
                <div className="absolute inset-0 rounded-[32px] overflow-hidden pointer-events-none z-50">
                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 translate-x-[-200%] animate-shimmer"></div>
                     <div className="absolute inset-0 border border-white/10 rounded-[30px]"></div>
                </div>
            )}

            {/* === CONTENT RENDER === */}
            <div className={`absolute inset-0 w-full h-full transition-opacity duration-500 ease-in-out rounded-[30px] overflow-hidden ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
                
                {/* 1. PREMIUM AD RENDER */}
                {isPremiumAd && (
                    <div className="w-full h-full relative bg-[#050505] overflow-hidden group">
                        
                        {/* Background Atmospherics */}
                        <div className="absolute inset-0 opacity-40 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay z-10"></div>
                        
                        {/* Animated Mesh Gradient Blob */}
                        <div className="absolute top-[-50%] left-[-20%] w-[140%] h-[140%] bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.08)_0%,_transparent_60%)] animate-pulse-slow"></div>
                        <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.05)_0%,_transparent_60%)]"></div>

                        {/* Content Container */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-20">
                            
                            {/* Floating 3D-style Icon */}
                            <div className="relative mb-8 group-hover:scale-110 transition-transform duration-700 ease-out">
                                <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full scale-150 opacity-50"></div>
                                <div className="relative w-20 h-20 bg-gradient-to-b from-zinc-800 to-black rounded-2xl border border-white/20 flex items-center justify-center shadow-[0_20px_40px_-10px_rgba(0,0,0,1)] rotate-3 group-hover:rotate-6 transition-all duration-500">
                                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/10 to-transparent opacity-50"></div>
                                    <Crown size={40} className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.6)]" strokeWidth={1.5} />
                                </div>
                                <div className="absolute -top-2 -right-2">
                                     <Sparkles size={20} className="text-white animate-pulse" />
                                </div>
                            </div>

                            {/* Main Typography */}
                            <div className="space-y-1 mb-6">
                                <h3 className="text-xs font-bold text-secondary uppercase tracking-[0.3em]">GameHub Store</h3>
                                <h2 className="text-5xl font-black italic uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40 drop-shadow-sm">
                                    Premium
                                </h2>
                            </div>

                            {/* Benefits Divider */}
                            <div className="flex items-center justify-center gap-4 mb-8 w-full max-w-xs">
                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-creme/80">
                                    <Zap size={12} className="text-white fill-white" />
                                    <span>Fast</span>
                                </div>
                                <div className="w-px h-3 bg-white/20"></div>
                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-creme/80">
                                    <Shield size={12} className="text-white fill-white" />
                                    <span>Safe</span>
                                </div>
                                <div className="w-px h-3 bg-white/20"></div>
                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-creme/80">
                                    <Crown size={12} className="text-white fill-white" />
                                    <span>VIP</span>
                                </div>
                            </div>

                            {/* CTA Button */}
                            <button 
                                onClick={onActivatePremium}
                                className="w-full max-w-[220px] bg-white text-black py-4 rounded-xl font-black uppercase tracking-[0.15em] text-xs hover:bg-creme transition-all active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.15)] flex items-center justify-center gap-2 relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
                                <span className="relative z-10">{text?.premium_btn || 'Assinar'}</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* 2. ADVERTISE HERE RENDER (New Slide) */}
                {isAdvertiseAd && (
                    <div className="w-full h-full relative bg-[#050505] overflow-hidden group">
                        
                        {/* Background Atmospherics */}
                        <div className="absolute inset-0 opacity-40 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay z-10"></div>
                        
                        {/* Animated Mesh Gradient Blob */}
                        <div className={`absolute top-[-50%] right-[-20%] w-[140%] h-[140%] bg-[radial-gradient(circle_at_center,_${isPremium ? 'rgba(233,32,79,0.15)' : 'rgba(16,185,129,0.08)'}_0%,_transparent_60%)] animate-pulse-slow`}></div>
                        <div className="absolute bottom-[-20%] left-[-20%] w-[80%] h-[80%] bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.03)_0%,_transparent_60%)]"></div>

                        {/* Content Container */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-20">
                            
                            {/* Floating 3D-style Icon */}
                            <div className="relative mb-8 group-hover:scale-110 transition-transform duration-700 ease-out">
                                <div className={`absolute inset-0 blur-2xl rounded-full scale-150 opacity-40 ${isPremium ? 'bg-[#E9204F]/20' : 'bg-emerald-500/20'}`}></div>
                                <div className="relative w-20 h-20 bg-gradient-to-b from-zinc-800 to-black rounded-2xl border border-white/20 flex items-center justify-center shadow-[0_20px_40px_-10px_rgba(0,0,0,1)] -rotate-3 group-hover:-rotate-6 transition-all duration-500">
                                    <div className={`absolute inset-0 rounded-2xl bg-gradient-to-tl to-transparent opacity-50 ${isPremium ? 'from-[#E9204F]/10' : 'from-emerald-500/10'}`}></div>
                                    <Megaphone size={36} className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]" strokeWidth={1.5} />
                                </div>
                                <div className="absolute -bottom-2 -left-2">
                                     <Sparkles size={16} className={`${isPremium ? 'text-[#E9204F]' : 'text-emerald-400'} animate-pulse`} />
                                </div>
                            </div>

                            {/* Main Typography */}
                            <div className="space-y-1 mb-6">
                                <h3 className={`text-xs font-bold uppercase tracking-[0.3em] ${isPremium ? 'text-[#E9204F]' : 'text-emerald-500'}`}>Divulgação</h3>
                                <h2 className="text-5xl font-black italic uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40 drop-shadow-sm">
                                    Anuncie
                                </h2>
                            </div>

                            {/* Benefits Divider */}
                            <div className="flex items-center justify-center gap-4 mb-8 w-full max-w-xs">
                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-creme/80">
                                    <Target size={12} className={isPremium ? 'text-[#E9204F]' : 'text-emerald-500'} />
                                    <span>Alcance</span>
                                </div>
                                <div className="w-px h-3 bg-white/20"></div>
                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-creme/80">
                                    <TrendingUp size={12} className={isPremium ? 'text-[#E9204F]' : 'text-emerald-500'} />
                                    <span>Cresça</span>
                                </div>
                                <div className="w-px h-3 bg-white/20"></div>
                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-creme/80">
                                    <MessageCircle size={12} className={isPremium ? 'text-[#E9204F]' : 'text-emerald-500'} />
                                    <span>Fácil</span>
                                </div>
                            </div>

                            {/* CTA Button */}
                            <button 
                                onClick={handleWhatsAppClick}
                                className={`
                                    w-full max-w-[220px] bg-white text-black py-4 rounded-xl font-black uppercase tracking-[0.15em] text-xs transition-all active:scale-95 flex items-center justify-center gap-2 relative overflow-hidden group/btn
                                    ${isPremium ? 'hover:bg-[#E9204F]/10 shadow-[0_0_30px_rgba(233,32,79,0.2)]' : 'hover:bg-emerald-50 shadow-[0_0_30px_rgba(16,185,129,0.2)]'}
                                `}
                            >
                                <div className={`absolute inset-0 bg-gradient-to-r from-transparent to-transparent -translate-x-full animate-[shimmer_2s_infinite] ${isPremium ? 'via-[#E9204F]/20' : 'via-emerald-500/20'}`}></div>
                                <MessageCircle size={16} className={`relative z-10 transition-colors ${isPremium ? 'group-hover/btn:text-[#E9204F]' : 'group-hover/btn:text-emerald-700'}`} />
                                <span className="relative z-10">WhatsApp</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* 3. GAME RENDER */}
                {(!isPremiumAd && !isAdvertiseAd && gameItem) && (
                    <>
                        <div className="absolute inset-0">
                            {!imgError ? (
                                <img 
                                src={gameItem.bannerUrl} 
                                alt={gameItem.title} 
                                className="w-full h-full object-cover grayscale-[10%] group-hover:grayscale-0 transition-all duration-700"
                                onError={() => setImgError(true)}
                                />
                            ) : (
                                <div className="w-full h-full bg-card flex items-center justify-center">
                                    <Gamepad2 size={48} className="text-white/10" />
                                </div>
                            )}
                            {/* Improved Gradients for readability */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                        </div>

                        <div className="absolute bottom-0 left-0 w-full px-6 pb-10">
                            <div className="flex items-center space-x-2 mb-2">
                                <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${isPremium ? 'bg-[#E9204F] text-black' : 'bg-white text-black'}`}>
                                    Destaque
                                </span>
                                <div className="flex items-center text-white text-[9px] font-bold bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-md border border-white/10">
                                    <Star size={8} fill="currentColor" className="mr-1"/> {gameItem.rating}
                                </div>
                            </div>

                            <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter leading-none mb-2 drop-shadow-xl truncate">
                                {gameItem.title}
                            </h1>
                            
                            <p className="text-creme/70 text-[10px] font-medium mb-4 line-clamp-2 max-w-[90%] drop-shadow-md">
                                {gameItem.description}
                            </p>

                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => onSelect(gameItem)}
                                    className={`px-6 py-2.5 font-bold uppercase tracking-widest text-[10px] rounded-full flex items-center gap-2 transition-all active:scale-95 shadow-lg ${isPremium ? 'bg-[#E9204F] text-black hover:bg-[#b8143a]' : 'bg-white text-black hover:bg-creme'}`}
                                >
                                    <Play size={10} fill="currentColor" /> {text?.install || 'Jogar'}
                                </button>
                                <button 
                                    onClick={() => onSelect(gameItem)}
                                    className="w-9 h-9 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors active:scale-95"
                                >
                                    <Info size={16} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Dot Indicators */}
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-20">
                {slides.map((_, idx) => (
                    <div 
                        key={idx} 
                        className={`rounded-full transition-all duration-300 shadow-sm ${
                            idx === currentIndex 
                            ? `w-4 h-1.5 ${isPremium ? 'bg-[#E9204F]' : 'bg-white'}` 
                            : 'w-1.5 h-1.5 bg-white/30'
                        }`}
                    />
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};