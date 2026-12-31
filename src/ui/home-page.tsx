import Image from 'next/image';
import { useState } from 'react';
import {
  FiArrowUp,
  FiArrowUpRight,
  FiChevronRight,
  FiDownload,
  FiMail,
} from 'react-icons/fi';

import { apps } from '@/data/apps';
import { type Job, jobs } from '@/data/jobs';

import { JobStory } from './job-story';
import { ProfileBanner } from './profile-banner';

const column = 'mx-auto w-full max-w-[640px] px-1 sm:px-4';

const button =
  'flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#5a4c4c] px-3.5 text-[15px] font-semibold text-rose-100 transition-colors hover:bg-[#6d5c5c]';

const Journey = () => {
  const [job, setJob] = useState<Job>();

  return (
    <section id="work" className={column}>
      <h2 className="px-4 text-xl">My journey</h2>
      <ul id="jobs" className="mt-3 px-1 sm:px-0">
        {jobs.map((item) => (
          <li key={item.name}>
            <button
              onClick={() => setJob(item)}
              className="group flex w-full gap-3.5 rounded-xl px-3 py-3 text-left transition-colors hover:bg-white/5 active:bg-white/10 sm:px-4"
            >
              <Image
                src={item.logo}
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 flex-none rounded-[10px]"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-lg font-semibold leading-snug">
                    {item.name}
                  </span>
                  <span className="flex flex-none items-center gap-1 font-mono text-xs text-stone-400">
                    {item.years}
                    <FiChevronRight
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </span>
                <span className="block text-[15.5px] leading-normal text-yellow-50/75">
                  {item.description}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <JobStory job={job} onClose={() => setJob(undefined)} />
    </section>
  );
};

/** Beside the planet on a computer, above it on a phone. src/planet/scroll.ts reads where everything is. */
export const HomePage = () => (
  <main id="page">
    <div className={column}>
      <ProfileBanner short />
      <div id="gap" />
    </div>

    <Journey />

    <section id="side">
      <div id="names">
        <h2 className="text-xl">My own projects</h2>
        <p className="text-[15px] text-stone-400">
          <span className="tall-only">Tap one to visit it.</span>
          <span className="beside-only">
            Pick one to visit it, or spin the planet and land.
          </span>
        </p>
        <ul>
          {apps.map(({ name, url, icon }) => (
            <li key={name}>
              <a
                href={url}
                target="_blank"
                rel="noopener"
                className="group flex w-fit items-center gap-3.5 rounded-xl"
              >
                <Image
                  src={icon}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized={icon.endsWith('.svg')}
                />
                <span>{name}</span>
                <FiArrowUpRight className="flex-none text-rose-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </li>
          ))}
        </ul>
        <Contact className="beside-only mt-10" />
      </div>
    </section>

    <section id="end">
      <h2 className="text-2xl font-semibold">
        Where they all live
      </h2>
      <p className="mt-1 text-[15px] text-stone-400">
        Drag to spin it. Tap an island to land.
      </p>
      <div id="arrival" />
      <Contact className="justify-center" />
    </section>
  </main>
);

const Contact = ({ className }: { className: string }) => (
  <div className={`${className} flex gap-3`}>
    <a href="mailto:bachir.kurdi@gmail.com" className={button}>
      <FiMail size={16} />
      Contact me
    </a>
    <a href="/cv.pdf" download className={button}>
      <FiDownload size={16} />
      Download CV
    </a>
    <button
      type="button"
      aria-label="Back to the top"
      className={button}
      onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <FiArrowUp size={18} />
    </button>
  </div>
);
