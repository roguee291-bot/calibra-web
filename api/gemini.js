export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { prompt } = req.body;
    const apiKey = process.env.GEMINI_API_KEY; 
    
    if (!apiKey) {
        return res.status(500).json({ error: 'Lỗi: Chưa cấu hình GEMINI_API_KEY trên Vercel' });
    }

    // Danh sách các model ưu tiên (thử từ mới đến cũ để đảm bảo luôn chạy được)
    const models = ["gemini-1.5-flash-latest", "gemini-1.5-flash", "gemini-1.5-pro"];
    let lastError = "";

    for (const model of models) {
        try {
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            });

            const data = await response.json();
            
            if (response.ok && data.candidates && data.candidates.length > 0) {
                // Nếu thành công, trả về kết quả luôn
                return res.status(200).json({ text: data.candidates[0].content.parts[0].text });
            } else {
                // Lưu lại lỗi để báo ra nếu tất cả model đều thất bại
                lastError = data.error?.message || "Lỗi không xác định từ Google";
            }
        } catch (error) {
            lastError = error.message;
        }
    }

    // Nếu chạy qua hết vòng lặp mà không return được, nghĩa là đã lỗi toàn tập
    console.error("Lỗi hệ thống Gemini:", lastError);
    res.status(500).json({ error: "Google API từ chối: " + lastError });
}
