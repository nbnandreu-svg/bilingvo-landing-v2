type LeadPayload = {
  kind?: string;
  name?: string;
  organization?: string;
  contact?: string;
  scenario?: string;
  languages?: string;
  date?: string;
  details?: string;
};

function readField(value: unknown, max = 400) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  let payload: LeadPayload;
  try {
    payload = (await request.json()) as LeadPayload;
  } catch {
    return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const lead = {
    kind: readField(payload.kind, 40) || "demo",
    name: readField(payload.name, 120),
    organization: readField(payload.organization, 180),
    contact: readField(payload.contact, 180),
    scenario: readField(payload.scenario, 80),
    languages: readField(payload.languages, 180),
    date: readField(payload.date, 40),
    details: readField(payload.details, 1200),
    receivedAt: new Date().toISOString(),
  };

  if (!lead.name || !lead.organization || !lead.contact || !lead.scenario || !lead.languages) {
    return Response.json({ error: "Заполните обязательные поля" }, { status: 400 });
  }

  const webhook = process.env.LEADS_WEBHOOK?.trim();
  if (webhook) {
    try {
      const response = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });
      if (!response.ok) {
        return Response.json({ ok: false, delivered: false }, { status: 502 });
      }
      return Response.json({ ok: true, delivered: true });
    } catch {
      return Response.json({ ok: false, delivered: false }, { status: 502 });
    }
  }

  console.info("bilingvo-lead", lead);
  return Response.json({ ok: true, delivered: false });
}
