export const formatBDPhone = (raw) => {
  if (!raw) return null;
  let num = String(raw).replace(/[\s\-()]/g, "");
  if (num.startsWith("+880")) return num;
  if (num.startsWith("880")) return "+" + num;
  if (num.startsWith("01") && num.length === 11) return "+88" + num;
  return num.startsWith("+") ? num : "+" + num;
};

export const sendTaskSMS = async (users, message) => {
  const url = process.env.TRACCAR_SMS_URL;
  const token = process.env.TRACCAR_SMS_TOKEN;

  const recipients = (users || [])
    .map((u) => ({ name: u.name, phone: formatBDPhone(u.phone) }))
    .filter((u) => u.phone && u.phone.length >= 11);

  if (recipients.length === 0) {
    console.log("[SMS] No valid student phone numbers found for this task.");
    return;
  }

  for (const r of recipients) {
    console.log(`[SMS] Sending to ${r.name} (${r.phone}): "${message}"`);
    if (!url || url.includes("192.168.X.X")) {
      console.log("[SMS] Tip: Set TRACCAR_SMS_URL & TRACCAR_SMS_TOKEN in server/.env to deliver to real phone.");
      continue;
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: token } : {}),
        },
        body: JSON.stringify({ to: r.phone, message }),
      });

      if (response.ok) {
        console.log(`[SMS] Delivered successfully to ${r.name} (${r.phone})`);
      } else {
        const errText = await response.text();
        console.error(`[SMS] Failed for ${r.phone}:`, errText);
      }
    } catch (err) {
      console.error(`[SMS] Gateway connection error for ${r.phone}:`, err.message);
    }
  }
};
