import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  const { description } = await request.json();
  if (!description || typeof description !== "string" || description.trim().length < 2) {
    return NextResponse.json({ error: "description required" }, { status: 400 });
  }

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      messages: [
        {
          role: "user",
          content: `You are helping generate context for a service business communication toolkit. Given this business/trade description, return a JSON object with exactly these 4 fields:

- "label": A clean, short professional title for this trade (e.g. "Pool Cleaning Technician", "Mobile Dog Groomer"). 2-4 words max.
- "services": A brief phrase describing their core services (e.g. "pool cleaning, maintenance, and chemical balancing"). Keep it under 15 words.
- "emergency": A phrase describing urgent scenarios customers might face (e.g. "green pool water, pump failures, or chemical imbalances"). Keep it under 15 words.
- "seasonal": A seasonal service touchpoint they could offer (e.g. "pre-summer pool opening and equipment check"). Keep it under 10 words.
- "customerScenario": An object with these fields:
  - "customerName": A realistic first name for a potential customer
  - "serviceRequest": A realistic message from a customer reaching out to this business for the first time (1-2 sentences, conversational tone, mentioning a specific need). Example: "Hi! I've been wanting to bring my kids to a cat cafe. Do you take reservations for this weekend?"
  - "followUpProject": A short phrase describing what they'd be following up about (e.g. "weekend reservation", "cat adoption inquiry")

Business description: "${description.trim()}"

Return ONLY the JSON object, no other text.`,
        },
      ],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON response from model");
    }

    if (!parsed.label || !parsed.services || !parsed.emergency || !parsed.seasonal) {
      throw new Error("Missing fields in response");
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Trade context generation error:", err);
    // Fallback: use the description as-is
    return NextResponse.json({
      label: description.trim(),
      services: `${description.trim().toLowerCase()} services`,
      emergency: "urgent service requests",
      seasonal: "seasonal maintenance check-in",
    });
  }
}
