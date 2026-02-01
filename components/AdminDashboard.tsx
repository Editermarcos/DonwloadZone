
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Game, Category, SiteConfig, Link, PremiumRequest } from '../types';
import { Plus, Edit2, Trash2, X, Save, Image, Tag, Monitor, CheckSquare, Loader2, User, Link as LinkIcon, Upload, Camera, Crown, Check, AlertCircle, Palette } from 'lucide-react';

interface AdminDashboardProps {
  onLogout: () => void;
  refreshData: () => void;
  initialConfig: SiteConfig;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout, refreshData, initialConfig }) => {
  const [activeView, setActiveView] = useState<'games' | 'categories' | 'profile' | 'premium'>('games');
  const [games, setGames] = useState<Game[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [premiumRequests, setPremiumRequests] = useState<PremiumRequest[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Profile State
  const [profileConfig, setProfileConfig] = useState<SiteConfig>(initialConfig);
  
  // Edit/Add State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<Partial<Game> | null>(null);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  
  // Upload State
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeView]);

  const fetchData = async () => {
    setLoading(true);
    const { data: gamesData } = await supabase.from('games').select('*').order('created_at', { ascending: false });
    const { data: catsData } = await supabase.from('categories').select('*').order('name');
    const { data: configData } = await supabase.from('site_config').select('*').single();
    
    // Fetch Premium Requests if active view is premium
    if (activeView === 'premium') {
        const { data: premData } = await supabase
            .from('premium_requests')
            .select('*')
            .order('created_at', { ascending: false });
        if (premData) setPremiumRequests(premData as PremiumRequest[]);
    }

    if (gamesData) {
        setGames(gamesData.map((g: any) => ({
            id: g.id,
            title: g.title,
            subtitle: g.subtitle,
            category: g.category,
            rating: g.rating,
            reviews: g.reviews,
            description: g.description,
            iconUrl: g.icon_url,
            bannerUrl: g.banner_url,
            screenshots: g.screenshots || [],
            downloadUrl: g.download_url,
            premiumDownloadUrl: g.premium_download_url, // Map from DB
            size: g.size,
            ageRating: g.age_rating,
            developer: g.developer,
            isFeatured: g.is_featured,
            badge: g.badge, // Map Badge
            badgeColor: g.badge_color // Map Badge Color
        })));
    }
    if (catsData) setCategories(catsData);
    if (configData) setProfileConfig(configData);
    setLoading(false);
  };

  // --- Premium Actions ---
  const handlePremiumAction = async (requestId: string, action: 'approved' | 'rejected') => {
      try {
          if (action === 'approved') {
              // Set expiration to 30 days from now by default
              const expiry = new Date();
              expiry.setDate(expiry.getDate() + 30);
              
              await supabase
                .from('premium_requests')
                .update({ 
                    status: action, 
                    updated_at: new Date().toISOString(),
                    expires_at: expiry.toISOString() // Set Expiration
                })
                .eq('id', requestId);
          } else {
              // Rejected
              await supabase
                .from('premium_requests')
                .update({ status: action, updated_at: new Date().toISOString() })
                .eq('id', requestId);
          }
          
          fetchData(); // Refresh list
      } catch (err) {
          alert("Erro ao atualizar status.");
      }
  };

  // Função simples de upload
  const handleUpload = async (file: File, folder: string = 'misc'): Promise<string | null> => {
    try {
        setUploading(true);
        const fileExt = file.name.split('.').pop();
        const fileName = `${folder}/${Math.random().toString(36).substring(2)}.${fileExt}`;

        // Upload para o bucket 'images'
        const { error: uploadError } = await supabase.storage
            .from('images')
            .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from('images').getPublicUrl(fileName);
        return data.publicUrl;
    } catch (error: any) {
        alert('Erro no upload: ' + error.message);
        return null;
    } finally {
        setUploading(false);
    }
  };

  const handleDeleteGame = async (id: string) => {
    await supabase.from('games').delete().eq('id', id);
    setGames(games.filter(g => g.id !== id));
    fetchData();
    refreshData();
  };

  const handleDeleteCategory = async (id: number) => {
    await supabase.from('categories').delete().eq('id', id);
    setCategories(categories.filter(c => c.id !== id));
    fetchData();
  };

  const handleSaveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);
    
    const gameData = {
        title: editingGame?.title,
        subtitle: editingGame?.subtitle,
        category: editingGame?.category,
        rating: editingGame?.rating,
        reviews: editingGame?.reviews,
        description: editingGame?.description,
        icon_url: editingGame?.iconUrl,
        banner_url: editingGame?.bannerUrl,
        screenshots: editingGame?.screenshots,
        download_url: editingGame?.downloadUrl,
        premium_download_url: editingGame?.premiumDownloadUrl, // Save new field
        size: editingGame?.size,
        age_rating: editingGame?.ageRating,
        developer: editingGame?.developer,
        is_featured: editingGame?.isFeatured,
        badge: editingGame?.badge, // Save Badge
        badge_color: editingGame?.badgeColor // Save Badge Color
    };

    if (editingGame?.id) {
        await supabase.from('games').update(gameData).eq('id', editingGame.id);
    } else {
        await supabase.from('games').insert([gameData]);
    }
    
    setSaveLoading(false);
    setIsModalOpen(false);
    fetchData();
    refreshData();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);

    if (editingCategory?.id) {
        await supabase.from('categories').update({ name: editingCategory.name }).eq('id', editingCategory.id);
    } else {
        await supabase.from('categories').insert([{ name: editingCategory?.name }]);
    }
    setSaveLoading(false);
    setIsModalOpen(false);
    fetchData();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);

    const { data } = await supabase.from('site_config').select('id').single();
    
    if (data) {
        await supabase.from('site_config').update(profileConfig).eq('id', data.id);
    } else {
        await supabase.from('site_config').insert([profileConfig]);
    }
    
    setSaveLoading(false);
    fetchData();
    refreshData();
    alert('Perfil atualizado com sucesso!');
  };

  const openGameModal = (game?: Game) => {
    setEditingGame(game || {
        title: '', subtitle: '', category: categories[0]?.name || '', rating: 4.5,
        reviews: '1K', description: '', iconUrl: '', bannerUrl: '', screenshots: [],
        downloadUrl: '#', premiumDownloadUrl: '', size: '0 MB', ageRating: 'Livre', developer: '', isFeatured: false, badge: '', badgeColor: 'green'
    });
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openCategoryModal = (cat?: Category) => {
    setEditingCategory(cat || { name: '' });
    setEditingGame(null);
    setIsModalOpen(true);
  };

  const updateLink = (index: number, field: keyof Link, value: string) => {
    const newLinks = [...profileConfig.links];
    newLinks[index] = { ...newLinks[index], [field]: value };
    setProfileConfig({ ...profileConfig, links: newLinks });
  };

  const addLink = () => {
    setProfileConfig({ 
        ...profileConfig, 
        links: [...profileConfig.links, { label: 'Novo Link', url: '#', icon: 'default' }] 
    });
  };

  const removeLink = (index: number) => {
    const newLinks = profileConfig.links.filter((_, i) => i !== index);
    setProfileConfig({ ...profileConfig, links: newLinks });
  };

  const handleProfileAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const url = await handleUpload(e.target.files[0], 'avatars');
    if (url) setProfileConfig({ ...profileConfig, avatar: url });
  };

  const handleGameIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !editingGame) return;
    const url = await handleUpload(e.target.files[0], 'icons');
    if (url) setEditingGame({ ...editingGame, iconUrl: url });
  };

  const handleGameBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !editingGame) return;
    const url = await handleUpload(e.target.files[0], 'banners');
    if (url) setEditingGame({ ...editingGame, bannerUrl: url });
  };

  const handleAddScreenshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !editingGame) return;
    const url = await handleUpload(e.target.files[0], 'screenshots');
    if (url) {
        setEditingGame(prev => ({ 
            ...prev, 
            screenshots: [...(prev?.screenshots || []), url] 
        }));
    }
  };

  const removeScreenshot = (index: number) => {
      if (!editingGame) return;
      const newScreens = [...(editingGame.screenshots || [])];
      newScreens.splice(index, 1);
      setEditingGame({ ...editingGame, screenshots: newScreens });
  };

  return (
    <div className="min-h-screen bg-offblack pb-24">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-black/80 backdrop-blur-md border-b border-white/10 p-6 flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-black text-scarlet uppercase tracking-widest">Painel Admin</h1>
            <p className="text-xs text-creme/50">Gerencie todo o conteúdo do app</p>
        </div>
        <button onClick={onLogout} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-bold">
            Sair
        </button>
      </div>

      {/* Tabs */}
      <div className="flex p-4 gap-4 overflow-x-auto">
        {['games', 'categories', 'premium', 'profile'].map(tab => (
             <button 
                key={tab}
                onClick={() => setActiveView(tab as any)} 
                className={`flex-1 min-w-[100px] py-3 rounded-xl font-bold uppercase tracking-wider text-sm transition-all ${activeView === tab ? 'bg-scarlet text-white' : 'bg-card border border-white/10 text-creme/50'}`}
            >
                {tab === 'premium' ? 'Premium (Pedidos)' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
        ))}
      </div>

      {/* Content */}
      <div className="px-4">
        {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-scarlet" size={40} /></div>
        ) : activeView === 'games' ? (
            <div className="space-y-3">
                <button onClick={() => openGameModal()} className="w-full py-4 border-2 border-dashed border-white/20 rounded-2xl text-creme/50 hover:border-scarlet hover:text-scarlet transition-all flex items-center justify-center font-bold uppercase gap-2">
                    <Plus size={20} /> Adicionar Novo Jogo
                </button>
                {games.map(game => (
                    <div key={game.id} className="bg-card border border-white/10 p-4 rounded-xl flex items-center gap-4">
                        <img src={game.iconUrl} className="w-12 h-12 rounded-lg object-cover bg-white/5" />
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <h3 className="font-bold text-creme truncate">{game.title}</h3>
                                {game.isFeatured && <span className="bg-scarlet text-[8px] px-1.5 rounded text-white font-bold uppercase">Destaque</span>}
                                {game.badge && (
                                    <span className={`text-[8px] px-1.5 rounded font-bold uppercase border bg-white/10 text-white`}>
                                        {game.badge}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-creme/40">{game.category}</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => openGameModal(game)} className="p-2 bg-white/5 rounded-lg hover:bg-white/10 text-creme"><Edit2 size={16} /></button>
                            <button onClick={() => handleDeleteGame(game.id)} className="p-2 bg-red-900/20 rounded-lg hover:bg-red-900/40 text-red-500"><Trash2 size={16} /></button>
                        </div>
                    </div>
                ))}
            </div>
        ) : activeView === 'categories' ? (
            <div className="space-y-3">
                 <button onClick={() => openCategoryModal()} className="w-full py-4 border-2 border-dashed border-white/20 rounded-2xl text-creme/50 hover:border-scarlet hover:text-scarlet transition-all flex items-center justify-center font-bold uppercase gap-2">
                    <Plus size={20} /> Adicionar Categoria
                </button>
                {categories.map(cat => (
                    <div key={cat.id} className="bg-card border border-white/10 p-4 rounded-xl flex items-center justify-between">
                        <span className="font-bold text-creme text-lg">{cat.name}</span>
                        <div className="flex gap-2">
                            <button onClick={() => openCategoryModal(cat)} className="p-2 bg-white/5 rounded-lg hover:bg-white/10 text-creme"><Edit2 size={16} /></button>
                            <button onClick={() => handleDeleteCategory(cat.id)} className="p-2 bg-red-900/20 rounded-lg hover:bg-red-900/40 text-red-500"><Trash2 size={16} /></button>
                        </div>
                    </div>
                ))}
            </div>
        ) : activeView === 'premium' ? (
            <div className="space-y-4">
                <h3 className="text-sm font-bold text-creme uppercase mb-2 ml-1">Solicitações Recentes</h3>
                {premiumRequests.length === 0 ? (
                    <div className="text-center py-10 text-creme/50 text-sm border border-dashed border-white/10 rounded-2xl">
                        Nenhum pedido de premium encontrado.
                    </div>
                ) : (
                    premiumRequests.map(req => (
                        <div key={req.id} className="bg-card border border-white/10 p-5 rounded-xl flex flex-col gap-3">
                             <div className="flex justify-between items-start">
                                 <div>
                                     <div className="flex items-center gap-2 mb-1">
                                        <span className={`w-2 h-2 rounded-full ${req.status === 'pending' ? 'bg-yellow-500' : req.status === 'approved' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                        <span className="text-xs font-bold uppercase text-creme tracking-widest">{req.status === 'pending' ? 'Pendente' : req.status === 'approved' ? 'Aprovado' : 'Rejeitado'}</span>
                                     </div>
                                     <p className="text-white font-bold">{req.email}</p>
                                     <p className="text-[10px] text-creme/40">{new Date(req.created_at).toLocaleString()}</p>
                                 </div>
                                 <Crown size={20} className="text-yellow-500" />
                             </div>
                             
                             {req.status === 'pending' && (
                                 <div className="flex gap-3 mt-2">
                                     <button 
                                        onClick={() => handlePremiumAction(req.id, 'approved')}
                                        className="flex-1 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 text-green-500 py-2 rounded-lg text-xs font-bold uppercase flex items-center justify-center gap-2"
                                     >
                                        <Check size={14} /> Aprovar
                                     </button>
                                     <button 
                                        onClick={() => handlePremiumAction(req.id, 'rejected')}
                                        className="flex-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-500 py-2 rounded-lg text-xs font-bold uppercase flex items-center justify-center gap-2"
                                     >
                                        <X size={14} /> Rejeitar
                                     </button>
                                 </div>
                             )}
                        </div>
                    ))
                )}
            </div>
        ) : (
            <div className="bg-card border border-white/10 p-6 rounded-2xl">
                 <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="flex flex-col items-center mb-6">
                        <div className="relative group w-28 h-28 cursor-pointer">
                             <img src={profileConfig.avatar} className="w-full h-full rounded-full border-2 border-scarlet object-cover group-hover:opacity-50 transition-opacity" />
                             <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera size={24} className="text-white" />
                             </div>
                             <input 
                                type="file" 
                                accept="image/*" 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                                onChange={handleProfileAvatarUpload}
                                disabled={uploading}
                             />
                             {uploading && <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full"><Loader2 className="animate-spin text-scarlet"/></div>}
                        </div>
                        <p className="text-[10px] uppercase font-bold text-creme/50 mt-2">Clique para alterar foto</p>
                    </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs text-creme/50 uppercase font-bold">Nome</label>
                            <input className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none" 
                                value={profileConfig.name} onChange={e => setProfileConfig({...profileConfig, name: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-creme/50 uppercase font-bold">Handle (@)</label>
                            <input className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none" 
                                value={profileConfig.handle} onChange={e => setProfileConfig({...profileConfig, handle: e.target.value})} />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs text-creme/50 uppercase font-bold">Bio</label>
                        <textarea className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none h-24" 
                            value={profileConfig.bio} onChange={e => setProfileConfig({...profileConfig, bio: e.target.value})} />
                    </div>

                    <div className="space-y-4 pt-4 border-t border-white/10">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-white uppercase flex items-center gap-2"><LinkIcon size={18}/> Links Sociais</h3>
                            <button type="button" onClick={addLink} className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-creme uppercase font-bold">+ Adicionar</button>
                        </div>
                        {profileConfig.links.map((link, idx) => (
                            <div key={idx} className="flex gap-2 items-start bg-white/5 p-3 rounded-xl">
                                <div className="flex-1 space-y-2">
                                    <input placeholder="Nome (Ex: YouTube)" className="w-full bg-black/30 border border-white/10 rounded p-2 text-white text-xs" 
                                        value={link.label} onChange={e => updateLink(idx, 'label', e.target.value)} />
                                    <input placeholder="URL (https://...)" className="w-full bg-black/30 border border-white/10 rounded p-2 text-white text-xs font-mono" 
                                        value={link.url} onChange={e => updateLink(idx, 'url', e.target.value)} />
                                     <select className="w-full bg-black/30 border border-white/10 rounded p-2 text-white text-xs"
                                        value={link.icon} onChange={e => updateLink(idx, 'icon', e.target.value)}>
                                        <option value="youtube">YouTube</option>
                                        <option value="twitch">Twitch</option>
                                        <option value="discord">Discord</option>
                                        <option value="instagram">Instagram</option>
                                        <option value="default">Outro</option>
                                    </select>
                                </div>
                                <button type="button" onClick={() => removeLink(idx)} className="p-2 text-red-500 hover:bg-red-500/10 rounded"><Trash2 size={16} /></button>
                            </div>
                        ))}
                    </div>

                    <button type="submit" disabled={saveLoading} className="w-full bg-scarlet hover:bg-red-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg">
                        {saveLoading ? <Loader2 className="animate-spin"/> : <><Save size={20}/> SALVAR PERFIL</>}
                    </button>
                 </form>
            </div>
        )}
      </div>

      {/* Edit Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
             <div className="bg-card border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl animate-fade-in flex flex-col">
                <div className="p-6 border-b border-white/10 flex justify-between items-center sticky top-0 bg-card z-10">
                    <h2 className="text-xl font-black text-white uppercase">
                        {editingGame ? (editingGame.id ? 'Editar Jogo' : 'Novo Jogo') : (editingCategory?.id ? 'Editar Categoria' : 'Nova Categoria')}
                    </h2>
                    <button onClick={() => setIsModalOpen(false)} className="text-creme/50 hover:text-white"><X size={24} /></button>
                </div>
                <div className="p-6">
                    {editingGame ? (
                        <form onSubmit={handleSaveGame} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs text-creme/50 uppercase font-bold">Título</label>
                                    <input required className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none" 
                                        value={editingGame.title} onChange={e => setEditingGame({...editingGame, title: e.target.value})} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs text-creme/50 uppercase font-bold">Subtítulo</label>
                                    <input className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none" 
                                        value={editingGame.subtitle} onChange={e => setEditingGame({...editingGame, subtitle: e.target.value})} />
                                </div>
                            </div>

                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs text-creme/50 uppercase font-bold">Link Download (Grátis / Encurtador)</label>
                                    <input className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none font-mono text-xs" 
                                        value={editingGame.downloadUrl} onChange={e => setEditingGame({...editingGame, downloadUrl: e.target.value})} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs text-[#E9204F] uppercase font-bold">Link Premium (Direto)</label>
                                    <input className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none font-mono text-xs" 
                                        value={editingGame.premiumDownloadUrl || ''} onChange={e => setEditingGame({...editingGame, premiumDownloadUrl: e.target.value})} placeholder="Opcional" />
                                </div>
                            </div>
                            
                            {/* Rest of inputs */}
                            <div className="space-y-1">
                                <label className="text-xs text-creme/50 uppercase font-bold">Descrição</label>
                                <textarea className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none h-20" 
                                    value={editingGame.description} onChange={e => setEditingGame({...editingGame, description: e.target.value})} />
                            </div>

                             {/* Image Uploads */}
                            <div className="grid grid-cols-3 gap-4">
                                 <div className="space-y-1">
                                    <label className="text-xs text-creme/50 uppercase font-bold">Ícone</label>
                                    <div className="relative w-full h-20 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center overflow-hidden group">
                                         {editingGame.iconUrl ? <img src={editingGame.iconUrl} className="w-full h-full object-cover" /> : <Image className="text-white/20"/>}
                                         <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleGameIconUpload} disabled={uploading} />
                                         {uploading && <div className="absolute inset-0 flex items-center justify-center bg-black/50"><Loader2 className="animate-spin"/></div>}
                                    </div>
                                </div>
                                <div className="space-y-1 col-span-2">
                                    <label className="text-xs text-creme/50 uppercase font-bold">Banner</label>
                                    <div className="relative w-full h-20 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center overflow-hidden group">
                                         {editingGame.bannerUrl ? <img src={editingGame.bannerUrl} className="w-full h-full object-cover" /> : <Image className="text-white/20"/>}
                                         <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleGameBannerUpload} disabled={uploading} />
                                         {uploading && <div className="absolute inset-0 flex items-center justify-center bg-black/50"><Loader2 className="animate-spin"/></div>}
                                    </div>
                                </div>
                            </div>

                            {/* Additional Stats */}
                            <div className="grid grid-cols-3 gap-2">
                                 <div className="space-y-1">
                                    <label className="text-xs text-creme/50 uppercase font-bold">Tamanho</label>
                                    <input className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-scarlet outline-none" 
                                        value={editingGame.size} onChange={e => setEditingGame({...editingGame, size: e.target.value})} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs text-creme/50 uppercase font-bold">Idade</label>
                                    <input className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-scarlet outline-none" 
                                        value={editingGame.ageRating} onChange={e => setEditingGame({...editingGame, ageRating: e.target.value})} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs text-creme/50 uppercase font-bold">Dev</label>
                                    <input className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:border-scarlet outline-none" 
                                        value={editingGame.developer} onChange={e => setEditingGame({...editingGame, developer: e.target.value})} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs text-creme/50 uppercase font-bold">Selo / Badge</label>
                                    <input className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none"
                                        placeholder="Ex: Novo"
                                        value={editingGame.badge || ''} onChange={e => setEditingGame({...editingGame, badge: e.target.value})} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs text-creme/50 uppercase font-bold flex items-center gap-2">
                                        Cor do Selo <Palette size={10}/>
                                    </label>
                                    <div className="flex gap-2">
                                        {/* Preset Select */}
                                        <select 
                                            className="w-1/3 bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none appearance-none text-xs"
                                            onChange={e => setEditingGame({...editingGame, badgeColor: e.target.value})}
                                            value={['green', 'red', 'blue', 'yellow', 'purple', 'orange'].includes(editingGame.badgeColor || '') ? editingGame.badgeColor : ''}
                                        >
                                            <option value="" disabled>Presets</option>
                                            <option value="green" className="bg-black text-emerald-500">Verde</option>
                                            <option value="red" className="bg-black text-red-500">Vermelho</option>
                                            <option value="blue" className="bg-black text-blue-500">Azul</option>
                                            <option value="yellow" className="bg-black text-yellow-500">Amarelo</option>
                                            <option value="purple" className="bg-black text-purple-500">Roxo</option>
                                            <option value="orange" className="bg-black text-orange-500">Laranja</option>
                                        </select>

                                        {/* Hybrid Input: Text + Color Picker */}
                                        <div className="relative flex-1">
                                            <input 
                                                type="text"
                                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 pl-3 pr-10 text-white focus:border-scarlet outline-none font-mono text-xs"
                                                placeholder="#HEX ou Nome"
                                                value={editingGame.badgeColor || ''} 
                                                onChange={e => setEditingGame({...editingGame, badgeColor: e.target.value})} 
                                            />
                                            <div className="absolute right-1 top-1 bottom-1 w-8 rounded overflow-hidden border border-white/10">
                                                <input 
                                                    type="color" 
                                                    className="w-full h-full opacity-0 cursor-pointer absolute inset-0 z-10"
                                                    onChange={e => setEditingGame({...editingGame, badgeColor: e.target.value})}
                                                    value={editingGame.badgeColor?.startsWith('#') && editingGame.badgeColor.length === 7 ? editingGame.badgeColor : '#ffffff'}
                                                />
                                                <div 
                                                    className="w-full h-full" 
                                                    style={{ 
                                                        backgroundColor: editingGame.badgeColor?.startsWith('#') ? editingGame.badgeColor : 'transparent',
                                                        backgroundImage: !editingGame.badgeColor?.startsWith('#') ? 'linear-gradient(45deg, #333 25%, transparent 25%), linear-gradient(-45deg, #333 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #333 75%), linear-gradient(-45deg, transparent 75%, #333 75%)' : 'none',
                                                        backgroundSize: '10px 10px',
                                                        backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0px' 
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-3 py-2">
                                <input type="checkbox" id="featured" className="w-4 h-4" checked={editingGame.isFeatured} onChange={e => setEditingGame({...editingGame, isFeatured: e.target.checked})}/>
                                <label htmlFor="featured" className="text-sm font-bold text-white uppercase">Destacar este jogo</label>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-creme/50 uppercase font-bold">Categoria</label>
                                <select className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-scarlet outline-none appearance-none"
                                    value={editingGame.category} onChange={e => setEditingGame({...editingGame, category: e.target.value})}>
                                    {categories.map(c => <option key={c.id} value={c.name} className="bg-black">{c.name}</option>)}
                                </select>
                            </div>
                            <button type="submit" disabled={saveLoading} className="w-full bg-scarlet hover:bg-red-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg">
                                {saveLoading ? <Loader2 className="animate-spin"/> : <><Save size={20}/> SALVAR JOGO</>}
                            </button>
                        </form>
                    ) : (
                         <form onSubmit={handleSaveCategory} className="space-y-6">
                             <div className="space-y-1">
                                <label className="text-xs text-creme/50 uppercase font-bold">Nome da Categoria</label>
                                <input required className="w-full bg-white/5 border border-white/10 rounded-lg p-4 text-white text-lg focus:border-scarlet outline-none" 
                                    value={editingCategory?.name} onChange={e => setEditingCategory({...editingCategory, name: e.target.value})} />
                            </div>
                            <button type="submit" disabled={saveLoading} className="w-full bg-scarlet hover:bg-red-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg">
                                {saveLoading ? <Loader2 className="animate-spin"/> : <><Save size={20}/> SALVAR CATEGORIA</>}
                            </button>
                         </form>
                    )}
                </div>
             </div>
          </div>
      )}
    </div>
  );
};
