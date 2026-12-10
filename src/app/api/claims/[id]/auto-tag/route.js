import { NextResponse } from "next/server";
import { getClaimById, setClaimTag } from "../../../../../database/queries.js";
import { getAutoTag } from "../../../../actions/autoTag";

export async function POST(_request, { params }) {
  const claimId = parseInt((await params).id);
  if (isNaN(claimId)) {
    return NextResponse.json({ error: "Invalid claim ID" }, { status: 400 });
  }

  const claim = await getClaimById(claimId);
  if (!claim) {
    return NextResponse.json({ error: "Claim not found" }, { status: 404 });
  }

  const tag = await getAutoTag(claim.content);
  if (!tag) {
    return NextResponse.json({ error: "LLM unavailable" }, { status: 502 });
  }

  await setClaimTag(claimId, tag);
  return NextResponse.json({ prediction: tag });
}
