// api/football-stats.js
export default async function handler(req, res) {
    // Lấy thông tin trận đấu từ query string (ví dụ: ?home=Man%20City&away=Arsenal)
    const { home, away } = req.query;
    if (!home || !away) {
        return res.status(400).json({ error: 'Missing team names' });
    }

    const API_KEY = process.env.FOOTBALL_CHARTS_KEY; // Key được lưu trong biến môi trường Vercel
    // Endpoint tìm kiếm trận đấu (cần điều chỉnh linh hoạt tùy theo cấu trúc API thực tế)
    const searchUrl = `https://footballcharts-backend.onrender.com/api/v1/matches/?home=${encodeURIComponent(home)}&away=${encodeURIComponent(away)}`;

    try {
        const response = await fetch(searchUrl, {
            headers: {
                'Authorization': `Bearer ${API_KEY}` // Xác thực bằng Bearer token[reference:6]
            }
        });
        const data = await response.json();

        // Giả sử API trả về một mảng các trận đấu, chúng ta lấy trận đầu tiên
        // và trích xuất xG của đội nhà và đội khách.
        // Cấu trúc JSON thực tế có thể khác, bạn cần kiểm tra tài liệu API.
        if (data && data.length > 0) {
            const match = data[0];
            // Ví dụ: match.stats.home.xg và match.stats.away.xg
            res.status(200).json({
                homeXG: match.stats?.home?.xg || null,
                awayXG: match.stats?.away?.xg || null
            });
        } else {
            res.status(404).json({ error: 'Match not found' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch data' });
    }
}
