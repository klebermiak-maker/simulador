import React from 'react';
import { Bird, Bot, Cat, FlaskConical, Rocket, Turtle } from 'lucide-react';

export type AvatarId = 'astronauta' | 'coruja' | 'robo' | 'gato' | 'cientista' | 'tartaruga';

export interface StudentAvatar {
  id: AvatarId;
  name: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

export const STUDENT_AVATARS: StudentAvatar[] = [
  {
    id: 'astronauta',
    name: 'Astronauta',
    bgClass: 'bg-blue-100',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-300',
  },
  {
    id: 'coruja',
    name: 'Coruja',
    bgClass: 'bg-amber-100',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-300',
  },
  {
    id: 'robo',
    name: 'Robô',
    bgClass: 'bg-indigo-100',
    textClass: 'text-indigo-700',
    borderClass: 'border-indigo-300',
  },
  {
    id: 'gato',
    name: 'Gato',
    bgClass: 'bg-emerald-100',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-300',
  },
  {
    id: 'cientista',
    name: 'Cientista',
    bgClass: 'bg-teal-100',
    textClass: 'text-teal-700',
    borderClass: 'border-teal-300',
  },
  {
    id: 'tartaruga',
    name: 'Tartaruga',
    bgClass: 'bg-sky-100',
    textClass: 'text-sky-700',
    borderClass: 'border-sky-300',
  },
];

export function getStudentAvatar(id: AvatarId): StudentAvatar {
  return STUDENT_AVATARS.find((a) => a.id === id) || STUDENT_AVATARS[0];
}

export function renderAvatarIcon(id: AvatarId, className = 'w-5 h-5'): React.ReactNode {
  switch (id) {
    case 'astronauta':
      return <Rocket className={className} />;
    case 'coruja':
      return <Bird className={className} />;
    case 'robo':
      return <Bot className={className} />;
    case 'gato':
      return <Cat className={className} />;
    case 'cientista':
      return <FlaskConical className={className} />;
    case 'tartaruga':
      return <Turtle className={className} />;
  }
}
