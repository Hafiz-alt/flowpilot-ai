import "server-only";

import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { readSession } from "@/lib/session";

export async function requireUser() {
  const session = await readSession();

  if (!session) {
    redirect("/auth/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!user) {
    redirect("/auth/login");
  }

  return user;
}
