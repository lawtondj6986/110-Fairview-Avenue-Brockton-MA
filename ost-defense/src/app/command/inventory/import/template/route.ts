import { IMPORT_TEMPLATE } from "@/lib/csv";
import { getCurrentUser, isStaff } from "@/lib/session";

export async function GET() {
  if (!isStaff(await getCurrentUser())) return new Response("Not found", { status: 404 });
  return new Response(IMPORT_TEMPLATE, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="ost-inventory-template.csv"', "Cache-Control": "no-store" },
  });
}
