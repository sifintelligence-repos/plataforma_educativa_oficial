import { createFileRoute } from "@tanstack/react-router";
import { CourseBoard } from "@/components/course-board";

export const Route = createFileRoute("/_app/cursos/")({ component: CourseBoard });
