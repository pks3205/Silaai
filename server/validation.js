import { z } from "zod";
const name = z.string().trim().min(1).max(150);
const base = z
  .object({ name, id: z.string().max(100).optional() })
  .passthrough();
const money = z.number().finite().nonnegative().max(100000000);
export const recordSchemas = {
  profiles: base.extend({
    confirmed: z.literal(true),
    category: z.enum(["Women", "Men", "Children"]).optional(),
    values: z
      .record(z.string().min(1).max(40), z.number().positive().max(500))
      .refine(
        (v) => Object.keys(v).length > 0 && Object.keys(v).length <= 60,
        "Provide 1–60 measurements",
      ),
  }),
  projects: base.extend({
    notes: z.string().max(20000).optional(),
    completed: z.array(z.number().int().min(0).max(7)).max(8).optional(),
    step: z.number().int().min(0).max(7).optional(),
    archived: z.boolean().optional(),
  }),
  customers: base.extend({ phone: z.string().max(30).optional() }),
  orders: base
    .extend({
      customer: z.string().min(1).max(100),
      delivery: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      price: money,
      advance: money,
      status: z.enum([
        "New",
        "Measurement",
        "Cutting",
        "Stitching",
        "Finishing",
        "Trial",
        "Ready",
        "Delivered",
      ]),
    })
    .refine((v) => v.advance <= v.price, "Advance cannot exceed price"),
  patterns: base.extend({
    inputs: z.object({
      waist: z.number(),
      length: z.number(),
      ease: z.number().optional(),
      seam: z.number().optional(),
      hem: z.number().optional(),
    }),
  }),
  lessons: base.extend({
    complete: z.boolean(),
    notes: z.string().max(20000).optional(),
  }),
  preferences: z.object({ id: z.string().max(100).optional() }).passthrough(),
};
