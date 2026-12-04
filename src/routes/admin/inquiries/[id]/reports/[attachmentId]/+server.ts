import { redirect } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { getInquiryAttachmentDownloadUrl } from "#lib/server/services/inquiries.js";

export const GET: RequestHandler = async ({ locals, params, getClientAddress }) => {
  const signedUrl = await getInquiryAttachmentDownloadUrl(
    locals,
    params.id,
    params.attachmentId,
    getClientAddress()
  );

  redirect(302, signedUrl);
};
