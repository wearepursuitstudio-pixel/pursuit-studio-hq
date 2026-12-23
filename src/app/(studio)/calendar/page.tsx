import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CalendarView } from "@/components/calendar-view";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;

  const events = await prisma.calendarEvent.findMany({
    where: { studioId },
    orderBy: [{ dayIndex: "asc" }, { startHour: "asc" }],
  });

  return (
    <CalendarView
      events={events.map((e) => ({
        id: e.id,
        dayIndex: e.dayIndex,
        startHour: e.startHour,
        duration: e.duration,
        title: e.title,
        timeText: e.timeText,
        theme: e.theme,
        hidden: e.hidden,
      }))}
    />
  );
}
