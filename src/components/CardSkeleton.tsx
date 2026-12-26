/**
 * Stand-in cards for the shop grid.
 *
 * The grid is client-rendered (it reads the category from the URL), so until
 * the JavaScript arrives there is nothing to show. A bare "Loading…" line left
 * the page looking empty and then jumped when the real cards appeared; these
 * hold the same shape, so the page fills in rather than lurching.
 */
export default function CardSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-4 gap-x-7 gap-y-12 max-[1040px]:grid-cols-3 max-[760px]:grid-cols-2 max-[620px]:gap-x-4 max-[620px]:gap-y-8"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col">
          <div className="stage relative block overflow-hidden">
            <span className="zc-skel" />
          </div>
          <div className="flex flex-1 flex-col pt-5">
            <span className="zc-skel-bar mb-3 h-[9px] w-1/3" />
            <span className="zc-skel-bar h-[15px] w-5/6" />
            <span className="zc-skel-bar mt-3 h-[13px] w-1/4" />
            <div className="mt-auto pt-5">
              <span className="zc-skel-bar h-[42px] w-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
