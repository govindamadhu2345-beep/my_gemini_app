export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'Vercel లో API Key యాడ్ చేయలేదు మామా!' });
    }

    try {
        const { prompt } = req.body;

        // ఎక్స్‌ట్రా ప్యాకేజీలు లేకుండా డైరెక్ట్‌గా గూగుల్ API కి రిక్వెస్ట్ పంపడం
        const response = await fetch(`https://googleapis.com{apiKey}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();
        
        if (data.candidates && data.candidates[0].content.parts[0].text) {
            return res.status(200).json({ text: data.candidates[0].content.parts[0].text });
        } else {
            return res.status(500).json({ error: 'Gemini నుండి రెస్పాన్స్ రాలేదు మామా!' });
        }

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
