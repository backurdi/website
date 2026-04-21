import { type FC } from 'react';

interface Stats {
  metric: string;
  value: string;
  chart: number[];
}

interface ProjectCardProps {
  title: string;
  description: string;
  stats: Stats;
}

export const ProjectCard: FC<ProjectCardProps> = ({
  title,
  description,
  stats,
}) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">{title}</h3>
          <div className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
            {stats.value}
          </div>
        </div>

        <p className="text-gray-600 dark:text-gray-400">
          {description}
        </p>

        <div className="mt-2">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {stats.metric}
          </div>
          <div className="h-12 w-full">
            {/* Add chart visualization here if needed */}
          </div>
        </div>
      </div>
    </div>
  );
};
