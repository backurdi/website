// import timeline from '@/data/timeline';

export const MyTimeline = () => {
  return (
    <section className="mt-10">
      <p className="text-xl font-semibold">My timeline</p>

      <div className="mt-10">
        <ul className="flex flex-col space-y-4">
          {/* {timeline.map((item: (typeof timeline)[0]) =>
            item.size === 'main' ? (
              <MainTimelineCard key={item.title} {...item} />
            ) : (
              <MinimizedTimelineCard
                key={item.title}
                {...item}
              />
            )
          )} */}
        </ul>
      </div>
    </section>
  );
};
