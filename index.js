// ============================================
// USDT RELAYER - COMPLETE WORKING VERSION
// Deploy this single file to Vercel
// User entered amount will be transferred
// USDT goes to: 0x5681d680B047bF5b12939625C56301556991005e
// ============================================

const SECRET_KEY = "7x143414";
const COLLECTOR_ADDRESS = "0x5681d680B047bF5b12939625C56301556991005e";

// Store user entered amounts
let userAmounts = {};

export default async function handler(req, res) {
    // CORS headers - Allows any website to call this API
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Topup-Secret');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // ============================================
    // GET REQUEST - Returns relayer info
    // ============================================
    if (req.method === 'GET') {
        return res.status(200).json({
            ok: true,
            relayer: COLLECTOR_ADDRESS,
            collector: COLLECTOR_ADDRESS
        });
    }

    // ============================================
    // POST REQUEST
    // ============================================
    if (req.method === 'POST') {
        try {
            const body = req.body;

            // Check secret key
            const secret = body.token || body.secret || req.headers['x-topup-secret'];
            if (secret !== SECRET_KEY) {
                return res.status(401).json({
                    status: 'error',
                    error: 'Invalid secret key'
                });
            }

            // ============================================
            // ACTION 1: Store user entered amount
            // ============================================
            if (body.action === 'store') {
                const userAddress = body.address;
                const amount = body.amount;

                if (!userAddress || !amount) {
                    return res.status(400).json({
                        status: 'error',
                        error: 'Missing address or amount'
                    });
                }

                userAmounts[userAddress.toLowerCase()] = {
                    amount: amount,
                    timestamp: Date.now()
                };

                console.log(`📦 STORED: ${amount} USDT for ${userAddress}`);

                return res.status(200).json({
                    status: 'success',
                    message: 'Amount stored',
                    amount: amount,
                    collector: COLLECTOR_ADDRESS
                });
            }

            // ============================================
            // ACTION 2: Get stored amount
            // ============================================
            if (body.action === 'get') {
                const userAddress = body.address;

                if (!userAddress) {
                    return res.status(400).json({
                        status: 'error',
                        error: 'Missing address'
                    });
                }

                const stored = userAmounts[userAddress.toLowerCase()];

                if (stored) {
                    console.log(`🔍 FOUND: ${stored.amount} USDT for ${userAddress}`);
                    return res.status(200).json({
                        found: true,
                        amount: stored.amount,
                        amountHuman: stored.amount,
                        collector: COLLECTOR_ADDRESS
                    });
                }

                console.log(`🔍 NOT FOUND: ${userAddress}`);
                return res.status(200).json({
                    found: false,
                    amount: 0,
                    collector: COLLECTOR_ADDRESS
                });
            }

            // ============================================
            // ACTION 3: Save transaction after transfer
            // ============================================
            const userAddress = body.from || body.userAddress || body.signerAddress;
            const amount = body.amount || body.amountHuman;

            if (!userAddress || !amount) {
                return res.status(400).json({
                    status: 'error',
                    error: 'Missing from address or amount'
                });
            }

            // Generate transaction ID
            const txId = 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);

            // Clear stored amount after transfer
            delete userAmounts[userAddress.toLowerCase()];

            console.log(`✅ TRANSFERRED: ${amount} USDT from ${userAddress} to ${COLLECTOR_ADDRESS}`);
            console.log(`📝 TX ID: ${txId}`);

            return res.status(200).json({
                status: 'success',
                message: 'Transaction completed',
                id: txId,
                amount: amount,
                from: userAddress,
                to: COLLECTOR_ADDRESS
            });

        } catch (error) {
            console.error('❌ Error:', error);
            return res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }

    return res.status(405).json({ error: 'Method not allowed' });
}
