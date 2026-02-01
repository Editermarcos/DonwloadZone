
import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Lock, Mail, Loader2, X, UserPlus, LogIn, MailCheck, ArrowLeft, User, Calendar, Eye, EyeOff, FileText, Check, KeyRound } from 'lucide-react';
import { CustomDatePicker } from './CustomDatePicker';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
  text?: any;
}

type AuthView = 'login' | 'signup' | 'verify' | 'forgot';

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLoginSuccess, text }) => {
  const [view, setView] = useState<AuthView>('login');
  
  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); 
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false); // New State
  
  // UI State
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Date Picker State
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  if (!isOpen) return null;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (view === 'signup') {
        // Validação básica
        if (!fullName.trim()) throw new Error('Por favor, informe seu nome completo.');
        if (!birthDate) throw new Error('Por favor, informe sua data de nascimento.');
        if (password !== confirmPassword) throw new Error('As senhas não coincidem.');
        if (!termsAccepted) throw new Error('Você deve aceitar os Termos de Uso para continuar.');

        // Criar conta com metadados
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              birth_date: birthDate,
              terms_accepted: true // Salva no metadata do usuário
            },
          },
        });
        if (signUpError) throw signUpError;

        // Criar Notificação de Boas-vindas
        if (signUpData.user) {
            await supabase.from('notifications').insert([
                {
                    user_id: signUpData.user.id,
                    title: 'Bem-vindo ao GameHub!',
                    message: `Olá ${fullName}! Estamos felizes em ter você aqui. Explore nossa biblioteca e aproveite os melhores jogos.`,
                    type: 'welcome'
                }
            ]);
        }
        
        // Sucesso no cadastro -> Vai para tela de verificação
        setView('verify');

      } else if (view === 'forgot') {
          // Lógica de Esqueci minha senha - Redireciona para o arquivo HTML separado
          const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
              redirectTo: `${window.location.origin}/reset-password.html`, 
          });
          
          if (resetError) throw resetError;
          setResetSent(true);

      } else {
        // Login
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        
        onLoginSuccess();
        onClose();
        resetState();
      }
    } catch (err: any) {
      setError(err.message === 'User already registered' ? 'Usuário já cadastrado.' : err.message || 'Erro ao autenticar.');
    } finally {
      setLoading(false);
    }
  };

  const resetState = () => {
    setView('login');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setBirthDate('');
    setTermsAccepted(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setError(null);
    setResetSent(false);
  };

  const switchView = () => {
    setView(view === 'login' ? 'signup' : 'login');
    setError(null);
  };

  // Helper to display friendly date
  const getFormattedDate = () => {
    if (!birthDate) return '';
    const [year, month, day] = birthDate.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <>
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
        <div className="bg-card border border-border w-full max-w-md p-8 rounded-3xl relative animate-fade-in shadow-2xl overflow-y-auto max-h-[90vh] no-scrollbar">
            <button onClick={onClose} className="absolute top-4 right-4 text-secondary/50 hover:text-primary transition-colors">
            <X size={24} />
            </button>

            {view === 'verify' ? (
            // TELA DE VERIFICAÇÃO DE EMAIL
            <div className="flex flex-col items-center text-center py-4">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6 border border-green-500/50 animate-pulse-slow">
                    <MailCheck className="text-green-500" size={40} />
                </div>
                <h2 className="text-2xl font-black uppercase text-primary tracking-widest mb-2">
                    Verifique seu Email
                </h2>
                <p className="text-secondary/80 text-sm mb-8 leading-relaxed">
                    Enviamos um link de confirmação para <br/>
                    <span className="text-primary font-bold">{email}</span>.
                    <br/>Por favor, verifique sua caixa de entrada (e spam) para ativar sua conta.
                </p>
                
                <button
                    onClick={() => { resetState(); }}
                    className="w-full bg-void hover:bg-black/5 dark:hover:bg-white/10 border border-border text-primary font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-wide"
                >
                    <ArrowLeft size={16} /> Voltar
                </button>
            </div>
            ) : view === 'forgot' ? (
                // TELA DE ESQUECI MINHA SENHA
                <div className="flex flex-col py-2 animate-fade-in">
                    {resetSent ? (
                         <div className="flex flex-col items-center text-center">
                            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 border border-primary/30">
                                <MailCheck className="text-primary" size={40} />
                            </div>
                            <h2 className="text-xl font-black uppercase text-primary tracking-widest mb-2">
                                Email Enviado
                            </h2>
                            <p className="text-secondary/80 text-sm mb-8 leading-relaxed">
                                Se o email <span className="font-bold text-primary">{email}</span> estiver cadastrado, você receberá um link para redefinir sua senha em instantes.
                            </p>
                            <button
                                onClick={() => setView('login')}
                                className="w-full bg-primary text-void font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-wide"
                            >
                                Voltar ao Login
                            </button>
                         </div>
                    ) : (
                        <>
                            <div className="flex flex-col items-center mb-6 text-center">
                                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 border border-primary/20">
                                    <KeyRound className="text-primary" size={32} />
                                </div>
                                <h2 className="text-2xl font-black uppercase text-primary tracking-widest">
                                    Recuperar Senha
                                </h2>
                                <p className="text-secondary/50 text-sm mt-2">
                                    Digite seu email e enviaremos um link para você redefinir sua senha.
                                </p>
                            </div>

                            <form onSubmit={handleAuth} className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-xs uppercase font-bold text-secondary/70 ml-1">Email Cadastrado</label>
                                    <div className="relative">
                                    <Mail className="absolute left-4 top-3.5 text-secondary/30" size={18} />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-void border border-border rounded-xl py-3 pl-12 pr-4 text-primary focus:outline-none focus:border-primary transition-colors placeholder-secondary/20"
                                        placeholder="seu@email.com"
                                        required
                                    />
                                    </div>
                                </div>

                                {error && (
                                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-xs p-3 rounded-lg text-center flex items-center justify-center gap-2 animate-fade-in">
                                        <span>{error}</span>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-primary hover:opacity-90 text-void font-bold py-3.5 rounded-xl transition-all shadow-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed mt-4 uppercase tracking-widest text-sm"
                                >
                                    {loading ? <Loader2 className="animate-spin" /> : 'ENVIAR LINK'}
                                </button>
                                
                                <button 
                                    type="button"
                                    onClick={() => setView('login')}
                                    className="w-full mt-2 text-xs text-secondary hover:text-primary uppercase font-bold tracking-wider transition-colors py-2"
                                >
                                    Cancelar
                                </button>
                            </form>
                        </>
                    )}
                </div>
            ) : (
            // TELA DE LOGIN / CADASTRO
            <>
                <div className="flex flex-col items-center mb-8">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 border border-primary/20">
                    {view === 'signup' ? <UserPlus className="text-primary" size={32} /> : <LogIn className="text-primary" size={32} />}
                </div>
                <h2 className="text-2xl font-black uppercase text-primary tracking-widest">
                    {view === 'signup' ? (text?.login_create || 'Criar Conta') : (text?.login_welcome || 'Bem-vindo')}
                </h2>
                <p className="text-secondary/50 text-sm">
                    {view === 'signup' ? (text?.signup_sub || 'Preencha seus dados') : (text?.login_sub || 'Faça login para continuar')}
                </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-4">
                
                {/* Campos adicionais para Cadastro */}
                {view === 'signup' && (
                    <>
                        <div className="space-y-1 animate-fade-in">
                            <label className="text-xs uppercase font-bold text-secondary/70 ml-1">{text?.name}</label>
                            <div className="relative">
                            <User className="absolute left-4 top-3.5 text-secondary/30" size={18} />
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full bg-void border border-border rounded-xl py-3 pl-12 pr-4 text-primary focus:outline-none focus:border-primary transition-colors placeholder-secondary/20"
                                placeholder="Seu nome"
                                required={view === 'signup'}
                            />
                            </div>
                        </div>

                        <div className="space-y-1 animate-fade-in">
                            <label className="text-xs uppercase font-bold text-secondary/70 ml-1">{text?.birth_date}</label>
                            <div className="relative cursor-pointer" onClick={() => setIsDatePickerOpen(true)}>
                                <Calendar className="absolute left-4 top-3.5 text-secondary/30" size={18} />
                                {/* Read Only Input triggering Modal */}
                                <div className={`w-full bg-void border border-border rounded-xl py-3 pl-12 pr-4 font-medium transition-colors h-[50px] flex items-center ${birthDate ? 'text-primary' : 'text-secondary/30'}`}>
                                    {birthDate ? getFormattedDate() : 'DD/MM/AAAA'}
                                </div>
                                {/* Hidden actual input for validation if needed, or just rely on state */}
                                <input 
                                    type="text" 
                                    className="hidden" 
                                    value={birthDate} 
                                    readOnly 
                                    required={view === 'signup'} 
                                />
                            </div>
                        </div>
                    </>
                )}

                <div className="space-y-1">
                    <label className="text-xs uppercase font-bold text-secondary/70 ml-1">{text?.email}</label>
                    <div className="relative">
                    <Mail className="absolute left-4 top-3.5 text-secondary/30" size={18} />
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-void border border-border rounded-xl py-3 pl-12 pr-4 text-primary focus:outline-none focus:border-primary transition-colors placeholder-secondary/20"
                        placeholder="seu@email.com"
                        required
                    />
                    </div>
                </div>
                
                {/* Password Field */}
                <div className="space-y-1">
                    <label className="text-xs uppercase font-bold text-secondary/70 ml-1">{text?.password}</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-3.5 text-secondary/30" size={18} />
                        <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-void border border-border rounded-xl py-3 pl-12 pr-12 text-primary focus:outline-none focus:border-primary transition-colors placeholder-secondary/20"
                            placeholder="••••••••"
                            required
                            minLength={6}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-3.5 text-secondary/30 hover:text-primary transition-colors"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                {/* Confirm Password Field (Signup Only) */}
                {view === 'signup' && (
                    <div className="space-y-1 animate-fade-in">
                        <label className="text-xs uppercase font-bold text-secondary/70 ml-1">Confirmar Senha</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-3.5 text-secondary/30" size={18} />
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-void border border-border rounded-xl py-3 pl-12 pr-12 text-primary focus:outline-none focus:border-primary transition-colors placeholder-secondary/20"
                                placeholder="••••••••"
                                required={view === 'signup'}
                                minLength={6}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-3.5 text-secondary/30 hover:text-primary transition-colors"
                            >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>
                )}

                {/* Esqueci minha senha (Login Only) */}
                {view === 'login' && (
                    <div className="flex justify-end">
                        <button 
                            type="button"
                            onClick={() => setView('forgot')}
                            className="text-[10px] uppercase font-bold text-secondary hover:text-primary transition-colors"
                        >
                            Esqueci minha senha
                        </button>
                    </div>
                )}
                
                {/* Terms Checkbox (Signup Only) */}
                {view === 'signup' && (
                     <div 
                        className="flex items-start gap-3 p-2 animate-fade-in cursor-pointer group"
                        onClick={() => setTermsAccepted(!termsAccepted)}
                     >
                         <div className={`
                            w-5 h-5 rounded border mt-0.5 flex items-center justify-center transition-all shrink-0
                            ${termsAccepted ? 'bg-primary border-primary text-void' : 'bg-transparent border-border group-hover:border-primary'}
                         `}>
                             {termsAccepted && <Check size={14} strokeWidth={3} />}
                         </div>
                         <p className="text-xs text-secondary leading-tight select-none">
                             Li e concordo com os <span className="text-primary font-bold underline">Termos de Uso</span> e <span className="text-primary font-bold underline">Política de Privacidade</span>.
                         </p>
                     </div>
                )}

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-xs p-3 rounded-lg text-center flex items-center justify-center gap-2 animate-fade-in">
                    <span>{error}</span>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary hover:opacity-90 text-void font-bold py-3.5 rounded-xl transition-all shadow-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed mt-4 uppercase tracking-widest text-sm"
                >
                    {loading ? <Loader2 className="animate-spin" /> : (view === 'signup' ? (text?.btn_signup || 'CRIAR CONTA') : (text?.btn_login || 'ENTRAR'))}
                </button>
                </form>

                <div className="mt-6 pt-6 border-t border-border text-center">
                <button 
                    onClick={switchView}
                    className="text-xs text-secondary/50 hover:text-primary uppercase font-bold tracking-wider transition-colors"
                >
                    {view === 'signup' ? (text?.have_account || 'Já tem uma conta?') : (text?.no_account || 'Não tem conta? Cadastre-se')}
                </button>
                </div>
            </>
            )}
        </div>
        </div>

        {/* Custom Date Picker Overlay */}
        <CustomDatePicker 
            isOpen={isDatePickerOpen}
            onClose={() => setIsDatePickerOpen(false)}
            value={birthDate}
            onChange={(date) => setBirthDate(date)}
        />
    </>
  );
};
