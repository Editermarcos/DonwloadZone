
import React, { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';
import { supabase } from '../supabaseClient';

interface ResetPasswordPageProps {
  onSuccess: () => void;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onSuccess }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  // Verificar se existe uma sessão válida (o hash da URL é processado pelo supabase client automaticamente)
  useEffect(() => {
    const checkSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            // Se não houver sessão, verificar se o evento onAuthStateChange captura o recovery
            // O supabase processa o hash (#access_token=...) automaticamente ao carregar
            const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
                if (event === 'PASSWORD_RECOVERY' || session) {
                    setCheckingSession(false);
                }
            });
            
            // Timeout de segurança caso o link seja inválido
            setTimeout(() => {
                setCheckingSession(false);
            }, 2000);
        } else {
            setCheckingSession(false);
        }
    };
    checkSession();
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (password.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres.');
        setLoading(false);
        return;
    }

    if (password !== confirmPassword) {
        setError('As senhas não coincidem.');
        setLoading(false);
        return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) throw error;

      setSuccess(true);
      // Aguarda um pouco para o usuário ver a mensagem de sucesso antes de redirecionar
      setTimeout(() => {
        onSuccess();
      }, 3000);

    } catch (err: any) {
      setError(err.message || 'Erro ao redefinir senha.');
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
      return (
        <div className="min-h-screen bg-void flex items-center justify-center">
            <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border p-8 rounded-3xl shadow-2xl animate-fade-in relative overflow-hidden">
        
        {/* Background Decoration */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-primary opacity-50"></div>

        <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 border border-primary/20">
                {success ? <CheckCircle2 className="text-green-500" size={32} /> : <Lock className="text-primary" size={32} />}
            </div>
            <h2 className="text-2xl font-black uppercase text-primary tracking-widest mb-2">
                {success ? 'Senha Atualizada!' : 'Nova Senha'}
            </h2>
            <p className="text-secondary/60 text-sm">
                {success ? 'Sua senha foi alterada com sucesso. Redirecionando...' : 'Defina sua nova senha de acesso.'}
            </p>
        </div>

        {!success ? (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div className="space-y-1">
                    <label className="text-xs uppercase font-bold text-secondary/70 ml-1">Nova Senha</label>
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

                <div className="space-y-1">
                    <label className="text-xs uppercase font-bold text-secondary/70 ml-1">Confirmar Senha</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-3.5 text-secondary/30" size={18} />
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-void border border-border rounded-xl py-3 pl-12 pr-4 text-primary focus:outline-none focus:border-primary transition-colors placeholder-secondary/20"
                            placeholder="••••••••"
                            required
                            minLength={6}
                        />
                    </div>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-xs p-3 rounded-lg text-center flex items-center justify-center gap-2 animate-fade-in">
                        <AlertTriangle size={14} />
                        <span>{error}</span>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary hover:opacity-90 text-void font-bold py-3.5 rounded-xl transition-all shadow-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed mt-4 uppercase tracking-widest text-sm"
                >
                    {loading ? <Loader2 className="animate-spin" /> : 'REDEFINIR SENHA'}
                </button>

                <div className="text-center mt-4">
                    <a href="/" className="text-xs text-secondary hover:text-primary transition-colors font-bold uppercase tracking-wider flex items-center justify-center gap-1">
                        <ArrowLeft size={12} /> Voltar para o início
                    </a>
                </div>
            </form>
        ) : (
             <div className="flex justify-center">
                <Loader2 className="animate-spin text-primary" size={24} />
             </div>
        )}
      </div>
    </div>
  );
};
