/**
 * Cloudflare Worker — Assistant IA pour Répar'Ensemble
 * Reçoit { category, brand, description } en POST et renvoie { questions: [...] }.
 * Variable secrète requise dans Cloudflare > Settings > Variables and Secrets :
 *   - GEMINI_API_KEY (ta clé API Google AI Studio)
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*", // Remplace "*" par "https://tonpseudo.github.io" une fois en ligne
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS_HEADERS });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Méthode non autorisée" }), {
        status: 405,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    try {
      const { category = "Autre", brand = "", description = "" } = await request.json();

      if (!env.GEMINI_API_KEY) {
        return new Response(JSON.stringify({ error: "GEMINI_API_KEY manquante côté Worker" }), {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        });
      }

      const prompt = `Tu es un assistant pour le forum d'entraide Répar'Ensemble.
L'utilisateur veut publier une annonce de panne mais sa description est trop vague.
Catégorie : ${category}
Marque / Modèle : ${brand || "Non précisé"}
Description actuelle : ${description || "Vide"}

Pose exactement 3 questions très courtes, concrètes et faciles à comprendre pour aider la communauté à diagnostiquer la panne.
Ne donne pas encore de solution.
Réponds UNIQUEMENT avec un objet JSON valide de cette forme :
{"questions": ["Question 1 ?", "Question 2 ?", "Question 3 ?"]}`;

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!geminiRes.ok) {
        const errText = await geminiRes.text();
        return new Response(JSON.stringify({ error: "Erreur API Gemini", details: errText }), {
          status: 502,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        });
      }

      const data = await geminiRes.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      const parsed = JSON.parse(rawText);
      const questions = Array.isArray(parsed.questions) ? parsed.questions.slice(0, 3) : [];

      return new Response(JSON.stringify({ questions }), {
        status: 200,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: "Requête invalide", details: String(err) }), {
        status: 400,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }
  },
};
