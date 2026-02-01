import { Game } from './types';

export const USER_PROFILE = {
  name: "GamerPro Bio",
  handle: "@gamerpro_oficial",
  bio: "Curadoria dos melhores jogos mobile. Tutoriais, dicas e links diretos para download. 🎮🔥",
  avatar: "https://picsum.photos/seed/avatar1/200/200",
  followers: "125K",
  links: [
    { label: "YouTube", url: "#", icon: "youtube" },
    { label: "Twitch", url: "#", icon: "twitch" },
    { label: "Discord", url: "#", icon: "discord" }
  ]
};

export const GAMES: Game[] = [
  {
    id: '1',
    title: 'Neon Cyber Racing',
    subtitle: 'Corra pelo futuro',
    category: 'Corrida',
    rating: 4.8,
    reviews: '12K',
    description: 'Experimente a adrenalina de corridas futuristas em alta velocidade. Personalize seu veículo com luzes neon e domine as pistas de Cyber City. Gráficos ultra-realistas e jogabilidade intensa esperam por você.',
    iconUrl: 'https://picsum.photos/seed/icon1/150/150',
    bannerUrl: 'https://picsum.photos/seed/banner1/600/400',
    screenshots: [
      'https://picsum.photos/seed/screen1a/300/600',
      'https://picsum.photos/seed/screen1b/300/600',
      'https://picsum.photos/seed/screen1c/300/600'
    ],
    downloadUrl: '#',
    size: '1.2 GB',
    ageRating: '12+',
    developer: 'Future Games Studio',
    isFeatured: true
  },
  {
    id: '2',
    title: 'Dragon Quest Tactics',
    subtitle: 'RPG de Estratégia',
    category: 'RPG',
    rating: 4.6,
    reviews: '8.5K',
    description: 'Comande monstros clássicos em batalhas táticas por turnos. Colecione, treine e evolua sua equipe para derrotar os lordes das trevas. Uma aventura épica no universo de Dragon Quest.',
    iconUrl: 'https://picsum.photos/seed/icon2/150/150',
    bannerUrl: 'https://picsum.photos/seed/banner2/600/400',
    screenshots: [
      'https://picsum.photos/seed/screen2a/300/600',
      'https://picsum.photos/seed/screen2b/300/600'
    ],
    downloadUrl: '#',
    size: '800 MB',
    ageRating: '10+',
    developer: 'Square Enix',
    isFeatured: true
  },
  {
    id: '3',
    title: 'Space Survivor',
    subtitle: 'Sobreviva no espaço',
    category: 'Ação',
    rating: 4.5,
    reviews: '5K',
    description: 'Você é o último sobrevivente de uma estação espacial. Use seus recursos com sabedoria, construa defesas e lute contra alienígenas hostis neste thriller de ficção científica.',
    iconUrl: 'https://picsum.photos/seed/icon3/150/150',
    bannerUrl: 'https://picsum.photos/seed/banner3/600/400',
    screenshots: [
      'https://picsum.photos/seed/screen3a/300/600',
      'https://picsum.photos/seed/screen3b/300/600'
    ],
    downloadUrl: '#',
    size: '2.1 GB',
    ageRating: '16+',
    developer: 'Galactic Soft',
    isFeatured: false
  },
  {
    id: '4',
    title: 'Pixel Farm Valley',
    subtitle: 'Relaxe e cultive',
    category: 'Simulação',
    rating: 4.9,
    reviews: '25K',
    description: 'Fuja da cidade grande e construa a fazenda dos seus sonhos. Plante colheitas, crie animais e faça amizade com os moradores da vila neste relaxante simulador pixel art.',
    iconUrl: 'https://picsum.photos/seed/icon4/150/150',
    bannerUrl: 'https://picsum.photos/seed/banner4/600/400',
    screenshots: [
      'https://picsum.photos/seed/screen4a/300/600',
      'https://picsum.photos/seed/screen4b/300/600'
    ],
    downloadUrl: '#',
    size: '150 MB',
    ageRating: 'Livre',
    developer: 'Indie Pixel',
    isFeatured: false
  },
  {
    id: '5',
    title: 'Shadow Ninja Legends',
    subtitle: 'Ação furtiva',
    category: 'Ação',
    rating: 4.7,
    reviews: '18K',
    description: 'Torne-se um mestre das sombras. Use táticas furtivas, shurikens e katanas para eliminar inimigos sem ser detectado. Níveis desafiadores e chefes épicos.',
    iconUrl: 'https://picsum.photos/seed/icon5/150/150',
    bannerUrl: 'https://picsum.photos/seed/banner5/600/400',
    screenshots: [
      'https://picsum.photos/seed/screen5a/300/600',
      'https://picsum.photos/seed/screen5b/300/600'
    ],
    downloadUrl: '#',
    size: '950 MB',
    ageRating: '14+',
    developer: 'Ninja Corp',
    isFeatured: true
  }
];