import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { FinanceView } from "@/components/finance-view";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;

  const [invoices, clients, studio] = await Promise.all([
    prisma.invoice.findMany({
      where: { studioId },
      orderBy: { createdAt: "asc" },
      include: { client: { select: { name: true } } },
    }),
    prisma.client.findMany({
      where: { studioId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, fee: true },
    }),
    prisma.studio.findUnique({ where: { id: studioId }, select: { currency: true } }),
  ]);

  const mrr = clients.reduce((sum, c) => sum + c.fee, 0);
  const outstanding = invoices.filter((i) => i.status !== "Paid").reduce((s, i) => s + i.amount, 0);
  const collected = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount, 0);

  return (
    <FinanceView
      currency={studio?.currency ?? "GBP"}
      kpis={{ mrr, outstanding, collected }}
      clients={clients.map((c) => ({ id: c.id, name: c.name }))}
      invoices={invoices.map((i) => ({
        id: i.id,
        code: i.code,
        description: i.description,
        clientName: i.client.name,
        due: i.due,
        amount: i.amount,
        status: i.status,
      }))}
    />
  );
}
