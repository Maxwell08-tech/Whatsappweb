const express = require("express");
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } = require("@whiskeysockets/baileys");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let sock;

app.post("/pair", async (req, res) => {
    const number = req.body.number;

    if (!number) {
        return res.json({ error: "Enter phone number with country code" });
    }

    const { state, saveCreds } = await useMultiFileAuthState("./sessions");
    const { version } = await fetchLatestBaileysVersion();

    sock = makeWASocket({
        auth: state,
        version
    });

    sock.ev.on("creds.update", saveCreds);

    try {
        const code = await sock.requestPairingCode(number);
        res.json({ code });
    } catch (err) {
        res.json({ error: "Failed to generate pairing code" });
    }
});

app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port " + PORT));
