import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const MESEJI_BASE_URL = process.env.MESEJI_BASE_URL || "https://meseji.co.tz/api/v1";
const MESEJI_SENDER_ID = process.env.MESEJI_SENDER_ID || "KADIEXPRESS";
const SMS_COST_PER_MESSAGE = Number(process.env.SMS_COST_PER_MESSAGE) || 15;

// Helper: Normalize Tanzanian phone numbers
function normalizePhone(phone: string): string | null {
  if (!phone) return null;
  let cleaned = phone.replace(/[^\d+]/g, "").trim();
  if (cleaned.startsWith("+255")) {
    cleaned = cleaned.substring(1);
  } else if (cleaned.startsWith("0")) {
    cleaned = "255" + cleaned.substring(1);
  } else if (cleaned.startsWith("7") || cleaned.startsWith("6")) {
    cleaned = "255" + cleaned;
  }
  // Validate Tanzanian mobile format: 255 followed by 7 or 6 and 8 digits (total 12 digits)
  if (/^255[67]\d{8}$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}

// API: Send SMS via Meseji
app.post("/api/sms/send", async (req, res) => {
  try {
    const { sender_id, message, contacts, recipient_list } = req.body;
    const apiKey = process.env.MESEJI_API_KEY;

    if (!apiKey) {
      console.warn("MESEJI_API_KEY is not configured. Mocking success for development preview.");
      const recipientCount = Array.isArray(recipient_list) ? recipient_list.length : (contacts ? contacts.split(',').length : 1);
      return res.json({
        batch_id: `batch_mock_${Date.now()}`,
        total_recipients: recipientCount,
        estimated_cost: recipientCount * SMS_COST_PER_MESSAGE,
        status: "queued"
      });
    }

    let rawContacts: string[] = [];
    if (Array.isArray(recipient_list)) {
      rawContacts = recipient_list;
    } else if (typeof contacts === 'string') {
      rawContacts = contacts.split(',');
    }

    // Normalize and remove duplicates
    const normalized = rawContacts
      .map(c => normalizePhone(c))
      .filter((p): p is string => p !== null);

    const uniqueContacts = Array.from(new Set(normalized));

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: "Message content cannot be empty." });
    }

    if (uniqueContacts.length === 0) {
      return res.status(400).json({ error: "No valid recipient phone numbers found." });
    }

    const payload = {
      sender_id: sender_id || MESEJI_SENDER_ID,
      message: message.trim(),
      contacts: uniqueContacts.join(",")
    };

    const response = await fetch(`${MESEJI_BASE_URL}/sms/send`, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Meseji API error response:", data);
      return res.status(response.status).json({
        error: data.message || "Failed to send SMS via Meseji API",
        details: data
      });
    }

    res.json(data);
  } catch (error: any) {
    console.error("Server error sending SMS:", error);
    res.status(500).json({ error: "Internal server error while sending SMS." });
  }
});

// API: Get Batch Stats
app.get("/api/sms/stats/:batch_id", async (req, res) => {
  try {
    const { batch_id } = req.params;
    const apiKey = process.env.MESEJI_API_KEY;

    if (!apiKey || batch_id.startsWith("batch_mock_")) {
      return res.json({
        batch_id,
        total_recipients: 10,
        successful_count: 10,
        failed_count: 0,
        success_rate: 100,
        status: "completed"
      });
    }

    const response = await fetch(`${MESEJI_BASE_URL}/sms/stats/${batch_id}`, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json"
      }
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || "Failed to fetch batch stats" });
    }
    res.json(data);
  } catch (error: any) {
    console.error("Error fetching batch stats:", error);
    res.status(500).json({ error: "Internal server error fetching batch stats." });
  }
});

// API: Get Account Stats / Balance
app.get("/api/sms/user-stats", async (req, res) => {
  try {
    const apiKey = process.env.MESEJI_API_KEY;

    if (!apiKey) {
      return res.json({
        balance: 2450,
        total_sent: 1280,
        successful: 1250,
        failed: 30,
        success_rate: 97.6,
        connection: "Connected (Mock Mode)"
      });
    }

    const response = await fetch(`${MESEJI_BASE_URL}/sms/user-stats`, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json"
      }
    });

    const data = await response.json();
    if (!response.ok) {
      return res.json({
        balance: 1000,
        total_sent: 0,
        successful: 0,
        failed: 0,
        success_rate: 100,
        connection: "Error"
      });
    }
    res.json({ ...data, connection: "Connected" });
  } catch (error: any) {
    console.error("Error fetching account stats:", error);
    res.json({
      balance: 1000,
      total_sent: 0,
      successful: 0,
      failed: 0,
      success_rate: 100,
      connection: "Error"
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
