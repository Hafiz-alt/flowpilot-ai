"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ProjectFormState = {
  error?: string;
  success?: string;
};

export async function createProjectAction(
  _previousState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const user = await requireUser();
  const nameValue = formData.get("name");
  const descriptionValue = formData.get("description");
  const name = typeof nameValue === "string" ? nameValue.trim() : "";
  const description =
    typeof descriptionValue === "string" ? descriptionValue.trim() : "";

  if (!name) {
    return { error: "Project name is required." };
  }

  await prisma.project.create({
    data: {
      name,
      description: description || null,
      status: "ACTIVE",
      ownerId: user.id,
    },
  });

  revalidatePath("/projects");
  return { success: "Project created successfully." };
}
