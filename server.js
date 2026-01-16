require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const axios = require('axios');
const cron = require('node-cron');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function fetchPrice(ticker) {
    try {
        const res = await axios.get(`https://finnhub.io/api/v1/quote`, {
            params: { symbol: ticker, token: process.env.FINNHUB_API_KEY }
        });
        return res.data.c;
    } catch (err) {
        console.error(`Error fetching ${ticker}:`, err.message);
        return null;
    }
}

app.post('/api/transaction', async (req, res) => {
    const { userId, ticker, shares, price, type } = req.body;
    try {
        const spyPrice = await fetchPrice('SPY');
        if (!spyPrice) return res.status(500).json({ error: "Market data unavailable" });

        const client = await pool.connect();
        const result = await client.query(`
      INSERT INTO transactions 
      (user_id, ticker, type, shares, price_per_share, benchmark_price_at_transaction)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;
    `, [userId, ticker, type, shares, price, spyPrice]);
        client.release();

        res.json({ success: true, data: result.rows[0], benchmark: spyPrice });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

// Snapshot Engine
async function runSnapshot() {
    console.log("📸 Snapshot running...");
    const client = await pool.connect();
    try {
        const userId = 1;
        const trades = (await client.query('SELECT * FROM transactions WHERE user_id = $1', [userId])).rows;
        if (trades.length === 0) return;

        const uniqueTickers = [...new Set(trades.map(t => t.ticker))];
        if (!uniqueTickers.includes('SPY')) uniqueTickers.push('SPY');

        const marketData = {};
        for (const ticker of uniqueTickers) {
            const price = await fetchPrice(ticker);
            if (price) marketData[ticker] = price;
            await new Promise(r => setTimeout(r, 1000));
        }

        let myValue = 0;
        let spyValue = 0;

        for (const trade of trades) {
            const currentPrice = marketData[trade.ticker] || 0;
            const currentSpy = marketData['SPY'] || 0;

            myValue += (trade.shares * currentPrice);
            const spySharesOwned = (trade.shares * trade.price_per_share) / trade.benchmark_price_at_transaction;
            spyValue += (spySharesOwned * currentSpy);
        }

        await client.query(`
      INSERT INTO history_log (user_id, snapshot_date, total_portfolio_value, total_benchmark_value)
      VALUES ($1, NOW(), $2, $3)
    `, [userId, myValue, spyValue]);
        console.log(`✅ Snapshot Saved: $${myValue.toFixed(2)} vs SPY $${spyValue.toFixed(2)}`);
    } catch (err) {
        console.error(err);
    } finally {
        client.release();
    }
}

cron.schedule('* * * * *', runSnapshot);

app.listen(process.env.PORT, () => {
    console.log(`🚀 Server running on port ${process.env.PORT}`);
});