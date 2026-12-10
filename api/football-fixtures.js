export default async function handler(req, res) {
    const apiKey = process.env.FOOTBALL_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'Chưa cấu hình FOOTBALL_API_KEY trên Vercel' });
    }

    // Lấy ngày hiện tại theo giờ Việt Nam (Asia/Ho_Chi_Minh)
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
    
    // Lấy giải đấu từ query (mặc định là Ngoại hạng Anh - ID 39)
    const leagueId = req.query.league || '39'; 

    // Gọi API-Football để lấy các trận đấu trong ngày
    const apiUrl = `https://v3.football.api-sports.io/fixtures?date=${today}&league=${leagueId}&season=2024&timezone=Asia/Ho_Chi_Minh`;

    try {
        const response = await fetch(apiUrl, {
            headers: {
                'x-apisports-key': apiKey
            }
        });
        const data = await response.json();

        // Trả về danh sách các trận đấu
        res.status(200).json(data.response || []);
    } catch (error) {
        console.error('Lỗi lấy lịch thi đấu:', error);
        res.status(500).json({ error: 'Không thể lấy dữ liệu lịch thi đấu' });
    }
}
