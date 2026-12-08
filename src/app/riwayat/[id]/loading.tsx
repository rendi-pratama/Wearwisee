import { GridSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="container-page py-8">
      <GridSkeleton cards={3} />
    </div>
  );
}
