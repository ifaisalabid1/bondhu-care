import { error } from "@sveltejs/kit";
import { testimonialInputSchema } from "#lib/schemas/content.js";
import { requireAdmin, requireStaff } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import {
  deleteTestimonialById,
  findAllTestimonialsAdmin,
  findPublishedTestimonials,
  findTestimonialById,
  insertTestimonial,
  updateTestimonialById
} from "#lib/server/repositories/content.js";
import { sanitizeRichHtml } from "#lib/server/sanitize.js";
import { recordAuditLog } from "#lib/server/services/audit.js";
import { isPgForeignKeyViolation } from "#lib/server/services/catalog-helpers.js";

export function listPublishedTestimonials(options?: { featuredOnly?: boolean; limit?: number }) {
  return findPublishedTestimonials(options);
}

export function listTestimonialsAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findAllTestimonialsAdmin();
}

export async function getTestimonialAdmin(locals: App.Locals, id: string) {
  requireStaff(locals);
  const testimonial = await findTestimonialById(id);
  if (!testimonial) error(404, "Testimonial not found");
  return testimonial;
}

export async function createTestimonial(locals: App.Locals, rawInput: unknown) {
  requireStaff(locals);
  const input = testimonialInputSchema.parse(rawInput);

  try {
    return await insertTestimonial({
      patientName: input.patientName,
      patientCountry: input.patientCountry,
      hospitalId: input.hospitalId,
      doctorId: input.doctorId,
      treatmentId: input.treatmentId,
      quote: input.quote,
      storyJson: input.storyJson,
      storyHtml: sanitizeRichHtml(input.storyHtml),
      isFeatured: input.isFeatured,
      isPublished: input.isPublished
    });
  } catch (err) {
    if (isPgForeignKeyViolation(err)) {
      error(400, "Invalid hospital, doctor, or treatment selected.");
    }
    throw err;
  }
}

export async function updateTestimonial(locals: App.Locals, id: string, rawInput: unknown) {
  requireStaff(locals);
  const input = testimonialInputSchema.parse(rawInput);

  try {
    const updated = await updateTestimonialById(id, {
      patientName: input.patientName,
      patientCountry: input.patientCountry,
      hospitalId: input.hospitalId,
      doctorId: input.doctorId,
      treatmentId: input.treatmentId,
      quote: input.quote,
      storyJson: input.storyJson,
      storyHtml: sanitizeRichHtml(input.storyHtml),
      isFeatured: input.isFeatured,
      isPublished: input.isPublished
    });
    if (!updated) error(404, "Testimonial not found");
    return updated;
  } catch (err) {
    if (isPgForeignKeyViolation(err)) {
      error(400, "Invalid hospital, doctor, or treatment selected.");
    }
    throw err;
  }
}

export async function deleteTestimonial(locals: App.Locals, id: string, ipAddress?: string | null) {
  const actor = requireAdmin(locals);

  await db.transaction(async (tx) => {
    const deleted = await deleteTestimonialById(id, tx);
    if (!deleted) error(404, "Testimonial not found");

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: "content.delete",
        entityType: "testimonial",
        entityId: id,
        ipAddress: ipAddress ?? null
      },
      tx
    );
  });
}
