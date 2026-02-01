

import React, { useState } from 'react';
import { ArrowLeft, User, Bell, Shield, Smartphone, Globe, LogOut, ChevronRight, Moon, HelpCircle, FileText, Mail, MessageCircle, ChevronDown, Sun, Check, AlertCircle, AlertTriangle, X } from 'lucide-react';
import { Session } from '@supabase/supabase-js';
import { UserSettings } from '../types';

interface SettingsViewProps {
  session: Session | null;
  onBack: () => void;
  onLogout: () => void;
  settings: UserSettings;
  onUpdateSettings: (s: Partial<UserSettings>) => void;
  premiumStatus?: 'none' | 'pending' | 'approved';
  onCancelPremium?: () => void;
}

type SettingsSubView = 'menu' | 'terms' | 'support' | 'languages';

const LANGUAGES = [
    { code: 'pt-BR', name: 'Português (BR)', flag: '🇧🇷' },
    { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
    { code: 'es-ES', name: 'Español', flag: '🇪🇸' },
    { code: 'fr-FR', name: 'Français', flag: '🇫🇷' },
    { code: 'de-DE', name: 'Deutsch', flag: '🇩🇪' },
] as const;

export const SettingsView: React.FC<SettingsViewProps> = ({ session, onBack, onLogout, settings, onUpdateSettings, premiumStatus, onCancelPremium }) => {
  const [currentView, setCurrentView] = useState<SettingsSubView>('menu');
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  
  const userEmail = session?.user?.email || 'N/A';
  const userId = session?.user?.id || 'N/A';
  const lastSignIn = session?.user?.last_sign_in_at 
    ? new Date(session.user.last_sign_in_at).toLocaleDateString('pt-BR') 
    : 'N/A';

  const togglePush = () => onUpdateSettings({ push_enabled: !settings.push_enabled });
  const toggleTheme = () => onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  
  // Basic UI Translations
  const t: Record<string, any> = {
      'pt-BR': {
          title: 'Configurações',
          subtitle: 'Gerencie sua conta e preferências',
          accountSection: 'Sua Conta',
          email: 'Email',
          userId: 'ID do Usuário',
          prefSection: 'Preferências',
          push: 'Notificações Push',
          lang: 'Idioma',
          langSelect: 'Selecione o Idioma',
          appearance: 'Aparência',
          themeName: settings.theme === 'dark' ? 'Modo Escuro' : 'Modo Claro',
          aboutSection: 'Sobre o App',
          version: 'Versão',
          terms: 'Termos de Uso',
          support: 'Suporte',
          logout: 'Encerrar Sessão',
          lastAccess: 'Último acesso',
          termsTitle: 'Termos de Uso',
          termsUpdated: 'Última atualização',
          supportTitle: 'Central de Ajuda',
          supportDesc: 'Tire suas dúvidas e entre em contato.',
          faq: 'Perguntas Frequentes',
          helpTitle: 'Ainda precisa de ajuda?',
          helpDesc: 'Nosso time responde em até 24h.',
          cancel_sub_btn: 'Cancelar Assinatura Premium',
          cancel_modal_title: 'Tem certeza?',
          cancel_modal_desc: 'Ao cancelar, você perderá acesso imediato aos downloads rápidos e voltará a ver anúncios. Essa ação é irreversível.',
          btn_confirm_cancel: 'Sim, Cancelar Premium',
          btn_keep_premium: 'Manter Benefícios'
      },
      'en-US': {
          title: 'Settings',
          subtitle: 'Manage your account and preferences',
          accountSection: 'Your Account',
          email: 'Email',
          userId: 'User ID',
          prefSection: 'Preferences',
          push: 'Push Notifications',
          lang: 'Language',
          langSelect: 'Select Language',
          appearance: 'Appearance',
          themeName: settings.theme === 'dark' ? 'Dark Mode' : 'Light Mode',
          aboutSection: 'About App',
          version: 'Version',
          terms: 'Terms of Use',
          support: 'Support',
          logout: 'Log Out',
          lastAccess: 'Last access',
          termsTitle: 'Terms of Use',
          termsUpdated: 'Last updated',
          supportTitle: 'Help Center',
          supportDesc: 'Get help and contact us.',
          faq: 'Frequently Asked Questions',
          helpTitle: 'Still need help?',
          helpDesc: 'Our team replies within 24h.',
          cancel_sub_btn: 'Cancel Premium Subscription',
          cancel_modal_title: 'Are you sure?',
          cancel_modal_desc: 'By cancelling, you will immediately lose access to fast downloads and ads will return. This action cannot be undone.',
          btn_confirm_cancel: 'Yes, Cancel Premium',
          btn_keep_premium: 'Keep Benefits'
      }
  };

  const text = t[settings.language] || t['pt-BR']; // Fallback
  const currentLangObj = LANGUAGES.find(l => l.code === settings.language) || LANGUAGES[0];

  // --- CONTENT DATA (Simulated CMS for Terms & FAQ) ---
  
  const TERMS_CONTENT = {
      'pt-BR': [
          { title: "1. Sobre o DownloadZone", content: "O DownloadZone é uma plataforma online destinada à divulgação de links para download de jogos e aplicativos, acessível principalmente por meio de links disponibilizados em perfis de redes sociais como TikTok e Instagram.\n\nA plataforma oferece dois tipos de acesso:\n\nUsuário Free (Gratuito): acesso aos downloads por meio de links encurtados que podem conter anúncios.\n\nUsuário Premium: acesso a links diretos para download, sem redirecionamentos com anúncios, mediante pagamento." },
          { title: "2. Elegibilidade e Cadastro", content: "Para utilizar determinadas funcionalidades do site, é necessário realizar um cadastro, fornecendo informações básicas, como:\n\nE-mail válido\nCredenciais de login\n\nAo se cadastrar, o usuário declara que:\n\nPossui capacidade legal para aceitar estes Termos;\nFornece informações verdadeiras, completas e atualizadas;\nÉ responsável por manter a confidencialidade de seus dados de login.\n\nO DownloadZone não se responsabiliza por acessos indevidos decorrentes do uso inadequado das credenciais do usuário." },
          { title: "3. Conta do Usuário", content: "O usuário é o único responsável por todas as atividades realizadas em sua conta. É proibido:\n\nCompartilhar conta com terceiros;\nVender, alugar ou transferir a conta;\nUtilizar a conta para fins ilegais ou não autorizados.\n\nO DownloadZone reserva-se o direito de suspender ou encerrar contas, a qualquer momento, caso identifique violação destes Termos." },
          { title: "4. Plano Free", content: "O acesso gratuito permite:\n\nVisualização dos conteúdos disponíveis;\nDownload por meio de links encurtados com exibição de anúncios.\n\nO DownloadZone não garante disponibilidade contínua dos links gratuitos, podendo alterá-los ou removê-los sem aviso prévio." },
          { title: "5. Plano Premium", content: "O plano Premium oferece:\n\nAcesso a links diretos para download;\nExperiência sem anúncios ou redirecionamentos.\n\n5.1 Pagamento\nO pagamento é realizado por meios informados na plataforma;\nA ativação do Premium pode não ser imediata e estará sujeita ao prazo informado no momento da compra.\n\n5.2 Reembolsos\nSalvo disposição em contrário exigida por lei, não há reembolso após a ativação do plano Premium.\n\n5.3 Uso Indevido\nO uso do Premium para redistribuição de links, compartilhamento público ou revenda é estritamente proibido." },
          { title: "6. Conteúdo e Links de Terceiros", content: "O DownloadZone atua apenas como agregador/divulgador de links. Não hospedamos arquivos em nossos servidores.\n\nOs downloads são fornecidos por sites de terceiros;\nNão garantimos a disponibilidade, segurança ou funcionamento desses links;\nNão nos responsabilizamos por conteúdos externos, vírus, malwares ou danos decorrentes do uso de links de terceiros.\n\nO usuário é responsável por verificar a legalidade do download conforme as leis de seu país." },
          { title: "7. Propriedade Intelectual", content: "Todo o conteúdo do site DownloadZone, incluindo:\n\nNome, marca e identidade visual;\nLayout, textos e organização;\n\né protegido por direitos autorais e não pode ser copiado, reproduzido ou distribuído sem autorização prévia." },
          { title: "8. Condutas Proibidas", content: "É expressamente proibido:\n\nUtilizar o site para fins ilegais;\nTentar invadir, explorar ou comprometer a segurança da plataforma;\nUtilizar bots, scripts ou métodos automatizados;\nRealizar engenharia reversa ou copiar funcionalidades do site.\n\nO descumprimento poderá resultar em banimento imediato, sem aviso prévio." },
          { title: "9. Limitação de Responsabilidade", content: "O DownloadZone é fornecido \"como está\", sem garantias de qualquer tipo.\n\nNão nos responsabilizamos por:\n\nPerdas de dados;\nDanos diretos ou indiretos;\nProblemas técnicos;\nSuspensão de links de terceiros;\nUso indevido das informações disponibilizadas." },
          { title: "10. Suspensão e Encerramento", content: "O DownloadZone pode, a qualquer momento:\n\nModificar ou encerrar funcionalidades;\nSuspender ou excluir contas;\nAtualizar estes Termos.\n\nO uso contínuo da plataforma após alterações implica aceitação automática dos novos Termos." },
          { title: "11. Privacidade", content: "Os dados coletados são utilizados exclusivamente para:\n\nAutenticação de usuários;\nGerenciamento de planos;\nComunicação relacionada à plataforma.\n\nNão vendemos ou compartilhamos dados pessoais com terceiros, exceto quando exigido por lei." },
          { title: "12. Legislação Aplicável", content: "Estes Termos são regidos pelas leis da República Federativa do Brasil.\n\nQualquer controvérsia será resolvida no foro competente, conforme a legislação vigente." },
          { title: "13. Contato", content: "Para dúvidas, solicitações ou suporte, entre em contato pelos canais oficiais do DownloadZone, informados na plataforma." }
      ],
      'en-US': [
          { title: "1. Terms", content: "By accessing the GameHub app, you agree to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws." },
          { title: "2. Use License", content: "Permission is granted to temporarily download one copy of the materials (information or software) on GameHub for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title." },
          { title: "3. Disclaimer", content: "The materials on GameHub are provided on an 'as is' basis. GameHub makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights." },
          { title: "4. Limitations", content: "In no event shall GameHub or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on GameHub." },
          { title: "5. Accuracy of materials", content: "The materials appearing on GameHub could include technical, typographical, or photographic errors. GameHub does not warrant that any of the materials on its website are accurate, complete or current." },
          { title: "6. Links", content: "GameHub has not reviewed all of the sites linked to its app and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by GameHub of the site. Use of any such linked website is at the user's own risk." }
      ]
  };

  const FAQ_CONTENT = {
      'pt-BR': [
          { q: "O GameHub é gratuito?", a: "Sim! O aplicativo é gratuito para baixar e usar. Oferecemos uma assinatura Premium opcional para remover anúncios e desbloquear downloads mais rápidos." },
          { q: "Como faço para baixar os jogos?", a: "Basta navegar pela Biblioteca ou usar a Busca para encontrar um jogo. Clique no jogo desejado e depois no botão 'Instalar'. Você será redirecionado para a loja oficial ou link direto seguro." },
          { q: "Os downloads são seguros?", a: "Absolutamente. Nossa equipe verifica todos os links antes de disponibilizá-los na plataforma. Priorizamos links oficiais da Play Store, App Store ou sites oficiais dos desenvolvedores." },
          { q: "O que fazer se um link não funcionar?", a: "Se encontrar um link quebrado, por favor use a função 'Reportar' na página do jogo ou entre em contato conosco via Suporte. Corrigiremos o mais rápido possível." },
          { q: "Como posso solicitar um jogo?", a: "Na aba de Busca, você encontrará um cartão 'Pedir Jogo'. Basta clicar lá, preencher o nome do jogo e plataforma, e nossa equipe analisará seu pedido." },
          { q: "Como cancelo o Premium?", a: "Você pode cancelar sua assinatura a qualquer momento através das configurações da sua conta na loja de aplicativos (Google Play ou Apple App Store) ou entrando em contato com nosso suporte se fez via web." }
      ],
      'en-US': [
          { q: "Is GameHub free?", a: "Yes! The app is free to download and use. We offer an optional Premium subscription to remove ads and unlock faster downloads." },
          { q: "How do I download games?", a: "Simply browse the Library or use Search to find a game. Click on the game and then the 'Install' button. You will be redirected to the official store or secure direct link." },
          { q: "Are downloads safe?", a: "Absolutely. Our team verifies all links before making them available. We prioritize official links from Play Store, App Store, or developer official sites." },
          { q: "What if a link doesn't work?", a: "If you find a broken link, please use the 'Report' function on the game page or contact Support. We will fix it ASAP." },
          { q: "How can I request a game?", a: "In the Search tab, you will find a 'Request Game' card. Click there, fill in the game name and platform, and our team will review your request." },
          { q: "How to cancel Premium?", a: "You can cancel anytime via your app store account settings or by contacting support." }
      ]
  };

  // Select content based on language (defaulting to PT-BR if missing)
  const termsList = TERMS_CONTENT[settings.language as keyof typeof TERMS_CONTENT] || TERMS_CONTENT['pt-BR'];
  const faqList = FAQ_CONTENT[settings.language as keyof typeof FAQ_CONTENT] || FAQ_CONTENT['pt-BR'];

  // --- SUB-COMPONENTS RENDER ---

  const renderLanguages = () => (
      <div className="animate-fade-in">
        <div className="flex items-center gap-4 mb-6">
            <button onClick={() => setCurrentView('menu')} className="p-2 rounded-full bg-void hover:bg-black/10 dark:hover:bg-white/10 text-primary transition-colors">
                <ArrowLeft size={20} />
            </button>
            <div>
                <h1 className="text-xl font-black uppercase text-primary tracking-tight">{text.langSelect}</h1>
                <p className="text-[10px] text-secondary">{text.subtitle}</p>
            </div>
        </div>

        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
            {LANGUAGES.map((lang) => (
                <div 
                    key={lang.code}
                    className="p-4 border-b border-border last:border-0 flex items-center justify-between cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    onClick={() => {
                        onUpdateSettings({ language: lang.code as any });
                    }}
                >
                    <div className="flex items-center gap-4">
                        <span className="text-2xl">{lang.flag}</span>
                        <span className={`text-sm font-bold ${settings.language === lang.code ? 'text-primary' : 'text-secondary'}`}>
                            {lang.name}
                        </span>
                    </div>
                    {settings.language === lang.code && <Check size={18} className="text-primary" />}
                </div>
            ))}
        </div>
      </div>
  );

  const renderTerms = () => (
    <div className="animate-fade-in pb-10">
        <div className="flex items-center gap-4 mb-6 sticky top-0 bg-void/90 backdrop-blur-md z-10 py-4 -mt-4 px-2">
            <button onClick={() => setCurrentView('menu')} className="p-2 rounded-full bg-card border border-border hover:bg-black/10 dark:hover:bg-white/10 text-primary transition-colors">
                <ArrowLeft size={20} />
            </button>
            <div>
                <h1 className="text-xl font-black uppercase text-primary tracking-tight">{text.termsTitle}</h1>
                <p className="text-[10px] text-secondary">{text.termsUpdated}: 28/01/2026</p>
            </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="space-y-8">
                {termsList.map((section, idx) => (
                    <div key={idx} className="space-y-3">
                        {/* CHANGED: border-primary instead of border-scarlet */}
                        <h3 className="text-base font-black text-primary uppercase tracking-wide border-l-4 border-primary pl-3">
                            {section.title}
                        </h3>
                        <p className="text-sm text-secondary leading-7 font-medium whitespace-pre-line text-justify">
                            {section.content}
                        </p>
                    </div>
                ))}
            </div>
            
            {/* CHECKBOX ACEITE TERMOS */}
            <div className="mt-8 border-t border-border pt-6">
                <div 
                    onClick={() => {
                        if (!settings.terms_accepted) {
                            onUpdateSettings({ terms_accepted: true });
                        }
                    }}
                    className={`
                        flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer select-none
                        ${settings.terms_accepted 
                            ? 'bg-green-500/10 border-green-500/50' 
                            : 'bg-card border-border hover:border-primary'
                        }
                    `}
                >
                    <div className={`
                        w-6 h-6 rounded flex items-center justify-center border transition-all shrink-0
                        ${settings.terms_accepted 
                            ? 'bg-green-500 border-green-500 text-void' 
                            : 'bg-void border-secondary'
                        }
                    `}>
                        {settings.terms_accepted && <Check size={16} strokeWidth={3} />}
                    </div>
                    <div>
                        <p className={`text-sm font-bold ${settings.terms_accepted ? 'text-green-500' : 'text-primary'}`}>
                            {settings.terms_accepted ? 'Termos aceitos' : 'Li e concordo com os Termos de Uso'}
                        </p>
                        <p className="text-[10px] text-secondary">
                            {settings.terms_accepted 
                                ? 'Você já aceitou os termos de serviço.' 
                                : 'Ao marcar esta caixa, você aceita integralmente os termos acima.'}
                        </p>
                    </div>
                </div>
            </div>

            <div className="pt-8 border-t border-border mt-8 text-center space-y-2">
                <Shield size={32} className="mx-auto text-secondary/30 mb-2" />
                <p className="text-xs text-secondary/60 font-medium">Estes termos são efetivos a partir de Janeiro de 2026.</p>
                <p className="text-[10px] text-secondary/30">© 2026 GameHub Corp. Todos os direitos reservados.</p>
            </div>
        </div>
    </div>
  );

  const renderSupport = () => (
    <div className="animate-fade-in pb-10">
        <div className="flex items-center gap-4 mb-6 sticky top-0 bg-void/90 backdrop-blur-md z-10 py-4 -mt-4 px-2">
            <button onClick={() => setCurrentView('menu')} className="p-2 rounded-full bg-card border border-border hover:bg-black/10 dark:hover:bg-white/10 text-primary transition-colors">
                <ArrowLeft size={20} />
            </button>
            <div>
                <h1 className="text-xl font-black uppercase text-primary tracking-tight">{text.supportTitle}</h1>
                <p className="text-[10px] text-secondary">{text.supportDesc}</p>
            </div>
        </div>

        <div className="space-y-8">
            
            {/* Contact Channels */}
            <div className="grid grid-cols-2 gap-4">
                {/* CHANGED: hover:border-primary and group-hover:bg-primary */}
                <a href="mailto:suporte@gamehub.com" className="bg-card border border-border hover:border-primary p-6 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all group shadow-sm hover:shadow-lg hover:-translate-y-1">
                    <div className="w-12 h-12 bg-void rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-void transition-colors text-primary">
                         <Mail size={24} />
                    </div>
                    <span className="text-xs font-black text-primary uppercase tracking-widest">Email</span>
                </a>
                <a href="#" className="bg-[#5865F2]/5 border border-[#5865F2]/20 hover:bg-[#5865F2]/10 p-6 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all group shadow-sm hover:shadow-lg hover:-translate-y-1">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#5865F2] shadow-sm">
                         <MessageCircle size={24} />
                    </div>
                    <span className="text-xs font-black text-[#5865F2] uppercase tracking-widest">Discord</span>
                </a>
            </div>

            {/* FAQ Section */}
            <div>
                <div className="flex items-center gap-2 mb-4 px-2">
                    <div className="w-1 h-4 bg-primary rounded-full"></div>
                    <h3 className="text-sm font-black uppercase text-secondary tracking-widest">{text.faq}</h3>
                </div>
                
                <div className="space-y-2">
                    {faqList.map((item, idx) => (
                        <details key={idx} className="group bg-card border border-border rounded-xl overflow-hidden shadow-sm open:border-primary/30 transition-colors">
                            <summary className="flex items-center justify-between p-5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors list-none select-none">
                                <span className="text-sm font-bold text-primary pr-4">{item.q}</span>
                                <div className="w-6 h-6 rounded-full bg-void flex items-center justify-center transition-transform group-open:rotate-180">
                                    <ChevronDown size={14} className="text-secondary"/>
                                </div>
                            </summary>
                            <div className="px-5 pb-5 pt-0 text-sm text-secondary leading-relaxed animate-fade-in">
                                <div className="h-px w-full bg-border mb-3 opacity-50"></div>
                                {item.a}
                            </div>
                        </details>
                    ))}
                </div>
            </div>
            
            {/* Still need help */}
            <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 p-6 rounded-2xl flex items-start gap-4">
                <div className="p-3 bg-yellow-500/20 rounded-xl text-yellow-600 dark:text-yellow-400">
                    <HelpCircle size={24} />
                </div>
                <div>
                    <h4 className="text-base font-black text-primary mb-1">{text.helpTitle}</h4>
                    <p className="text-xs text-secondary leading-relaxed mb-3">{text.helpDesc}</p>
                    <button className="text-[10px] font-bold uppercase bg-card border border-border px-3 py-2 rounded-lg text-primary hover:bg-primary hover:text-void transition-colors shadow-sm">
                        Abrir Ticket
                    </button>
                </div>
            </div>
        </div>
    </div>
  );

  // --- MAIN MENU RENDER ---

  if (currentView === 'terms') return <div className="min-h-screen pt-24 pb-10 px-4 max-w-2xl mx-auto">{renderTerms()}</div>;
  if (currentView === 'support') return <div className="min-h-screen pt-24 pb-10 px-4 max-w-2xl mx-auto">{renderSupport()}</div>;
  if (currentView === 'languages') return <div className="min-h-screen pt-24 pb-10 px-4 max-w-2xl mx-auto">{renderLanguages()}</div>;

  return (
    <>
        <div className="min-h-screen pt-24 pb-10 px-4 max-w-2xl mx-auto animate-fade-in">
            
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <button onClick={onBack} className="p-2 rounded-full bg-card border border-border hover:bg-black/5 dark:hover:bg-white/5 text-primary transition-colors">
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-2xl font-black uppercase text-primary tracking-tight flex items-center gap-2">
                        {text.title}
                    </h1>
                    <p className="text-xs text-secondary">{text.subtitle}</p>
                </div>
            </div>

            <div className="space-y-6">

                {/* Section: Conta */}
                <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase text-secondary tracking-widest ml-1">{text.accountSection}</h3>
                    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                        <div className="p-4 border-b border-border flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-void flex items-center justify-center">
                                    <User size={18} className="text-primary"/>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-secondary uppercase font-bold">{text.email}</span>
                                    <span className="text-sm text-primary font-medium">{userEmail}</span>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-void flex items-center justify-center">
                                    <Shield size={18} className="text-primary"/>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-secondary uppercase font-bold">{text.userId}</span>
                                    <span className="text-[10px] text-primary/50 font-mono font-medium truncate max-w-[150px]">{userId}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section: Preferências */}
                <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase text-secondary tracking-widest ml-1">{text.prefSection}</h3>
                    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                        
                        <div className="p-4 border-b border-border flex items-center justify-between cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors" onClick={togglePush}>
                            <div className="flex items-center gap-3">
                                <Bell size={18} className="text-secondary"/>
                                <span className="text-sm text-primary font-bold">{text.push}</span>
                            </div>
                            <div className={`w-10 h-5 rounded-full relative transition-colors ${settings.push_enabled ? 'bg-green-500' : 'bg-black/10 dark:bg-white/10'}`}>
                                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all shadow-sm ${settings.push_enabled ? 'left-6' : 'left-1'}`}></div>
                            </div>
                        </div>

                        <div className="p-4 border-b border-border flex items-center justify-between cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors" onClick={() => setCurrentView('languages')}>
                            <div className="flex items-center gap-3">
                                <Globe size={18} className="text-secondary"/>
                                <span className="text-sm text-primary font-bold">{text.lang}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-lg">{currentLangObj.flag}</span>
                                <span className="text-xs text-secondary">{currentLangObj.name}</span>
                                <ChevronRight size={14} className="text-secondary/50"/>
                            </div>
                        </div>

                        <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors" onClick={toggleTheme}>
                            <div className="flex items-center gap-3">
                                {settings.theme === 'dark' ? <Moon size={18} className="text-secondary"/> : <Sun size={18} className="text-yellow-500"/>}
                                <span className="text-sm text-primary font-bold">{text.appearance}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-secondary">{text.themeName}</span>
                                <div className={`w-10 h-5 rounded-full relative transition-colors bg-black/10 dark:bg-white/10`}>
                                    <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all shadow-sm ${settings.theme === 'dark' ? 'left-6 bg-slate-400' : 'left-1 bg-yellow-400'}`}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section: Sobre */}
                <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase text-secondary tracking-widest ml-1">{text.aboutSection}</h3>
                    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                        <div className="p-4 border-b border-border flex items-center justify-between cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                            <div className="flex items-center gap-3">
                                <Smartphone size={18} className="text-secondary"/>
                                <span className="text-sm text-primary font-bold">{text.version}</span>
                            </div>
                            <span className="text-xs text-secondary">v1.2.0 (Beta)</span>
                        </div>
                        <div 
                            className="p-4 border-b border-border flex items-center justify-between cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                            onClick={() => setCurrentView('terms')}
                        >
                            <div className="flex items-center gap-3">
                                <FileText size={18} className="text-secondary"/>
                                <span className="text-sm text-primary font-bold">{text.terms}</span>
                            </div>
                            <ChevronRight size={14} className="text-secondary/50"/>
                        </div>
                        <div 
                            className="p-4 flex items-center justify-between cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                            onClick={() => setCurrentView('support')}
                        >
                            <div className="flex items-center gap-3">
                                <HelpCircle size={18} className="text-secondary"/>
                                <span className="text-sm text-primary font-bold">{text.support}</span>
                            </div>
                            <ChevronRight size={14} className="text-secondary/50"/>
                        </div>
                    </div>
                </div>

                {/* Cancel Premium Option - Only visible if approved */}
                {premiumStatus === 'approved' && onCancelPremium && (
                    <div className="pt-2 pb-2">
                        <button 
                            onClick={() => setIsCancelModalOpen(true)}
                            className="w-full bg-transparent border border-secondary/30 text-secondary hover:text-primary hover:border-primary py-4 rounded-xl font-bold uppercase text-xs tracking-widest flex items-center justify-center gap-2 transition-all"
                        >
                            {text.cancel_sub_btn}
                        </button>
                    </div>
                )}

                {/* Section: Danger Zone */}
                <div className="pt-2">
                    <button 
                        onClick={onLogout}
                        className="w-full bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-500 py-4 rounded-xl font-bold uppercase text-xs tracking-widest flex items-center justify-center gap-2 transition-all"
                    >
                        <LogOut size={16} /> {text.logout}
                    </button>
                    <div className="mt-4 text-center">
                        <p className="text-[10px] text-secondary/30 uppercase tracking-widest">GameHub ID: {userId.slice(0, 8)}...</p>
                        <p className="text-[10px] text-secondary/30">{text.lastAccess}: {lastSignIn}</p>
                    </div>
                </div>

            </div>
        </div>

        {/* --- CONFIRMATION MODAL FOR CANCEL PREMIUM --- */}
        {isCancelModalOpen && (
             <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
                 <div className="absolute inset-0 bg-red-950/80 backdrop-blur-sm" onClick={() => setIsCancelModalOpen(false)} />
                 
                 <div className="relative w-full max-w-sm bg-black border-2 border-red-600 rounded-3xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.3)] animate-fade-in overflow-hidden">
                    
                     {/* Close Button */}
                     <button 
                        onClick={() => setIsCancelModalOpen(false)}
                        className="absolute top-4 right-4 p-2 bg-red-500/20 rounded-full text-red-500 hover:bg-red-500 hover:text-white transition-colors z-20"
                     >
                        <X size={20} />
                     </button>

                     <div className="flex flex-col items-center text-center mt-4">
                         <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(220,38,38,0.5)] animate-pulse-slow">
                             <AlertTriangle size={32} className="text-white" />
                         </div>
                         
                         <h2 className="text-2xl font-black text-red-500 uppercase tracking-widest mb-2 leading-none">
                             {text.cancel_modal_title}
                         </h2>
                         
                         <p className="text-sm text-gray-300 mb-8 leading-relaxed px-2 font-medium">
                             {text.cancel_modal_desc}
                         </p>

                         <div className="w-full space-y-3">
                             <button
                                 onClick={() => {
                                     if(onCancelPremium) onCancelPremium();
                                     setIsCancelModalOpen(false);
                                 }}
                                 className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-lg active:scale-95 text-xs"
                             >
                                 {text.btn_confirm_cancel}
                             </button>
                             
                             <button
                                 onClick={() => setIsCancelModalOpen(false)}
                                 className="w-full py-4 bg-white/10 hover:bg-white/20 text-white font-bold uppercase tracking-widest rounded-xl transition-all text-xs"
                             >
                                 {text.btn_keep_premium}
                             </button>
                         </div>
                     </div>
                 </div>
             </div>
        )}
    </>
  );
};