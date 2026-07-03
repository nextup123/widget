const express = require('express');
const path = require('path');

const ros = require('./ros2');

async function main() {
    await ros.initRos();

    const app = express();

    app.use(express.json());
    app.use(express.static(path.join(__dirname, 'public')));

    app.post('/set-mode', async (req, res) => {
        const { mode } = req.body;
        console.log("")
        const value = mode === 'auto' ? 800 : 400;

        try {
            const response = await ros.setMode(value);

            res.json({
                success: response.success,
                message: response.sdo_return_message
            });
        } catch (err) {
            console.error(err);   // <-- THIS IS IMPORTANT

            res.status(500).json({
                success: false,
                message: err.message
            });
        }
    });

    const server = app.listen(3011, () => {
        console.log('Server running on http://localhost:3011');
    });

    process.on('SIGINT', () => {
        console.log('\nReceived SIGINT');

        server.close(() => {
            console.log('HTTP server closed');

            ros.shutdown();

            process.exit(0);
        });
    });
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});