"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";

import {
  generateSprintRiskAnalysis,
  generateStandupSummary,
  generateTaskBreakdown,
  generateWeeklyReport,
  type SprintRiskAnalysis,
  type StandupSummary,
  type SuggestedTask,
  type WeeklyReport,
} from "@/lib/ai";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type TaskFormState = {
  error?: string;
  success?: string;
};

export type AiBreakdownState = {
  error?: string;
  suggestions?: SuggestedTask[];
};

export type SprintRiskState = {
  analysis?: SprintRiskAnalysis;
};

export type StandupSummaryState = {
  summary?: StandupSummary;
};

export type WeeklyReportState = {
  report?: WeeklyReport;
};

const priorities = ["LOW", "MEDIUM", "HIGH"] as const;
const statuses = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"] as const;

async function requireOwnedProject(projectId: string) {
  const user = await requireUser();
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: user.id,
    },
    select: { id: true, name: true },
  });

  if (!project) {
    notFound();
  }

  return { project, user };
}

function formText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createTaskAction(
  projectId: string,
  _previousState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const { user } = await requireOwnedProject(projectId);
  const title = formText(formData, "title");
  const description = formText(formData, "description");
  const priorityValue = formText(formData, "priority");
  const dueDateValue = formText(formData, "dueDate");
  const assigneeValue = formText(formData, "assigneeId");

  if (!title) {
    return { error: "Task title is required." };
  }

  if (!priorities.includes(priorityValue as (typeof priorities)[number])) {
    return { error: "Select a valid priority." };
  }

  if (assigneeValue && assigneeValue !== user.id) {
    return { error: "You can only assign this task to yourself for now." };
  }

  const dueDate = dueDateValue
    ? new Date(`${dueDateValue}T00:00:00.000Z`)
    : null;

  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return { error: "Enter a valid due date." };
  }

  await prisma.task.create({
    data: {
      title,
      description: description || null,
      priority: priorityValue as (typeof priorities)[number],
      dueDate,
      status: "TODO",
      projectId,
      assigneeId: assigneeValue || null,
    },
  });

  revalidatePath(`/projects/${projectId}`);
  return { success: "Task added to Todo." };
}

export async function updateTaskStatusAction(
  projectId: string,
  taskId: string,
  formData: FormData,
) {
  await requireOwnedProject(projectId);
  const statusValue = formText(formData, "status");

  if (!statuses.includes(statusValue as (typeof statuses)[number])) {
    return;
  }

  await prisma.task.updateMany({
    where: {
      id: taskId,
      projectId,
    },
    data: {
      status: statusValue as (typeof statuses)[number],
    },
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function generateTaskBreakdownAction(
  projectId: string,
  _previousState: AiBreakdownState,
  formData: FormData,
): Promise<AiBreakdownState> {
  const { project } = await requireOwnedProject(projectId);
  const featureIdea = formText(formData, "featureIdea");

  if (!featureIdea) {
    return { error: "Describe a feature before generating tasks." };
  }

  if (featureIdea.length > 600) {
    return { error: "Keep the feature description under 600 characters." };
  }

  const suggestions = await generateTaskBreakdown(project.name, featureIdea);
  return { suggestions };
}

export async function addSuggestedTaskAction(
  projectId: string,
  title: string,
  description: string,
  priority: (typeof priorities)[number],
) {
  await requireOwnedProject(projectId);

  if (!title.trim() || !priorities.includes(priority)) {
    return;
  }

  await prisma.task.create({
    data: {
      title: title.trim(),
      description: description.trim() || null,
      priority,
      status: "TODO",
      projectId,
    },
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function analyzeSprintRiskAction(
  projectId: string,
  _previousState: SprintRiskState,
): Promise<SprintRiskState> {
  void _previousState;
  const user = await requireUser();
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: user.id,
    },
    select: {
      name: true,
      status: true,
      tasks: {
        select: {
          title: true,
          description: true,
          status: true,
          priority: true,
          dueDate: true,
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const analysis = await generateSprintRiskAnalysis(project, project.tasks);
  return { analysis };
}

export async function generateStandupSummaryAction(
  projectId: string,
  _previousState: StandupSummaryState,
): Promise<StandupSummaryState> {
  void _previousState;
  const user = await requireUser();
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: user.id,
    },
    select: {
      name: true,
      status: true,
      tasks: {
        select: {
          title: true,
          description: true,
          status: true,
          priority: true,
          dueDate: true,
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const summary = await generateStandupSummary(project, project.tasks);
  return { summary };
}

export async function generateWeeklyReportAction(
  projectId: string,
  _previousState: WeeklyReportState,
): Promise<WeeklyReportState> {
  void _previousState;
  const user = await requireUser();
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId: user.id,
    },
    select: {
      name: true,
      status: true,
      tasks: {
        select: {
          title: true,
          description: true,
          status: true,
          priority: true,
          dueDate: true,
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const report = await generateWeeklyReport(project, project.tasks);
  return { report };
}
