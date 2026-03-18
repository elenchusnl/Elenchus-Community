
import { Post, Audiobook, Event, User, LivestreamRecording } from './types';

export const CURRENT_USER: User = {
  id: 'u1',
  name: 'Alex van den Berg',
  avatar: 'https://picsum.photos/100/100',
  role: 'admin',
  membershipLevel: 'diamond'
};

export const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    authorId: 'a1',
    authorName: 'Elenchus Team',
    authorAvatar: 'https://picsum.photos/101/101',
    title: 'Welkom bij de Elenchus Community',
    content: 'We zijn blij dat je er bent. Dit is een ruimte voor minimalistisch denken, groei en verbinding. Lees alsjeblieft de richtlijnen voordat je iets plaatst.',
    category: 'Aankondigingen',
    likes: 124,
    likedBy: [],
    comments: 42,
    timestamp: '2 uur geleden',
    pinned: true,
    attachment: {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1000'
    }
  },
  {
    id: 'p2',
    authorId: 'a2',
    authorName: 'Sarah Miller',
    authorAvatar: 'https://picsum.photos/102/102',
    title: 'Gedachten over Hoofdstuk 3 van "Rustige Geest"',
    content: 'Het gedeelte over het filteren van ruis resoneerde echt met mij. Ik heb meestal moeite met luisterboeken, maar de verteller hiervan is fantastisch.',
    category: 'Filosofie',
    likes: 15,
    likedBy: [],
    comments: 6,
    timestamp: '4 uur geleden'
  },
  {
    id: 'p3',
    authorId: 'a3',
    authorName: 'David Chen',
    authorAvatar: 'https://picsum.photos/103/103',
    title: 'Meetup in Rotterdam volgende maand?',
    content: 'Heeft er iemand interesse in een fysieke bijeenkomst in Rotterdam volgende maand? Ik kan een locatie regelen als er genoeg animo is.',
    category: 'Algemeen',
    likes: 8,
    likedBy: [],
    comments: 12,
    timestamp: '1 dag geleden'
  },
  {
    id: 'p4',
    authorId: CURRENT_USER.id,
    authorName: CURRENT_USER.name,
    authorAvatar: CURRENT_USER.avatar,
    title: 'Mijn voortgang met Deep Focus tot nu toe',
    content: 'Ik worstelde met de 90-minuten regel, maar vandaag is het me eindelijk gelukt om een volledige sessie te doen zonder op mijn telefoon te kijken. Het verschil in output is bizar.',
    category: 'Productiviteit',
    likes: 24,
    likedBy: [],
    comments: 5,
    timestamp: '2 dagen geleden'
  }
];

export const MOCK_AUDIOBOOKS: Audiobook[] = [
  {
    id: 'ab1',
    title: 'De Elenchus Methode',
    author: 'Marcus Greene',
    description: 'De kernprincipes van onze filosofie. Leer hoe je dialectiek en kritisch denken toepast in je dagelijkse moderne leven.',
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800',
    progress: 75,
    totalDuration: '4u 15m',
    listeners: 843,
    chapters: [
      {
        id: 'c1',
        title: 'Deel I: Het Fundament',
        tracks: [
          { id: 't1', title: 'Introductie', duration: '5:20', isCompleted: true, isLocked: false },
          { id: 't2', title: 'De Socratische Methode', duration: '12:45', isCompleted: true, isLocked: false },
          { id: 't3', title: 'Je Termen Definiëren', duration: '8:30', isCompleted: true, isLocked: false },
        ]
      },
      {
        id: 'c2',
        title: 'Deel II: Kritische Gewoontes',
        tracks: [
          { id: 't4', title: 'Drogredenen Herkennen', duration: '15:10', isCompleted: true, isLocked: false },
          { id: 't5', title: 'Argumenten Versterken', duration: '10:00', isCompleted: false, isLocked: false },
        ]
      }
    ]
  },
  {
    id: 'ab2',
    title: 'Meesterschap in Focus',
    author: 'Dr. Elena Svarov',
    description: 'Technieken om aandacht terug te winnen in een afgeleide wereld. Een praktische gids voor diep werk.',
    coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=800',
    progress: 30,
    totalDuration: '6u 45m',
    listeners: 520,
    chapters: [
        {
          id: 'c1',
          title: 'De Aandachtseconomie',
          tracks: [
            { id: 't1', title: 'Waarom je niet kunt focussen', duration: '8:20', isCompleted: true, isLocked: false },
            { id: 't2', title: 'Dopamine Detox 101', duration: '14:15', isCompleted: false, isLocked: false },
          ]
        },
        {
          id: 'c2',
          title: 'Deep Work Praktijken',
          tracks: [
            { id: 't3', title: 'De Omgeving Inrichten', duration: '6:45', isCompleted: false, isLocked: false },
            { id: 't4', title: 'De 90-Minuten Regel', duration: '11:00', isCompleted: false, isLocked: true },
          ]
        }
    ]
  },
  {
    id: 'ab3',
    title: 'Minimalistisch Leven',
    author: 'Joshua Fields',
    description: 'Ontrommel je fysieke en mentale ruimte om plaats te maken voor wat echt belangrijk is.',
    coverImage: 'https://images.unsplash.com/photo-1491975474562-1f4e30bc9468?auto=format&fit=crop&q=80&w=800',
    progress: 0,
    totalDuration: '3u 20m',
    listeners: 1102,
    chapters: [
        {
            id: 'c1',
            title: 'Fysieke Rommel',
            tracks: [
                { id: 't1', title: 'De Kledingkast', duration: '20:00', isCompleted: false, isLocked: false },
            ]
        }
    ]
  }
];

export const MOCK_EVENTS: Event[] = [
  {
    id: 'e1',
    title: 'Wekelijkse Community Q&A',
    description: 'Doe mee met onze wekelijkse sessie waarin we het cursusmateriaal bespreken en jouw brandende vragen beantwoorden.',
    date: '24 okt',
    time: '19:00 CET',
    type: 'Zoom',
    attendees: 45,
    isRegistered: true
  },
  {
    id: 'e2',
    title: 'Gastspreker: J. Doe',
    description: 'Een speciale verdieping in het moderne stoïcisme met bestsellerauteur J. Doe.',
    date: '28 okt',
    time: '20:00 CET',
    type: 'Zoom',
    attendees: 120,
    isRegistered: false
  },
  {
    id: 'e3',
    title: 'Koffie Meetup Amsterdam',
    description: 'Informele bijeenkomst voor leden in de regio Amsterdam. Locatie nader te bepalen.',
    date: '02 nov',
    time: '14:00 CET',
    type: 'Meetup',
    attendees: 12,
    isRegistered: false
  },
  {
    id: 'e4',
    title: 'Deep Work Workshop',
    description: 'Een intensieve workshop van 3 uur om je te helpen je digitale omgeving in te richten.',
    date: '05 nov',
    time: '10:00 CET',
    type: 'Live',
    attendees: 30,
    isRegistered: false
  }
];

export const MOCK_RECORDINGS: LivestreamRecording[] = [
    {
        id: 'r1',
        title: 'Deep Work Workshop Q&A',
        date: '22 okt 2023',
        duration: '45:20',
        thumbnail: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800',
        views: 120
    },
    {
        id: 'r2',
        title: 'Stoïcijns Ochtendritueel',
        date: '15 okt 2023',
        duration: '28:15',
        thumbnail: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=800',
        views: 342
    },
    {
        id: 'r3',
        title: 'Community Town Hall - September',
        date: '01 sep 2023',
        duration: '1:02:30',
        thumbnail: 'https://images.unsplash.com/photo-1515168816969-950c6f5d3414?auto=format&fit=crop&q=80&w=800',
        views: 89
    },
    {
        id: 'r4',
        title: 'Gastles: Digitale Minimalisme',
        date: '20 aug 2023',
        duration: '55:00',
        thumbnail: 'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&q=80&w=800',
        views: 215
    }
];
