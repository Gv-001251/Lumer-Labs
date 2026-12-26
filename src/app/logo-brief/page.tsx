import type { Metadata } from 'next';
import { LogoBriefClient } from '@/components/LogoBriefClient';

export const maxDuration = 60;

export const metadata: Metadata = {
  title: 'Logo Design Brief Questionnaire | Lumer Labs',
  description: 'Fill out our comprehensive logo questionnaire to help us capture your brand strategy, personality, and design preferences.',
};

export default function LogoBriefPage() {
  return <LogoBriefClient />;
}
