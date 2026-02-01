
import React from 'react';
import { Youtube, Twitch, Disc, Instagram, Link as LinkIcon, MessageCircle, ShoppingBag, Globe } from 'lucide-react';
import { Link } from '../types';

interface QuickLinksProps {
  links: Link[];
  isPremium?: boolean;
}

export const QuickLinks: React.FC<QuickLinksProps> = ({ links, isPremium }) => {
  const getIcon = (iconName: string) => {
    const icon = iconName.toLowerCase();
    if (icon.includes('youtube')) return <Youtube size={20} />;
    if (icon.includes('twitch')) return <Twitch size={20} />;
    if (icon.includes('discord')) return <Disc size={20} />;
    if (icon.includes('instagram')) return <Instagram size={20} />;
    if (icon.includes('whatsapp') || icon.includes('zap')) return <MessageCircle size={20} />;
    if (icon.includes('loja') || icon.includes('store') || icon.includes('shop')) return <ShoppingBag size={20} />;
    return <LinkIcon size={20} />;
  };

  const getAccentColor = (iconName: string) => {
    const icon = iconName.toLowerCase();
    if (icon.includes('youtube')) return 'group-hover:text-[#FF0000]';
    if (icon.includes('twitch')) return 'group-hover:text-[#9146FF]';
    if (icon.includes('discord')) return 'group-hover:text-[#5865F2]';
    if (icon.includes('instagram')) return 'group-hover:text-[#E4405F]';
    if (icon.includes('whatsapp')) return 'group-hover:text-[#25D366]';
    return 'group-hover:text-primary';
  };

  return (
    <div className="px-6 mb-8 overflow-x-auto no-scrollbar">
      <div className="flex gap-4 min-w-max pb-2">
        {links.map((link, idx) => (
          <a
            key={idx}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`
              group flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-card border border-border transition-all duration-300 active:scale-95 shadow-sm hover:shadow-md hover:border-primary/20
              ${isPremium ? 'hover:shadow-[0_0_15px_rgba(255,255,255,0.05)]' : ''}
            `}
          >
            <div className={`text-secondary transition-colors duration-300 ${getAccentColor(link.icon)}`}>
              {getIcon(link.icon)}
            </div>
            <span className="text-xs font-black uppercase tracking-[0.15em] text-primary whitespace-nowrap">
              {link.label}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};
