import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  const { currentTemplate, suggestion, templateType, businessName } = await request.json();

  if (!currentTemplate || !suggestion) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content: `You are editing a business communication template for "${businessName || "a small business"}". The template type is: ${templateType || "business communication"}.

Current template:
"""
${currentTemplate}
"""

The business owner wants this change: "${suggestion}"

Rewrite the template incorporating their feedback. Keep the same general structure and purpose, but apply their suggestion. Keep [Customer Name] and other placeholders intact. Keep it professional and warm.

Return ONLY the rewritten template text, no quotes, no explanation, no prefix.`,
        },
      ],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    if (!text.trim()) {
      return NextResponse.json({ error: "Empty response from model" }, { status: 502 });
    }
    return NextResponse.json({ template: text.trim() });
  } catch (err) {
    console.error("Template refinement error:", err);
    return NextResponse.json({ error: "Refinement failed" }, { status: 500 });
  }
}
