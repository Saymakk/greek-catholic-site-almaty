import { requireStaff } from "@/lib/admin";
import { getLang } from "@/lib/i18n-server";
import { getCalendarSidebarImages } from "@/lib/data";
import { CalendarSidebarImagesEditor } from "../calendar/CalendarSidebarImagesEditor";

export default async function AdminCalendarImagesPage() {
  await requireStaff();
  const lang = await getLang();
  const sidebarImages = await getCalendarSidebarImages();

  return <CalendarSidebarImagesEditor lang={lang} initial={sidebarImages} />;
}
