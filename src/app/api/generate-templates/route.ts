import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    businessName,
    ownerName,
    city,
    customTradeLabel,
    customTradeDescription,
    rating,
    reviewCount,
    reviewSnippet,
    reviewAuthor,
  } = body;

  if (!businessName || !ownerName || !customTradeLabel) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const firstName = ownerName.split(" ")[0];
  const cityName = city || "our local community";

  const googleContext = rating
    ? `The business has a ${rating}-star Google rating with ${reviewCount || "many"} reviews.${reviewSnippet ? ` A customer named ${reviewAuthor || "a customer"} said: "${reviewSnippet}"` : ""} Use this social proof naturally in the templates where it fits.`
    : "No Google review data is available — don't reference ratings or reviews.";

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 3000,
      messages: [
        {
          role: "user",
          content: `You are a communication expert for small businesses. Generate personalized communication templates for this business:

Business: ${businessName}
Owner's first name: ${firstName}
Industry/Trade: ${customTradeLabel} (${customTradeDescription})
City: ${cityName}
${googleContext}

Generate a JSON object with these exact 10 fields. Each should be a natural, warm, professional message tailored specifically to a "${customTradeLabel}" business. DO NOT write generic service-business templates — make every message feel like it was written BY someone in this specific industry FOR their specific customers. Use industry-appropriate language and scenarios.

1. "voicemailScript" — Professional voicemail greeting. Mention the business name, what they do specifically, and how to reach them. ~3-4 sentences.

2. "afterHoursAutoReply" — After-hours text auto-reply. Friendly, lets customer know when they'll hear back. Signed by ${firstName}. ~2-3 sentences.

3. "onHoldMessage" — On-hold message for callers. Mention something interesting about the business or a fun fact relevant to their industry. ~2-3 sentences.

4. "newCustomerIntake" — First message to a new lead. Ask 3-4 questions specific to THIS industry (not generic "what service do you need" — think about what this specific business would actually need to know). Use numbered list.

5. "quoteFollowUpDay1" — Day 1 follow-up after sending a quote/estimate. Friendly check-in. ~2-3 sentences.

6. "quoteFollowUpDay3" — Day 3 follow-up. Offer flexibility, address common hesitations specific to this industry. ~2-3 sentences.

7. "quoteFollowUpDay7" — Day 7 final follow-up. Graceful, no-pressure last touch. ~2-3 sentences.

8. "reviewRequestTemplate" — Ask for a Google review after service. Reference the specific experience they likely had. Include placeholder [Your Google Review Link]. ~2-3 sentences.

9. "seasonalCheckIn" — Seasonal/periodic check-in with past customers. Reference a specific seasonal touchpoint relevant to this industry. ~2-3 sentences.

10. "referralAskTemplate" — Ask for referrals from happy customers. Keep it natural and specific to the industry. ~2-3 sentences.

Use [Customer Name] as placeholder for the customer's name in all templates. Sign messages with "— ${firstName}" where appropriate.

Return ONLY the JSON object, no other text.`,
        },
      ],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(text);
    } catch {
      return NextResponse.json({ error: "Invalid response from model" }, { status: 502 });
    }

    const requiredFields = [
      "voicemailScript", "afterHoursAutoReply", "onHoldMessage", "newCustomerIntake",
      "quoteFollowUpDay1", "quoteFollowUpDay3", "quoteFollowUpDay7",
      "reviewRequestTemplate", "seasonalCheckIn", "referralAskTemplate",
    ];

    for (const field of requiredFields) {
      if (!parsed[field]) {
        throw new Error(`Missing field: ${field}`);
      }
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Template generation error:", err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
