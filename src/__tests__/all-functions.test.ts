import { describe, it, expect, beforeAll } from "vitest";
import { formatMoney, formatDateTime, formatDate } from "@/lib/format";
import { hashPassword, verifyPassword } from "@/lib/password";
import { appRouter } from "@/server/routers/_app";
import { db } from "@/db";
import { users, classes as classesTable, companies } from "@/db/schema";
import { eq } from "drizzle-orm";

describe("Utility Functions", () => {
  it("formatMoney formats correctly", () => {
    const res = formatMoney(150000);
    expect(res).toContain("1,500");
  });

  it("formatDateTime and formatDate format valid dates", () => {
    const iso = "2026-08-12T10:00:00Z";
    expect(formatDateTime(iso)).toBeTruthy();
    expect(formatDate(iso)).toBeTruthy();
  });

  it("hashPassword and verifyPassword work correctly", () => {
    const pass = "SecurePass123!";
    const hash = hashPassword(pass);
    expect(hash).toContain(":");
    expect(verifyPassword(pass, hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);
  });
});

describe("tRPC Router Functions", () => {
  let adminUser: typeof users.$inferSelect;
  let trainerUser: typeof users.$inferSelect;
  let memberUser: typeof users.$inferSelect;

  let adminCaller: ReturnType<typeof appRouter.createCaller>;
  let trainerCaller: ReturnType<typeof appRouter.createCaller>;
  let memberCaller: ReturnType<typeof appRouter.createCaller>;
  let publicCaller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(async () => {
    const allUsers = await db.select().from(users);
    adminUser = allUsers.find((u) => u.role === "admin") || allUsers[0];
    trainerUser = allUsers.find((u) => u.role === "trainer") || allUsers[0];
    memberUser = allUsers.find((u) => u.role === "member") || allUsers[0];

    adminCaller = appRouter.createCaller({ db, user: adminUser, token: "mock_admin_token" });
    trainerCaller = appRouter.createCaller({ db, user: trainerUser, token: "mock_trainer_token" });
    memberCaller = appRouter.createCaller({ db, user: memberUser, token: "mock_member_token" });
    publicCaller = appRouter.createCaller({ db, user: null, token: null });
  });

  describe("Auth Router", () => {
    it("me returns current user", async () => {
      const meAdmin = await adminCaller.auth.me();
      expect(meAdmin?.id).toBe(adminUser.id);

      const mePublic = await publicCaller.auth.me();
      expect(mePublic).toBeNull();
    });

    it("register creates a new user", async () => {
      const testEmail = `test_${Date.now()}@example.com`;
      const res = await publicCaller.auth.register({
        email: testEmail,
        password: "password123",
        name: "Test User",
        phone: "9999999999",
      });
      expect(res.id).toBeDefined();
      expect(res.name).toBe("Test User");
    });
  });

  describe("Members Router", () => {
    it("profile returns member details", async () => {
      const profile = await memberCaller.members.profile();
      expect(profile.id).toBe(memberUser.id);
      expect(profile.email).toBe(memberUser.email);
    });

    it("updateProfile updates user info", async () => {
      const updated = await memberCaller.members.updateProfile({
        name: memberUser.name,
      });
      expect(updated.id).toBe(memberUser.id);
    });

    it("search, byId, lookupByEmailOrPhone work for staff", async () => {
      const searchRes = await adminCaller.members.search({ q: memberUser.name });
      expect(Array.isArray(searchRes)).toBe(true);

      const byIdRes = await adminCaller.members.byId({ id: memberUser.id });
      expect(byIdRes.id).toBe(memberUser.id);

      const lookupRes = await adminCaller.members.lookupByEmailOrPhone({ query: memberUser.email });
      expect(lookupRes.id).toBe(memberUser.id);
    });

    it("setActive and setRole work for admin", async () => {
      const resActive = await adminCaller.members.setActive({ id: memberUser.id, active: true });
      expect(resActive.active).toBe(true);

      const resRole = await adminCaller.members.setRole({ id: memberUser.id, role: "member" });
      expect(resRole.role).toBe("member");
    });
  });

  describe("Plans Router", () => {
    it("list, create, setActive, subscribe", async () => {
      const plans = await publicCaller.plans.list();
      expect(Array.isArray(plans)).toBe(true);
      expect(plans.length).toBeGreaterThan(0);

      const newPlan = await adminCaller.plans.create({
        name: `Test Plan ${Date.now()}`,
        description: "Test description",
        priceCents: 200000,
        durationDays: 30,
        classCredits: 10,
      });
      expect(newPlan.id).toBeDefined();

      const updatedPlan = await adminCaller.plans.setActive({ id: newPlan.id, active: true });
      expect(updatedPlan.active).toBe(true);

      const membership = await memberCaller.plans.subscribe({ planId: newPlan.id });
      expect(membership.planId).toBe(newPlan.id);
    });
  });

  describe("Classes Router", () => {
    let createdClassId: number;

    it("list and byId", async () => {
      const classesList = await publicCaller.classes.list();
      expect(Array.isArray(classesList)).toBe(true);
      if (classesList.length > 0) {
        const cls = await publicCaller.classes.byId({ id: classesList[0].id });
        expect(cls.id).toBe(classesList[0].id);
      }
    });

    it("create, update, cancel class", async () => {
      const created = await trainerCaller.classes.create({
        name: "Test Class",
        room: "Studio A",
        capacity: 15,
        startsAt: new Date(Date.now() + 86400000 * 5).toISOString(),
        durationMin: 45,
        creditCost: 1,
      });
      expect(created.id).toBeDefined();
      createdClassId = created.id;

      const updated = await trainerCaller.classes.update({
        id: createdClassId,
        room: "Studio B",
      });
      expect(updated.room).toBe("Studio B");

      const cancelled = await adminCaller.classes.cancel({ id: createdClassId });
      expect(cancelled.cancelled).toBe(true);
    });
  });

  describe("Bookings Router", () => {
    let testClassId: number;

    beforeAll(async () => {
      const testClass = await trainerCaller.classes.create({
        name: "Booking Test Class",
        room: "Studio Main",
        capacity: 20,
        startsAt: new Date(Date.now() + 86400000 * 10).toISOString(),
        durationMin: 60,
        creditCost: 1,
      });
      testClassId = testClass.id;
    });

    it("book, mine, rosterFor, checkinCountFor, waitlisted, markAttended, cancel", async () => {
      const booking = await memberCaller.bookings.book({ classId: testClassId });
      expect(booking.id).toBeDefined();

      const myBookings = await memberCaller.bookings.mine({ includePast: true });
      expect(myBookings.some((b) => b.id === booking.id)).toBe(true);

      const roster = await trainerCaller.bookings.rosterFor({ classId: testClassId });
      expect(roster.some((r) => r.bookingId === booking.id)).toBe(true);

      const checkinCount = await trainerCaller.bookings.checkinCountFor({ classId: testClassId });
      expect(typeof checkinCount.count).toBe("number");

      const waitlisted = await memberCaller.bookings.waitlisted();
      expect(Array.isArray(waitlisted)).toBe(true);

      const cancelRes = await memberCaller.bookings.cancel({ bookingId: booking.id });
      expect(cancelRes.ok).toBe(true);
    });
  });

  describe("Reschedules Router", () => {
    it("reschedule, validateReschedule, history", async () => {
      const class1 = await trainerCaller.classes.create({
        name: "Reschedule Class",
        room: "Room 1",
        capacity: 10,
        startsAt: new Date(Date.now() + 86400000 * 12).toISOString(),
        durationMin: 60,
        creditCost: 1,
      });

      const class2 = await trainerCaller.classes.create({
        name: "Reschedule Class",
        room: "Room 2",
        capacity: 10,
        startsAt: new Date(Date.now() + 86400000 * 13).toISOString(),
        durationMin: 60,
        creditCost: 1,
      });

      const booking = await memberCaller.bookings.book({ classId: class1.id });

      const validation = await memberCaller.reschedules.validateReschedule({
        fromBookingId: booking.id,
        toClassId: class2.id,
      });
      expect(validation.valid).toBe(true);

      const rescheduleRes = await memberCaller.reschedules.reschedule({
        fromBookingId: booking.id,
        toClassId: class2.id,
      });
      expect(rescheduleRes.ok).toBe(true);

      const history = await memberCaller.reschedules.history();
      expect(Array.isArray(history)).toBe(true);
    });
  });

  describe("Corporate Bookings Router", () => {
    let companyId: number;

    beforeAll(async () => {
      const comp = await adminCaller.adminCompanies.create({
        name: `Corp Test ${Date.now()}`,
        contactEmail: `corp_${Date.now()}@example.com`,
        creditPoolBalance: 100,
      });
      companyId = comp.id;

      await adminCaller.adminCompanies.linkMember({
        companyId,
        userId: memberUser.id,
      });
    });

    it("mine, book, rosterFor, cancel", async () => {
      const corpClass = await trainerCaller.classes.create({
        name: "Corporate Yoga",
        room: "Corporate Room",
        capacity: 10,
        startsAt: new Date(Date.now() + 86400000 * 14).toISOString(),
        durationMin: 60,
        creditCost: 1,
      });

      const booking = await memberCaller.corporateBookings.book({ classId: corpClass.id });
      expect(booking.id).toBeDefined();

      const mine = await memberCaller.corporateBookings.mine({ includePast: true });
      expect(mine.some((b) => b.id === booking.id)).toBe(true);

      const roster = await trainerCaller.corporateBookings.rosterFor({ classId: corpClass.id });
      expect(roster.some((r) => r.bookingId === booking.id)).toBe(true);

      const cancelRes = await memberCaller.corporateBookings.cancel({ bookingId: booking.id });
      expect(cancelRes.ok).toBe(true);
    });
  });

  describe("Payments Router", () => {
    it("mine, all, markPaid, refund", async () => {
      const myPayments = await memberCaller.payments.mine();
      expect(Array.isArray(myPayments)).toBe(true);

      const allPayments = await adminCaller.payments.all({ limit: 10 });
      expect(Array.isArray(allPayments)).toBe(true);

      if (allPayments.length > 0) {
        const p = allPayments[0];
        if (p.status === "paid") {
          const refunded = await adminCaller.payments.refund({ id: p.id });
          expect(refunded.status).toBe("refunded");
        } else if (p.status === "pending") {
          const paid = await adminCaller.payments.markPaid({ id: p.id });
          expect(paid.status).toBe("paid");
        }
      }
    });
  });

  describe("Admin Router", () => {
    it("stats, classUtilisation, revenueByMonth, revenueByMethod, expiringMemberships, refundCount, checkinsPerDay, topTrainers, noShowList", async () => {
      const stats = await adminCaller.admin.stats();
      expect(typeof stats.totalMembers).toBe("number");

      const util = await adminCaller.admin.classUtilisation({ limit: 5 });
      expect(Array.isArray(util)).toBe(true);

      const revMonth = await adminCaller.admin.revenueByMonth();
      expect(Array.isArray(revMonth)).toBe(true);

      const revMethod = await adminCaller.admin.revenueByMethod();
      expect(Array.isArray(revMethod)).toBe(true);

      const expiring = await adminCaller.admin.expiringMemberships();
      expect(Array.isArray(expiring)).toBe(true);

      const refunds = await adminCaller.admin.refundCount();
      expect(typeof refunds.count).toBe("number");

      const checkinsDaily = await adminCaller.admin.checkinsPerDay();
      expect(Array.isArray(checkinsDaily)).toBe(true);

      const topTrainers = await adminCaller.admin.topTrainers();
      expect(Array.isArray(topTrainers)).toBe(true);

      const noShows = await adminCaller.admin.noShowList();
      expect(Array.isArray(noShows)).toBe(true);
    });
  });

  describe("Admin Companies Router", () => {
    it("list, getById, create, updateActive, topUp, linkMember, unlinkMember", async () => {
      const list = await adminCaller.adminCompanies.list();
      expect(Array.isArray(list)).toBe(true);

      const comp = await adminCaller.adminCompanies.create({
        name: `ACME Corp ${Date.now()}`,
        contactEmail: `acme_${Date.now()}@test.com`,
        creditPoolBalance: 50,
      });
      expect(comp.id).toBeDefined();

      const details = await adminCaller.adminCompanies.getById({ id: comp.id });
      expect(details.id).toBe(comp.id);

      const updated = await adminCaller.adminCompanies.updateActive({ id: comp.id, active: true });
      expect(updated.active).toBe(true);

      const toppedUp = await adminCaller.adminCompanies.topUp({ id: comp.id, amount: 25 });
      expect(toppedUp.creditPoolBalance).toBe(75);

      const link = await adminCaller.adminCompanies.linkMember({ companyId: comp.id, userId: memberUser.id });
      expect(link.id).toBeDefined();

      const unlink = await adminCaller.adminCompanies.unlinkMember({ companyMemberId: link.id });
      expect(unlink.ok).toBe(true);
    });
  });

  describe("Notifications Router", () => {
    it("unreadCount, list, markAllAsRead, broadcast", async () => {
      const count = await memberCaller.notifications.unreadCount();
      expect(typeof count).toBe("number");

      const list = await memberCaller.notifications.list({ limit: 10 });
      expect(Array.isArray(list)).toBe(true);

      const markRead = await memberCaller.notifications.markAllAsRead();
      expect(markRead.ok).toBe(true);

      const broadcast = await adminCaller.notifications.broadcast({
        title: "Test Announcement",
        message: "Hello members!",
      });
      expect(broadcast.ok).toBe(true);
    });
  });

  describe("Trainers Router", () => {
    it("upcomingClasses, availability, setAvailability, removeAvailability, checkAvailability", async () => {
      const upcoming = await trainerCaller.trainers.upcomingClasses();
      expect(Array.isArray(upcoming)).toBe(true);

      const avail = await trainerCaller.trainers.availability();
      expect(Array.isArray(avail)).toBe(true);

      const setAvail = await trainerCaller.trainers.setAvailability({
        dayOfWeek: 1,
        startTime: "08:00",
        endTime: "18:00",
      });
      expect(setAvail.dayOfWeek).toBe(1);

      const checkAvail = await trainerCaller.trainers.checkAvailability({
        trainerId: trainerUser.id,
        startsAt: new Date(Date.now() + 86400000).toISOString(),
        durationMin: 60,
      });
      expect(typeof checkAvail.available).toBe("boolean");

      const remAvail = await trainerCaller.trainers.removeAvailability({ dayOfWeek: 1 });
      expect(remAvail.success).toBe(true);
    });
  });
});
