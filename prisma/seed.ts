import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

import { PrismaClient } from "../lib/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Add it to your .env file.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

type DemoTask = {
  title: string;
  description: string;
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate: Date;
};

function dueIn(days: number) {
  const dueDate = new Date();
  dueDate.setUTCHours(0, 0, 0, 0);
  dueDate.setUTCDate(dueDate.getUTCDate() + days);
  return dueDate;
}

const projects: Array<{
  name: string;
  description: string;
  tasks: DemoTask[];
}> = [
  {
    name: "Hospital Appointment System",
    description:
      "A patient scheduling portal with doctor availability, booking, and appointment operations.",
    tasks: [
      {
        title: "Build patient appointment booking form",
        description: "Collect patient details and preferred appointment slot.",
        status: "DONE",
        priority: "HIGH",
        dueDate: dueIn(-12),
      },
      {
        title: "Implement doctor availability calendar",
        description: "Expose available daily slots for each department.",
        status: "DONE",
        priority: "MEDIUM",
        dueDate: dueIn(-8),
      },
      {
        title: "Validate duplicate appointment requests",
        description: "Prevent overlapping bookings for the same patient.",
        status: "REVIEW",
        priority: "HIGH",
        dueDate: dueIn(-2),
      },
      {
        title: "Integrate SMS reminder workflow",
        description:
          "Waiting for SMS provider credentials before reminder testing can finish.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: dueIn(-1),
      },
      {
        title: "Add receptionist rescheduling screen",
        description: "Allow staff to move confirmed visits to open slots.",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        dueDate: dueIn(3),
      },
      {
        title: "Resolve patient history API dependency",
        description:
          "Blocked by dependency on the hospital records API contract.",
        status: "TODO",
        priority: "HIGH",
        dueDate: dueIn(2),
      },
      {
        title: "Create cancellation reason tracking",
        description: "Capture cancellation categories for clinic analytics.",
        status: "TODO",
        priority: "LOW",
        dueDate: dueIn(8),
      },
      {
        title: "Review appointment confirmation email",
        description: "Confirm accessibility and privacy wording with staff.",
        status: "REVIEW",
        priority: "MEDIUM",
        dueDate: dueIn(1),
      },
      {
        title: "Test emergency slot override",
        description: "Verify urgent bookings bypass normal capacity safely.",
        status: "TODO",
        priority: "HIGH",
        dueDate: dueIn(-4),
      },
      {
        title: "Prepare clinic launch checklist",
        description: "List readiness checks for a pilot department rollout.",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: dueIn(10),
      },
    ],
  },
  {
    name: "E-Commerce Admin Dashboard",
    description:
      "An operations dashboard for products, inventory, orders, and sales performance.",
    tasks: [
      {
        title: "Create product catalog table",
        description: "List products with filters, categories, and stock state.",
        status: "DONE",
        priority: "MEDIUM",
        dueDate: dueIn(-14),
      },
      {
        title: "Build order status overview cards",
        description: "Display pending, shipped, returned, and delivered totals.",
        status: "DONE",
        priority: "HIGH",
        dueDate: dueIn(-9),
      },
      {
        title: "Implement bulk inventory adjustment",
        description: "Support stock updates for incoming warehouse shipments.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: dueIn(-3),
      },
      {
        title: "Fix payment reconciliation issue",
        description:
          "Issue reported where refunded orders remain in the paid total.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: dueIn(1),
      },
      {
        title: "Review sales export formatting",
        description: "Validate CSV columns and currency formatting.",
        status: "REVIEW",
        priority: "MEDIUM",
        dueDate: dueIn(2),
      },
      {
        title: "Connect low-stock notification feed",
        description:
          "Waiting on warehouse webhook dependency before integration testing.",
        status: "TODO",
        priority: "HIGH",
        dueDate: dueIn(-1),
      },
      {
        title: "Add product image moderation state",
        description: "Show pending and approved product media status.",
        status: "TODO",
        priority: "LOW",
        dueDate: dueIn(7),
      },
      {
        title: "Test role-based refund action",
        description: "Ensure refund controls are restricted to administrators.",
        status: "REVIEW",
        priority: "HIGH",
        dueDate: dueIn(4),
      },
      {
        title: "Optimize dashboard order search",
        description: "Reduce response time for order lookup by customer email.",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: dueIn(12),
      },
      {
        title: "Finalize weekly revenue widget",
        description: "Display totals and comparison against prior week.",
        status: "DONE",
        priority: "LOW",
        dueDate: dueIn(-2),
      },
    ],
  },
];

async function main() {
  const passwordHash = await bcrypt.hash("demo12345", 10);
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@flowpilot.ai" },
    update: {
      name: "Demo Manager",
      passwordHash,
      role: "ADMIN",
    },
    create: {
      name: "Demo Manager",
      email: "demo@flowpilot.ai",
      passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.$transaction(async (transaction) => {
    await transaction.project.deleteMany({
      where: {
        ownerId: demoUser.id,
        name: { in: projects.map((project) => project.name) },
      },
    });

    for (const projectSeed of projects) {
      const project = await transaction.project.create({
        data: {
          name: projectSeed.name,
          description: projectSeed.description,
          status: "ACTIVE",
          ownerId: demoUser.id,
        },
      });

      await transaction.task.createMany({
        data: projectSeed.tasks.map((task) => ({
          ...task,
          projectId: project.id,
          assigneeId: demoUser.id,
        })),
      });
    }
  });

  console.log("Seed complete: demo@flowpilot.ai owns 2 demo projects with 20 tasks.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Unable to seed demo data.", error);
    await prisma.$disconnect();
    process.exit(1);
  });
