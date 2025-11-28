import { z } from "zod";

export const DeliverableSchema = z.object({
  title: z.string(),
  description: z.string(),
});

export const WorkstreamSchema = z.object({
  id: z.string().optional(),
  title: z.string(),
  description: z.string().optional(),
  deliverables: z.array(DeliverableSchema),
});

export const ProjectPlanSchema = z.object({
  type: z.literal("project-plan"),
  workstreams: z.array(WorkstreamSchema),
});

export type Deliverable = z.infer<typeof DeliverableSchema>;
export type Workstream = z.infer<typeof WorkstreamSchema>;
export type ProjectPlan = z.infer<typeof ProjectPlanSchema>;
