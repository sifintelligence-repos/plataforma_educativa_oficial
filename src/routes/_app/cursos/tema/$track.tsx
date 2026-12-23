import { createFileRoute, Link } from "@tanstack/react-router";
import { CourseBoard, TRACKS, type TrackId } from "@/components/course-board";

export const Route = createFileRoute("/_app/cursos/tema/$track")({ component: TrackPage });

function TrackPage() {
  const { track } = Route.useParams();
  const known = TRACKS.find((item) => item.id === track && item.id !== "all");
  if (!known) {
    return (
      <div>
        <p className="text-sm text-[#9b9ca6]">Esa página no existe.</p>
        <Link to="/cursos" className="mt-4 inline-block text-sm text-white underline-offset-4 hover:underline">All</Link>
      </div>
    );
  }
  return <CourseBoard track={known.id as TrackId} />;
}
