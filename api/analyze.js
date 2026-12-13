export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metodo non consentito' });
  }

  const { text } = req.body || {};
  if (!text || typeof text !== 'string' || text.length > 4000) {
    return res.status(400).json({ error: 'Testo non valido o troppo lungo' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Chiave API non configurata sul server' });
  }

  try {
    const prompt = `Sei un esperto italiano di sicurezza digitale per famiglie. Analizza il seguente messaggio o link sospetto e rispondi SOLO in formato JSON valido con chiavi: "risk" ("ALTO", "MEDIO" o "BASSO"), "title" (titolo breve e chiaro), "reasons" (array di massimo 3 campanelli d'allarme spiegati in modo semplice), "advice" (consiglio pratico immediato). Messaggio da analizzare: "${text.replace(/"/g, '\\"')}"`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      }
    );

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    return res.status(200).json(JSON.parse(rawText));
  } catch (err) {
    return res.status(500).json({ error: 'Errore durante analisi AI' });
  }
}
