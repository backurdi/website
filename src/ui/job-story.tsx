import { Dialog } from '@headlessui/react';
import clsx from 'clsx';
import { IoClose } from 'react-icons/io5';

import type { Job } from '@/data/jobs';

/** The longer story about a job, on top of the page. */
export const JobStory = ({
  job,
  onClose,
}: {
  job: Job | undefined;
  onClose: () => void;
}) => (
  <Dialog
    open={!!job}
    onClose={onClose}
    className="relative z-50"
  >
    <div
      className="bg-stone-950/70 fixed inset-0"
      aria-hidden="true"
    />
    <div className="fixed inset-0 flex items-end justify-center sm:items-center sm:p-6">
      <Dialog.Panel className="relative flex max-h-[86%] w-full max-w-[640px] flex-col overflow-hidden rounded-t-2xl bg-stone-800 text-yellow-50/90 sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 py-4 pl-5 pr-3">
          <div>
            <Dialog.Title className="text-xl font-bold">
              {job?.name}
            </Dialog.Title>
            <p className="font-mono text-xs text-stone-400">
              {job?.years}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-11 w-11 flex-none place-items-center rounded-lg transition-colors hover:bg-white/10"
          >
            <IoClose size={22} />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-5">
          {job?.stories.map((story, i) => (
            <section
              key={story.title}
              className={clsx(
                i && 'mt-8 border-t border-white/10 pt-6'
              )}
            >
              {job.stories.length > 1 && (
                <h3 className="mb-3 text-lg font-bold">
                  {story.title}
                </h3>
              )}
              <div
                className="[&_h2]:text-lg"
                dangerouslySetInnerHTML={{
                  __html: story.descriptionLong,
                }}
              />
              <ul className="flex flex-wrap gap-2">
                {story.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md border border-stone-600 px-2 py-1 font-mono text-xs font-semibold"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Dialog.Panel>
    </div>
  </Dialog>
);
