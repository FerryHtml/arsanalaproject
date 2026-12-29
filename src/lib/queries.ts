import { db } from "./db";
export const bookingInclude = { package: { include: { features: true } }, event: { include: { tasks: true, budget: { include: { items: true } }, timelines: { orderBy: { date: "asc" as const } } } }, payments: true, items: { include: { vendor: { include: { category: true } } } }, user: { select: { id: true, name: true, email: true, profile: true } } };
export const jsonSafe = <T>(data: T): T => JSON.parse(JSON.stringify(data));
export async function dashboardData(userId: string, admin: boolean) {
  if (!admin) {
    const [activeBooking, latestBooking, consultations] = await Promise.all([
      db.booking.findFirst({
        where: { deletedAt: null, userId, status: { notIn: ["CANCELLED", "COMPLETED"] } },
        include: bookingInclude,
        orderBy: { createdAt: "desc" },
      }),
      db.booking.findFirst({
        where: { deletedAt: null, userId },
        include: bookingInclude,
        orderBy: { createdAt: "desc" },
      }),
      db.consultation.findMany({
        where: { userId, scheduledAt: { not: null } },
        select: { id: true, subject: true, scheduledAt: true, status: true },
        orderBy: { scheduledAt: "asc" },
        take: 10,
      }),
    ]);
    const primary = activeBooking ?? latestBooking;
    return jsonSafe({
      bookings: primary ? [primary] : [],
      customerCount: 0,
      revenue: 0,
      pendingPayments: 0,
      activeCount: activeBooking ? 1 : 0,
      totalCount: primary ? 1 : 0,
      activities: [],
      notifications: [],
      consultations,
      monthly: [],
      statusCounts: [],
      upcoming: [],
    });
  }

  const where = { deletedAt: null };
  const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0); start.setMonth(start.getMonth() - 5);
  const [bookings, customerCount, revenue, pendingPayments, activeCount, totalCount, activities, monthlyBookings, monthlyPayments, statusCounts, upcoming] = await Promise.all([
    db.booking.findMany({
      where,
      select: { id: true, code: true, status: true, package: { select: { name: true } }, user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.user.count({ where: { role: "CUSTOMER", deletedAt: null } }),
    db.payment.aggregate({ where: { status: "VERIFIED" }, _sum: { amount: true } }),
    db.payment.count({ where: { status: "PENDING", booking: where } }),
    db.booking.count({ where: { ...where, status: { in: ["CONFIRMED", "IN_PROGRESS"] } } }),
    db.booking.count({ where }),
    db.activityLog.findMany({ include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 6 }),
    db.booking.findMany({ where: { ...where, createdAt: { gte: start } }, select: { createdAt: true } }),
    db.payment.findMany({ where: { status: "VERIFIED", verifiedAt: { gte: start } }, select: { verifiedAt: true, amount: true } }),
    db.booking.groupBy({ by: ["status"], where, _count: { _all: true } }),
    db.booking.findMany({
      where: { ...where, status: { not: "CANCELLED" }, event: { date: { gte: new Date() } } },
      select: { id: true, status: true, event: { select: { date: true, coupleName: true, location: true } } },
      orderBy: { event: { date: "asc" } },
      take: 5,
    }),
  ]);
  const monthly = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const match = (value: Date) => value.getFullYear() === d.getFullYear() && value.getMonth() === d.getMonth();
    return { month: d.toLocaleDateString("id-ID", { month: "short" }), bookings: monthlyBookings.filter(b => match(b.createdAt)).length, revenue: monthlyPayments.filter(p => p.verifiedAt && match(p.verifiedAt)).reduce((sum, p) => sum + Number(p.amount), 0) };
  });
  return jsonSafe({ bookings, customerCount, revenue: Number(revenue._sum.amount || 0), pendingPayments, activeCount, totalCount, activities, notifications: [], consultations: [], monthly, statusCounts, upcoming });
}
export async function resourceData(resource: string, userId: string, admin: boolean, page = 1) {
  const paging = { take: 100, skip: (page - 1) * 100 };
  switch (resource) {
    case "bookings": return db.booking.findMany({ where: { deletedAt: null, ...(admin ? {} : { userId }) }, include: bookingInclude, orderBy: { createdAt: "desc" }, ...paging });
    case "customers": return db.user.findMany({ where: { role: "CUSTOMER", deletedAt: null }, select: { id: true, name: true, email: true, createdAt: true, profile: true, bookings: { where: { deletedAt: null }, include: { event: true, package: true, payments: true } } }, orderBy: { createdAt: "desc" }, ...paging });
    case "packages": return db.package.findMany({ where: { deletedAt: null, ...(admin ? {} : { active: true }) }, include: { features: true }, orderBy: { price: "asc" }, ...paging });
    case "vendors": return db.vendor.findMany({ where: { deletedAt: null, ...(admin ? {} : { available: true }) }, include: { category: true }, orderBy: { name: "asc" }, ...paging });
    case "events": return db.weddingEvent.findMany({ where: admin ? { user: { deletedAt: null } } : { userId }, include: { user: { select: { name: true } }, timelines: { orderBy: { date: "asc" } }, booking: { select: { code: true, status: true } } }, orderBy: { date: "asc" }, ...paging });
    case "payments": return db.payment.findMany({ where: { booking: { deletedAt: null, ...(admin ? {} : { userId }) } }, include: { booking: { include: { user: { select: { name: true } }, event: true } } }, orderBy: { createdAt: "desc" }, ...paging });
    case "tasks": return db.weddingTask.findMany({ where: admin ? { event: { user: { deletedAt: null } } } : { event: { userId } }, include: { event: { select: { coupleName: true } } }, orderBy: [{ deadline: "asc" }, { createdAt: "asc" }], ...paging });
    case "consultations": return db.consultation.findMany({ where: admin ? {} : { userId }, include: { user: { select: { name: true } }, messages: { orderBy: { createdAt: "asc" } } }, orderBy: { updatedAt: "desc" }, ...paging });
    case "portfolio": return db.portfolio.findMany({ where: admin ? {} : { published: true }, orderBy: { createdAt: "desc" }, ...paging });
    case "testimonials": return db.testimonial.findMany({ where: admin ? {} : { userId }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, ...paging });
    case "notifications": return db.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, ...paging });
    case "profile": return db.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, profile: true } });
    case "settings": return db.appSetting.findUnique({ where: { id: "business" } });
    case "budget": return db.budget.findMany({ where: admin ? {} : { event: { userId } }, include: { event: { select: { coupleName: true } }, items: true }, ...paging });
    default: return null;
  }
}
