export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ reply: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ reply: 'Error: Vercel lo GEMINI_API_KEY add cheyaledu!' });
  }

  try {
    const { prompt, image } = req.body;
    const parts = [{ text: prompt || 'Explain this clearly.' }];

    if (image) {
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: image
        }
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(200).json({
        reply: `API Error: ${data.error?.message || JSON.stringify(data)}`
      });
    }

    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (replyText) {
      return res.status(200).json({ reply: replyText, text: replyText });
    } else {
      return res.status(200).json({ reply: 'Error: Gemini nundi empty reply vachindi.' });
    }
  } catch (err) {
    return res.status(200).json({ reply: `Server Error: ${err.message}` });
  }
                                  }
