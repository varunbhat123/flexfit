import { db } from "./index";
import {
  users,
  sessions,
  membershipPlans,
  memberships,
  classes,
  bookings,
  checkins,
  payments,
  notifications,
  trainerAvailability,
  companies,
  companyMembers,
  corporateBookings,
  reschedules,
} from "./schema";
import { hashPassword } from "../lib/password";
import { eq, notInArray } from "drizzle-orm";

function daysFromNow(n: number): string {
  const d = new Date();
  d.setUTCHours(6, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString();
}

async function cleanAndReset() {
  console.log("🧹 Resetting FlexFit Studio database to ZERO metrics...");

  // Clear transactional data
  await db.delete(reschedules);
  await db.delete(corporateBookings);
  await db.delete(companyMembers);
  await db.delete(companies);
  await db.delete(notifications);
  await db.delete(sessions);
  await db.delete(checkins);
  await db.delete(bookings);
  await db.delete(payments);
  await db.delete(memberships);
  await db.delete(classes);
  await db.delete(membershipPlans);
  await db.delete(trainerAvailability);
  await db.delete(users);

  console.log("✅ Cleared all historical payments, check-ins, memberships, and member records.");

  // 1. Insert Staff Accounts (Admin + Trainers)
  const staff = await db
    .insert(users)
    .values([
      {
        email: "admin@flexfit.test",
        passwordHash: hashPassword("admin123"),
        name: "Priya Raman",
        phone: "+91 98450 11111",
        role: "admin",
      },
      {
        email: "arjun@flexfit.test",
        passwordHash: hashPassword("trainer123"),
        name: "Arjun Mehta",
        phone: "+91 98450 22222",
        role: "trainer",
      },
      {
        email: "sana@flexfit.test",
        passwordHash: hashPassword("trainer123"),
        name: "Sana Kapoor",
        phone: "+91 98450 33333",
        role: "trainer",
      },
      {
        email: "dmitri@flexfit.test",
        passwordHash: hashPassword("trainer123"),
        name: "Dmitri Volkov",
        phone: "+91 98450 44444",
        role: "trainer",
      },
    ])
    .returning();

  const trainerArjun = staff.find((s) => s.email === "arjun@flexfit.test")!;
  const trainerSana = staff.find((s) => s.email === "sana@flexfit.test")!;
  const trainerDmitri = staff.find((s) => s.email === "dmitri@flexfit.test")!;

  // 2. Insert Standard Membership Plans
  const plans = await db
    .insert(membershipPlans)
    .values([
      {
        name: "Drop-In Pack",
        description: "Single class access for flexible schedules.",
        priceCents: 150000, // ₹1,500
        durationDays: 30,
        classCredits: 10,
      },
      {
        name: "Unlimited Monthly Pass",
        description: "Unlimited access to all studio classes for 30 days.",
        priceCents: 850000, // ₹8,500
        durationDays: 30,
        classCredits: 999,
      },
      {
        name: "VIP Elite Annual",
        description: "Full annual access with priority booking & personal training consultation.",
        priceCents: 7500000, // ₹75,000
        durationDays: 365,
        classCredits: 999,
      },
    ])
    .returning();

  // 3. Insert Clean Future Classes Schedule
  const classTemplates = [
    { name: "Power Vinyasa", room: "Studio A", trainerId: trainerSana.id, capacity: 15, durationMin: 60, cost: 1 },
    { name: "Boxing Fundamentals", room: "Studio B", trainerId: trainerArjun.id, capacity: 12, durationMin: 45, cost: 1 },
    { name: "Sunrise Yoga", room: "Studio A", trainerId: trainerSana.id, capacity: 20, durationMin: 60, cost: 1 },
    { name: "Advanced Spin", room: "Spin Room", trainerId: trainerDmitri.id, capacity: 15, durationMin: 45, cost: 1 },
    { name: "HIIT Circuit Training", room: "Main Gym", trainerId: trainerArjun.id, capacity: 18, durationMin: 50, cost: 1 },
  ];

  for (let d = 0; d < 14; d++) {
    for (const tmpl of classTemplates) {
      await db.insert(classes).values({
        name: tmpl.name,
        description: `High-energy ${tmpl.name} session designed for all fitness levels.`,
        trainerId: tmpl.trainerId,
        room: tmpl.room,
        capacity: tmpl.capacity,
        startsAt: daysFromNow(d),
        durationMin: tmpl.durationMin,
        creditCost: tmpl.cost,
      });
    }
  }

  console.log("✨ FlexFit Studio reset complete!");
  console.log("📊 All metrics (Members, Memberships, Check-ins, Revenue) are now ZERO.");
  console.log("🔑 Staff account ready: admin@flexfit.test (password: admin123)");
}

cleanAndReset()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Failed to reset database:", err);
    process.exit(1);
  });
