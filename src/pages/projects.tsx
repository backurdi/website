import { type ReactElement } from 'react';
import { Layout } from '@/components/layout';
import { ProjectCard } from '@/components/project-card';

const Projects = () => {
  return (
    <div className="flex w-full flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold">My Projects</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Here are some of the projects I&apos;ve built and
          launched
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Add your project cards here */}
        <ProjectCard
          title="Project 1"
          description="Description of project 1"
          stats={{
            metric: 'Revenue',
            value: '$1.2k/mo',
            chart: [],
          }}
        />
        <ProjectCard
          title="Project 2"
          description="Description of project 2"
          stats={{
            metric: 'Users',
            value: '2.5k',
            chart: [],
          }}
        />
      </div>
    </div>
  );
};

Projects.getLayout = function (page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export default Projects;
