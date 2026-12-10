"use server";

import { ALLOWED_TAGS } from "../../constants/tags.js";

export async function getAutoTag(text: string): Promise<string | null> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0,
      max_tokens: 20,
      messages: [
        {
          role: "system",
          content: `Tu classes des réclamations clients bancaires. Réponds uniquement par une catégorie, recopiée exactement depuis cette liste :\n${ALLOWED_TAGS.join("\n")}`,
        },
        { role: "user", content: text },
      ],
    }),
  });

  if (!response.ok) {
    console.error("Erreur API OpenAI:", await response.text());
    return null;
  }

  const data = await response.json();
  const answer = data.choices?.[0]?.message?.content?.trim() ?? "";
  return ALLOWED_TAGS.find((t) => t.toLowerCase() === answer.toLowerCase()) ?? "Other financial services";
}
