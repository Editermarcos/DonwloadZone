
import React, { useState, useMemo, useEffect } from 'react';
import { Tab, Game, Category, SiteConfig, Notification, UserSettings, PremiumRequest } from './types';
import { USER_PROFILE } from './constants';
import { TRANSLATIONS } from './translations'; // Import Translations
import { TabBar } from './components/TabBar';
import { FeaturedHero } from './components/FeaturedHero';
import { QuickLinks } from './components/QuickLinks'; // Novo Import
import { CompactGameRow } from './components/CompactGameRow';
import { AppStoreModal } from './components/AppStoreModal';
import { LoginModal } from './components/LoginModal';
import { RequestGameModal } from './components/RequestGameModal';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView'; 
import { SettingsView } from './components/SettingsView';
import { PremiumModal } from './components/PremiumModal';
import { Search, Youtube, Twitch, Disc, Instagram, Hash, Loader2, AlertCircle, Crown, Zap, Shield, Star, ChevronLeft, ChevronRight, MoreHorizontal, LogIn, Gamepad2, User, Check, Timer, MessageSquarePlus, Bell } from 'lucide-react';
import { supabase } from './supabaseClient';
import { Session } from '@supabase/supabase-js';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('today');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  
  // Data state
  const [games, setGames] = useState<Game[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(USER_PROFILE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('Todos');

  // Auth State
  const [session, setSession] = useState<Session | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  
  // Premium Request State
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const [premiumRequestLoading, setPremiumRequestLoading] = useState(false);
  const [premiumStatus, setPremiumStatus] = useState<'none' | 'pending' | 'approved'>('none');

  // User Data State
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [downloadedGames, setDownloadedGames] = useState<Set<string>>(new Set());
  const [premiumExpiry, setPremiumExpiry] = useState<string | null>(null);
  const [downloadCount, setDownloadCount] = useState(0);
  
  // Settings State
  const [userSettings, setUserSettings] = useState<UserSettings>({
    theme: 'dark',
    language: 'pt-BR',
    push_enabled: true,
    terms_accepted: false
  });
  
  // Notifications State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // Countdown State
  const [offerTimeLeft, setOfferTimeLeft] = useState<string>('23:59:59');

  // Get current translation object
  const t = TRANSLATIONS[userSettings.language] || TRANSLATIONS['pt-BR'];

  // Initial Fetch & Auth Listener
  useEffect(() => {
    fetchData();
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    
    // Auth Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Theme Application Effect
  useEffect(() => {
    const root = document.documentElement;
    if (userSettings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [userSettings.theme]);

  // Fetch User Specific Data
  useEffect(() => {
    if (session?.user?.id) {
        // 1. Fetch Favorites
        const fetchFavorites = async () => {
            const { data, error } = await supabase
                .from('favorites')
                .select('game_id')
                .eq('user_id', session.user.id);
            
            if (!error && data) {
                const favSet = new Set(data.map((f: any) => f.game_id));
                setFavorites(favSet);
            }
        };
        fetchFavorites();

        // 2. Fetch Downloads
        const fetchDownloads = async () => {
            const { data, error } = await supabase
                .from('downloads')
                .select('game_id')
                .eq('user_id', session.user.id);
            
            if (!error && data) {
                const dlSet = new Set(data.map((d: any) => d.game_id));
                setDownloadedGames(dlSet);
                setDownloadCount(dlSet.size);
            }
        };
        fetchDownloads();

        // 3. Fetch User Settings
        const fetchSettings = async () => {
            const { data, error } = await supabase
                .from('user_settings')
                .select('*')
                .eq('user_id', session.user.id)
                .single();
            
            if (data && !error) {
                setUserSettings({
                    theme: data.theme,
                    language: data.language,
                    push_enabled: data.push_enabled,
                    terms_accepted: data.terms_accepted || false
                });
            } else if (!data) {
                // Create default settings if not exists
                // CHECK METADATA FROM SIGNUP
                const metaTerms = session.user.user_metadata?.terms_accepted || false;

                await supabase.from('user_settings').insert([{
                    user_id: session.user.id,
                    theme: 'dark',
                    language: 'pt-BR',
                    push_enabled: true,
                    terms_accepted: metaTerms // Use value from Signup
                }]);
                
                // Set local state immediately
                setUserSettings(prev => ({ ...prev, terms_accepted: metaTerms }));
            }
        };
        fetchSettings();

        // 4. Check Premium Status from DB (Requests Table)
        const checkPremiumStatus = async () => {
            const { data, error } = await supabase
                .from('premium_requests')
                .select('status, expires_at') // Added expires_at
                .eq('user_id', session.user.id)
                .neq('status', 'cancelled') // Filter out cancelled
                .order('created_at', { ascending: false })
                .limit(1)
                .single();

            if (!error && data) {
                setPremiumStatus(data.status as any);
                
                // If approved, set expiry directly from DB column
                if (data.status === 'approved' && data.expires_at) {
                    setPremiumExpiry(data.expires_at);
                } else if (data.status === 'approved' && !data.expires_at) {
                    // Legacy fallback: if approved but no date set, assume infinite/valid
                    // Or you could set a default visual date
                } else {
                    setPremiumExpiry(null);
                }
            } else {
                setPremiumStatus('none');
                setPremiumExpiry(null);
            }
        };
        checkPremiumStatus();

        // 5. Fetch Notifications (Private & Global)
        fetchNotifications();

        // 6. Setup Realtime Subscription for Notifications
        const channel = supabase
            .channel('realtime-notifications')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'notifications' },
                (payload) => {
                    const newNotif = payload.new as Notification;
                    // Check if it's for this user OR if it's universal (user_id is null)
                    if (newNotif.user_id === session.user.id || newNotif.user_id === null) {
                        setNotifications(prev => [newNotif, ...prev]);
                        // Increase unread count locally for instant feedback
                        setUnreadCount(prev => prev + 1);
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };

    } else {
        setFavorites(new Set());
        setDownloadedGames(new Set());
        setDownloadCount(0);
        setPremiumExpiry(null);
        setPremiumStatus('none');
        setNotifications([]);
        setUnreadCount(0);
        // Reset settings to default on logout
        setUserSettings({ theme: 'dark', language: 'pt-BR', push_enabled: true, terms_accepted: false });
    }
  }, [session]);

  const handleUpdateSettings = async (newSettings: Partial<UserSettings>) => {
    const updated = { ...userSettings, ...newSettings };
    setUserSettings(updated);

    if (session?.user?.id) {
        await supabase
            .from('user_settings')
            .upsert({ 
                user_id: session.user.id, 
                theme: updated.theme,
                language: updated.language,
                push_enabled: updated.push_enabled,
                terms_accepted: updated.terms_accepted
            });
    }
  };

  const fetchNotifications = async () => {
      if (!session) return;
      
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .or(`user_id.eq.${session.user.id},user_id.is.null`)
        .order('created_at', { ascending: false });

      if (!error && data) {
          setNotifications(data);
          const count = data.filter(n => !n.is_read).length;
          setUnreadCount(count);
      }
  };

  const handleClearAllNotifications = async () => {
      if (!session) return;

      try {
          // Delete all private notifications for this user
          await supabase.from('notifications').delete().eq('user_id', session.user.id);
          
          // Clear local state (this visually hides both private and global notifications for this session)
          setNotifications([]);
          setUnreadCount(0);
      } catch (err) {
          console.error("Error clearing notifications", err);
      }
  };

  // Countdown Logic (Persistent)
  useEffect(() => {
    const STORAGE_KEY = 'premium_offer_expiry';
    
    const updateTimer = () => {
        let deadline = localStorage.getItem(STORAGE_KEY);
        const now = new Date().getTime();

        if (!deadline || new Date(deadline).getTime() < now) {
            const newDate = new Date();
            newDate.setHours(newDate.getHours() + 24);
            deadline = newDate.toISOString();
            localStorage.setItem(STORAGE_KEY, deadline);
        }

        const targetTime = new Date(deadline).getTime();
        const difference = targetTime - now;

        if (difference > 0) {
            const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);
            
            setOfferTimeLeft(
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
            );
        } else {
             localStorage.removeItem(STORAGE_KEY); 
        }
    };

    updateTimer();
    const timerInterval = setInterval(updateTimer, 1000);

    return () => clearInterval(timerInterval);
  }, []);

  // Derived Premium State (Based on status AND DB expiry)
  const isPremium = useMemo(() => {
      if (premiumStatus === 'approved') {
          // Check expiration date from DB
          if (premiumExpiry) {
              return new Date(premiumExpiry) > new Date();
          }
          return true; // Approved but no date set yet (fallback)
      }
      return false;
  }, [premiumExpiry, premiumStatus]);

  const toggleFavorite = async (e: React.MouseEvent, gameId: string) => {
    e.stopPropagation();
    if (!session) {
        setIsLoginOpen(true);
        return;
    }

    const oldFavs = new Set(favorites);
    const newFavs = new Set(favorites);
    const isAdding = !oldFavs.has(gameId);

    if (isAdding) {
        newFavs.add(gameId);
    } else {
        newFavs.delete(gameId);
    }
    setFavorites(newFavs);

    try {
        if (isAdding) {
            const { error } = await supabase
                .from('favorites')
                .insert([{ user_id: session.user.id, game_id: gameId }]);
            if (error) throw error;
        } else {
            const { error } = await supabase
                .from('favorites')
                .delete()
                .eq('user_id', session.user.id)
                .eq('game_id', gameId);
            if (error) throw error;
        }
    } catch (err) {
        console.error("Erro ao atualizar favoritos:", err);
        setFavorites(oldFavs);
    }
  };

  const handleTrackDownload = async (gameId: string) => {
    if (!session) return;
    
    if (downloadedGames.has(gameId)) return;

    setDownloadCount(prev => prev + 1);
    setDownloadedGames(prev => new Set(prev).add(gameId));

    try {
        const { error } = await supabase.from('downloads').insert([{
            user_id: session.user.id,
            game_id: gameId
        }]);

        if (error) {
            console.error("Erro ao registrar download:", error);
        }
    } catch (err) {
        console.error("Erro ao registrar download:", err);
    }
  };

  const handlePremiumRequest = async () => {
    if (!session) return;
    setPremiumRequestLoading(true);

    const userEmail = session.user.email;

    try {
        // 1. Insert Request
        const { error } = await supabase.from('premium_requests').insert([{
            user_id: session.user.id,
            email: userEmail,
            status: 'pending'
        }]);

        if (error) throw error;

        // 2. Update local state
        setPremiumStatus('pending');

        // 3. Open WhatsApp
        const phoneNumber = "5511999999999"; // Replace with your actual number
        const message = `Olá, quero ativar meu Premium referente ao email '${userEmail}'. Obrigado!`;
        const waUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        
        window.open(waUrl, '_blank');
        setIsPremiumModalOpen(false);

    } catch (err: any) {
        alert("Erro ao processar pedido. Tente novamente.");
        console.error(err);
    } finally {
        setPremiumRequestLoading(false);
    }
  };

  const handleCancelPremium = async () => {
    if (!session) return;
    try {
        // Update DB
        const { error } = await supabase
            .from('premium_requests')
            .update({ status: 'cancelled' })
            .eq('user_id', session.user.id)
            .eq('status', 'approved');

        if (error) throw error;

        // Clear local state
        setPremiumStatus('none');
        setPremiumExpiry(null);
        
        // Add Notification
        await supabase.from('notifications').insert([{
            user_id: session.user.id,
            title: 'Premium Cancelado',
            message: 'Sua assinatura Premium foi cancelada com sucesso. Sentiremos sua falta!',
            type: 'info'
        }]);
        
    } catch (err) {
        console.error("Error cancelling:", err);
        alert("Erro ao cancelar. Tente novamente.");
    }
  };

  const handleLogout = async () => {
      await supabase.auth.signOut();
      setActiveTab('today');
  };

  const handleRequestGameClick = () => {
    if (session) {
      setIsRequestModalOpen(true);
    } else {
      setIsLoginOpen(true);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: gamesData, error: gamesError } = await supabase.from('games').select('*').order('created_at', { ascending: false });
      const { data: catsData, error: catsError } = await supabase.from('categories').select('*').order('name');
      const { data: configData } = await supabase.from('site_config').select('*').single();
      
      if (gamesError) throw gamesError;
      if (catsError) throw catsError;

      if (gamesData) {
        const mappedGames: Game[] = gamesData.map((item: any) => ({
          id: item.id?.toString(),
          title: item.title,
          subtitle: item.subtitle,
          category: item.category,
          rating: Number(item.rating),
          reviews: item.reviews,
          description: item.description,
          iconUrl: item.icon_url,
          bannerUrl: item.banner_url,
          screenshots: Array.isArray(item.screenshots) ? item.screenshots : [],
          downloadUrl: item.download_url,
          premiumDownloadUrl: item.premium_download_url, // Mapped here
          size: item.size,
          ageRating: item.age_rating,
          developer: item.developer,
          isFeatured: item.is_featured,
          badge: item.badge, // Badge Name
          badgeColor: item.badge_color // Badge Color Name
        }));
        setGames(mappedGames);

        // --- DEEP LINK LOGIC ---
        // Check for ?game=ID in URL
        const params = new URLSearchParams(window.location.search);
        const sharedGameId = params.get('game');
        
        if (sharedGameId) {
            const gameToOpen = mappedGames.find(g => g.id === sharedGameId);
            if (gameToOpen) {
                setSelectedGame(gameToOpen);
                // Clean URL (Optional - removes query param after opening)
                // window.history.replaceState({}, '', window.location.pathname);
            }
        }
      }
      if (catsData) setCategories(catsData);
      if (configData) setSiteConfig(configData);

    } catch (err: any) {
      console.error('Erro ao buscar dados:', err);
      if (err.code !== 'PGRST116') setError('Não foi possível carregar o conteúdo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategoryFilter, searchQuery, activeTab]);

  const featuredGames = useMemo(() => {
    const featured = games.filter(g => g.isFeatured);
    if (featured.length === 0 && games.length > 0) return games.slice(0, 5);
    return featured;
  }, [games]);

  const allGames = useMemo(() => games, [games]);
  const favoriteGamesList = useMemo(() => games.filter(g => favorites.has(g.id)), [games, favorites]);
  
  const filteredGames = useMemo(() => {
    let result = games;
    if (searchQuery) {
      result = result.filter(g => 
        g.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        g.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    } else if (activeTab === 'games' && selectedCategoryFilter !== 'Todos') {
        result = result.filter(g => g.category === selectedCategoryFilter);
    }
    return result;
  }, [searchQuery, games, activeTab, selectedCategoryFilter]);

  const indexOfLastGame = currentPage * itemsPerPage;
  const indexOfFirstGame = indexOfLastGame - itemsPerPage;
  const currentGames = filteredGames.slice(indexOfFirstGame, indexOfLastGame);
  const totalPages = Math.ceil(filteredGames.length / itemsPerPage);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  const getPaginationGroup = () => {
    const maxVisibleButtons = 5;
    if (totalPages <= maxVisibleButtons) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
    if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  if (loading && !games.length) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-void text-primary">
            <Loader2 className="animate-spin mb-4 text-primary" size={40} />
            <p className="text-xs uppercase tracking-[0.2em] animate-pulse">Carregando Sistema...</p>
        </div>
    );
  }

  if (error && !games.length) {
     return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-void text-secondary px-6 text-center">
            <AlertCircle className="mb-4 text-primary" size={40} />
            <p className="text-lg font-bold mb-2">Erro de Conexão</p>
            <p className="text-sm opacity-50">{error}</p>
        </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'notifications':
        return (
            <NotificationsView 
                notifications={notifications}
                onBack={() => setActiveTab('today')}
                onRefresh={fetchNotifications}
                onClearAll={handleClearAllNotifications}
                text={t} 
            />
        );
        
      case 'settings':
        return (
            <SettingsView 
                session={session}
                onBack={() => setActiveTab('profile')}
                onLogout={handleLogout}
                settings={userSettings}
                onUpdateSettings={handleUpdateSettings}
                premiumStatus={premiumStatus}
                onCancelPremium={handleCancelPremium}
            />
        );
      
      case 'today':
        return (
          <div className="animate-fade-in pb-32 min-h-screen relative overflow-hidden bg-void">
             {/* Premium Background Effects */}
             {isPremium && (
                 <div className="absolute inset-0 pointer-events-none z-0">
                     <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-gray-900/40 via-transparent to-transparent opacity-50"></div>
                     <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-[radial-gradient(circle_at_center,_rgba(233,32,79,0.03)_0%,_transparent_70%)] blur-3xl"></div>
                 </div>
             )}

            {/* Top Navigation Bar */}
            <div className={`absolute top-0 left-0 right-0 z-20 px-6 pt-6 pb-4 flex items-center justify-between transition-all ${isPremium ? 'bg-gradient-to-b from-black/80 to-transparent' : 'bg-gradient-to-b from-void to-transparent'}`}>
                <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded flex items-center justify-center ${isPremium ? 'bg-gradient-to-br from-[#E9204F] to-[#b8143a] text-black shadow-[0_0_15px_rgba(233,32,79,0.4)]' : 'bg-primary text-void'}`}>
                        {isPremium ? <Crown size={18} strokeWidth={2.5} fill="currentColor" className="text-white" /> : <Gamepad2 size={18} strokeWidth={2.5} />}
                    </div>
                    <div className="flex flex-col">
                        <span className={`text-base font-black uppercase tracking-widest leading-none ${isPremium ? 'text-transparent bg-clip-text bg-gradient-to-r from-gray-100 via-[#ffb3c6] to-gray-200' : 'text-primary'}`}>
                            GameHub
                        </span>
                        <span className={`text-[9px] font-medium tracking-[0.3em] leading-none mt-0.5 ${isPremium ? 'text-[#E9204F]/90' : 'text-secondary'}`}>
                            {isPremium ? 'PREMIUM' : 'STORE'}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Bell Icon for Notifications */}
                    {session && (
                        <button 
                            onClick={() => setActiveTab('notifications')}
                            className={`relative w-9 h-9 flex items-center justify-center rounded-full transition-colors ${isPremium ? 'bg-white/10 border border-white/20 hover:bg-white/20 text-white' : 'bg-card border border-border hover:bg-black/5 dark:hover:bg-white/10'}`}
                        >
                            <Bell size={18} className={isPremium ? "text-white" : "text-primary"} />
                            {unreadCount > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-scarlet text-[9px] font-bold text-white flex items-center justify-center rounded-full border border-void shadow-lg">
                                    {unreadCount}
                                </span>
                            )}
                        </button>
                    )}

                    {!session && (
                        <button onClick={() => setIsLoginOpen(true)} className="flex items-center gap-2 px-4 py-2 border border-border text-primary rounded-full hover:bg-primary hover:text-void transition-all font-bold text-[10px] uppercase tracking-wider backdrop-blur-md">
                            <LogIn size={12} /> {t.btn_login}
                        </button>
                    )}
                </div>
            </div>

            <div className="relative z-10">
                <FeaturedHero 
                    games={featuredGames} 
                    onSelect={setSelectedGame} 
                    isPremium={isPremium} 
                    onActivatePremium={() => {
                        if (session) {
                             if (premiumStatus === 'none') {
                                setIsPremiumModalOpen(true);
                             } else {
                                setActiveTab('profile'); // If already pending or active, go to profile
                             }
                        } else {
                            setIsLoginOpen(true);
                        }
                    }}
                    text={t}
                />

                {/* Seção de Links Rápidos (Link-in-Bio Principal) */}
                <div className="mt-4">
                  <QuickLinks links={siteConfig.links} isPremium={isPremium} />
                </div>

                <div className="px-6 mt-4 max-w-2xl mx-auto">
                    <div className="flex items-center justify-between mb-6 pb-2 border-b border-border">
                        <h2 className="text-sm font-black uppercase text-secondary tracking-widest">{t.most_popular}</h2>
                        <button onClick={() => setActiveTab('games')} className="text-[10px] font-bold text-primary uppercase hover:underline">
                            {t.see_all}
                        </button>
                    </div>
                    <div className="space-y-3">
                        {allGames.slice(0, 15).map(game => (
                            <CompactGameRow 
                                key={game.id} 
                                game={game} 
                                onClick={setSelectedGame} 
                                isFavorite={favorites.has(game.id)}
                                onToggleFavorite={toggleFavorite}
                            />
                        ))}
                    </div>
                </div>

                {/* Premium Promo - Only show if NOT premium */}
                {!isPremium && premiumStatus !== 'pending' && (
                    <div className="px-6 mt-16 mb-20 max-w-2xl mx-auto">
                        <div className="relative w-full overflow-hidden rounded-[32px] bg-[#050505] border border-white/10 shadow-2xl group">
                            
                            {/* Background Effects */}
                            <div className="absolute inset-0 opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay z-10 pointer-events-none"></div>
                            <div className="absolute top-[-50%] right-[-50%] w-[150%] h-[150%] bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.03)_0%,_transparent_50%)] animate-pulse-slow pointer-events-none"></div>
                            
                            {/* COUNTDOWN BADGE */}
                            <div className="absolute top-4 right-4 z-30">
                                <div className="bg-red-900/40 backdrop-blur-md border border-red-500/50 text-red-400 px-3 py-1.5 rounded-full flex items-center gap-2 shadow-[0_0_15px_rgba(220,38,38,0.3)] animate-pulse">
                                    <Timer size={12} className="animate-spin-slow" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">{offerTimeLeft}</span>
                                </div>
                            </div>

                            <div className="relative z-20 p-8 flex flex-col items-center text-center">
                                {/* Icon */}
                                <div className="relative mb-6">
                                    <div className="absolute inset-0 bg-white/20 blur-xl rounded-full scale-150 opacity-30"></div>
                                    <Crown size={48} className="relative z-10 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" strokeWidth={1} />
                                </div>

                                {/* Title */}
                                <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white mb-2">
                                    {t.premium_banner_title}
                                </h2>

                                {/* Price */}
                                <div className="flex items-baseline gap-1 mb-6">
                                    <span className="text-2xl font-black text-white tracking-tighter">{t.premium_banner_price}</span>
                                </div>

                                {/* Benefits Grid */}
                                <div className="grid grid-cols-1 gap-3 w-full max-w-xs mb-8">
                                    <div className="flex items-center gap-3 bg-white/5 border border-white/5 p-3 rounded-xl">
                                        <Zap size={18} className="text-white" />
                                        <span className="text-xs font-bold uppercase tracking-wider text-creme">Downloads Rápidos</span>
                                    </div>
                                    <div className="flex items-center gap-3 bg-white/5 border border-white/5 p-3 rounded-xl">
                                        <Shield size={18} className="text-white" />
                                        <span className="text-xs font-bold uppercase tracking-wider text-creme">Zero Anúncios</span>
                                    </div>
                                    <div className="flex items-center gap-3 bg-white/5 border border-white/5 p-3 rounded-xl">
                                        <Crown size={18} className="text-white" />
                                        <span className="text-xs font-bold uppercase tracking-wider text-creme">Conteúdo VIP</span>
                                    </div>
                                </div>

                                {/* CTA Button */}
                                <button 
                                    onClick={() => {
                                        if (!session) setIsLoginOpen(true);
                                        else setIsPremiumModalOpen(true);
                                    }}
                                    className="w-full py-4 bg-white text-black rounded-xl font-black uppercase tracking-[0.2em] text-xs hover:bg-creme transition-all active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.1)] relative overflow-hidden group/btn"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/10 to-transparent -translate-x-full group-hover/btn:animate-[shimmer_1.5s_infinite]"></div>
                                    <span className="relative z-10">{t.premium_btn}</span>
                                </button>
                                <p className="text-[10px] text-secondary/40 mt-4 uppercase tracking-widest">{t.premium_cancel}</p>
                            </div>
                        </div>
                    </div>
                )}
                
                <footer className="mt-12 pb-8 px-6 text-center border-t border-border pt-10 mb-20">
                    <p className="text-secondary/20 text-[10px] uppercase tracking-[0.3em]">GameHub © 2026</p>
                </footer>
            </div>
          </div>
        );

      case 'games':
        return (
          <div className="animate-fade-in pb-32 pt-10 px-6 max-w-2xl mx-auto">
            <h1 className="text-3xl font-black uppercase tracking-tight mb-8 text-primary">{t.library_title}</h1>
            
            <div className="flex flex-wrap gap-2 mb-8">
              <button 
                onClick={() => setSelectedCategoryFilter('Todos')}
                className={`px-5 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all ${selectedCategoryFilter === 'Todos' ? 'bg-primary border-primary text-void' : 'bg-transparent border-border text-secondary hover:border-primary/50'}`}
              >
                {t.filter_all}
              </button>
              {categories.map((cat) => (
                <button 
                    key={cat.id} 
                    onClick={() => setSelectedCategoryFilter(cat.name)}
                    className={`px-5 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all ${selectedCategoryFilter === cat.name ? 'bg-primary border-primary text-void' : 'bg-transparent border-border text-secondary hover:border-primary/50'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3">
                {currentGames.map((game) => (
                     <CompactGameRow 
                        key={game.id} 
                        game={game} 
                        onClick={setSelectedGame} 
                        isFavorite={favorites.has(game.id)}
                        onToggleFavorite={toggleFavorite}
                    />
                ))}
            </div>

            {totalPages > 1 && (
                <div className="flex flex-col items-center mt-12 space-y-4">
                     <div className="flex items-center space-x-2">
                        <button 
                            onClick={() => paginate(currentPage - 1)} 
                            disabled={currentPage === 1}
                            className="p-3 rounded-lg border border-border text-primary disabled:opacity-20 disabled:cursor-not-allowed hover:bg-primary hover:text-void transition-all"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        
                        <div className="flex items-center space-x-1">
                            {getPaginationGroup().map((item, index) => (
                                <React.Fragment key={index}>
                                    {item === '...' ? (
                                        <div className="w-8 h-8 flex items-center justify-center text-secondary/30 text-xs">...</div>
                                    ) : (
                                        <button
                                            onClick={() => paginate(item as number)}
                                            className={`w-8 h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center ${
                                                currentPage === item 
                                                ? 'bg-primary text-void' 
                                                : 'bg-transparent border border-border text-secondary hover:border-primary/50'
                                            }`}
                                        >
                                            {item}
                                        </button>
                                    )}
                                </React.Fragment>
                            ))}
                        </div>

                        <button 
                            onClick={() => paginate(currentPage + 1)} 
                            disabled={currentPage === totalPages}
                            className="p-3 rounded-lg border border-border text-primary disabled:opacity-20 disabled:cursor-not-allowed hover:bg-primary hover:text-void transition-all"
                        >
                            <ChevronRight size={16} />
                        </button>
                     </div>
                </div>
            )}
          </div>
        );

      case 'search':
        return (
          <div className="animate-fade-in pb-32 pt-10 px-6 max-w-2xl mx-auto">
            <h1 className="text-3xl font-black uppercase tracking-tight mb-8 text-primary">{t.explore_title}</h1>
            
            <div className="relative mb-8">
              <div className="flex items-center bg-card border border-border rounded-xl p-4 focus-within:border-primary/50 transition-colors">
                  <Search className="text-secondary mr-3" size={20} />
                  <input 
                    type="text" 
                    placeholder={t.search_placeholder} 
                    className="w-full bg-transparent text-primary focus:outline-none text-base font-medium placeholder-secondary/30"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
              </div>
            </div>
            
            <div className="space-y-4">
              {searchQuery ? (
                 filteredGames.length > 0 ? (
                    <div className="space-y-3">
                        {filteredGames.map((game) => (
                            <CompactGameRow 
                                key={game.id} 
                                game={game} 
                                onClick={setSelectedGame} 
                                isFavorite={favorites.has(game.id)}
                                onToggleFavorite={toggleFavorite}
                            />
                        ))}
                    </div>
                 ) : (
                    <div className="text-center py-10 border border-border rounded-2xl bg-card flex flex-col items-center">
                        <p className="text-secondary text-sm mb-4">{t.no_results}</p>
                    </div>
                 )
              ) : (
                <>
                    <div className="flex items-center space-x-2 mb-6 border-b border-border pb-2">
                        <Hash size={16} className="text-primary" />
                        <h2 className="text-xs font-bold uppercase text-secondary tracking-widest">{t.popular_tags}</h2>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-8">
                        {categories.slice(0, 6).map(cat => (
                            <button 
                                key={cat.id} 
                                onClick={() => { setActiveTab('games'); setSelectedCategoryFilter(cat.name); }}
                                className="bg-card border border-border hover:border-primary hover:bg-primary hover:text-void text-secondary py-4 px-4 rounded-xl text-left transition-all"
                            >
                                <span className="text-xs font-bold uppercase tracking-wider">#{cat.name}</span>
                            </button>
                        ))}
                    </div>
                </>
              )}

              {/* REQUEST GAME SECTION */}
              <div className="mt-8 pt-8 border-t border-border">
                 <div className="bg-card border border-border rounded-2xl p-6 flex items-center justify-between group cursor-pointer hover:border-primary/30 transition-all" onClick={handleRequestGameClick}>
                     <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-void rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-void transition-colors text-primary">
                             <MessageSquarePlus size={24} />
                         </div>
                         <div>
                             <h3 className="font-bold text-primary uppercase text-sm mb-1">{t.request_game_card_title}</h3>
                             <p className="text-secondary text-xs">{t.request_game_card_desc}</p>
                         </div>
                     </div>
                     <ChevronRight className="text-secondary group-hover:text-primary group-hover:translate-x-1 transition-all" />
                 </div>
              </div>
            </div>
          </div>
        );

      case 'profile':
        return (
            <ProfileView 
                session={session}
                onLoginRequest={() => setIsLoginOpen(true)}
                onLogout={handleLogout}
                favoriteGames={favoriteGamesList}
                onToggleFavorite={toggleFavorite}
                onSelectGame={setSelectedGame}
                premiumExpiry={premiumExpiry}
                onActivatePremium={() => setIsPremiumModalOpen(true)}
                downloadCount={downloadCount}
                onOpenSettings={() => setActiveTab('settings')}
                premiumStatus={premiumStatus}
                text={t}
            />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-void text-primary selection:bg-primary selection:text-void overflow-x-hidden font-sans">
      {renderContent()}
      
      {/* Hide TabBar on Notifications and Settings Views to give it a full page feel, or keep it. Keeping it for consistency. */}
      {activeTab !== 'notifications' && activeTab !== 'settings' && <TabBar currentTab={activeTab} onTabChange={setActiveTab} text={t} />}
      
      <AppStoreModal 
        game={selectedGame} 
        onClose={() => setSelectedGame(null)} 
        onDownload={handleTrackDownload}
        text={t}
        session={session}
        isPremium={isPremium} // Pass isPremium to Modal
      />

      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onLoginSuccess={() => setActiveTab('profile')}
        text={t}
      />
      
      <RequestGameModal 
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        session={session}
        text={t}
      />

      <PremiumModal 
        isOpen={isPremiumModalOpen}
        onClose={() => setIsPremiumModalOpen(false)}
        onConfirm={handlePremiumRequest}
        loading={premiumRequestLoading}
        userEmail={session?.user?.email}
        text={t}
      />
    </div>
  );
};

export default App;
