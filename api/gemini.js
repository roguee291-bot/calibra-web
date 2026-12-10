// File này chạy trên máy chủ của Vercel, người dùng không thể xem được
export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { prompt } = req.body;
    // Lấy API Key từ biến môi trường (sẽ cài đặt ở Bước 2)
    const apiKey = process.env.GEMINI_API_KEY; 
    
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();
        
        if (data.candidates && data.candidates.length > 0) {
            res.status(200).json({ text: data.candidates[0].content.parts[0].text });
        } else {
            res.status(500).json({ error: 'Không có phản hồi từ AI' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Lỗi kết nối đến Gemini' });
    }
}
