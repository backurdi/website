import { projects } from './projects';

/** The longer stories about a job, by their titles in `projects`. */
const storiesOf = (...titles: string[]) =>
  projects.filter(({ title }) => titles.includes(title));

export const jobs = [
  {
    name: 'JP/Politikens Hus',
    logo: '/images/jobs/jpph.png',
    years: 'Now',
    description:
      'First developer on a self-service platform for the group’s brands.',
    stories: storiesOf('JP/Politikens Hus'),
  },
  {
    name: 'Capio & Suplient',
    logo: '/images/jobs/capio.png',
    years: '2023 to 2024',
    description:
      'Co-founder and CTO. Sales tools for regulated companies.',
    stories: storiesOf('Capio.pro', 'Suplient'),
  },
  {
    name: 'Maersk',
    logo: '/images/jobs/maersk.png',
    years: '2021 to 2023',
    description:
      'In the new team behind the container booking flow.',
    stories: storiesOf('Maersk'),
  },
  {
    name: 'Consensus',
    logo: '/images/jobs/consensus.png',
    years: '2021',
    description:
      'Interactive systems for conferences and events.',
    stories: storiesOf('Consensus'),
  },
  {
    name: 'Cobiro',
    logo: '/images/jobs/cobiro.png',
    years: '2019 to 2021',
    description: 'Built the payment flow.',
    stories: storiesOf('Cobiro'),
  },
  {
    name: 'Valuer',
    logo: '/images/jobs/valuer.png',
    years: '',
    description: 'The onboarding app.',
    stories: storiesOf('Valuer'),
  },
];
export type Job = (typeof jobs)[number];
