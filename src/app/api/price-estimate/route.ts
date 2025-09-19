import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/** ---------- Fallback helper (same as model-price) ---------- */
const MODEL_CANDIDATES = ["gpt-5-mini", "gpt-5", "gpt-5-nano"] as const;

type APIErrorLike = {
  status?: number;
  code?: number | string;
  error?: { type?: string };
  message?: string;
};

function parseAPIError(err: unknown): { code?: number | string; msg: string } {
  const e = (err ?? {}) as APIErrorLike;
  return {
    code: e.status ?? e.code ?? e.error?.type,
    msg: typeof e.message === "string" ? e.message : String(err),
  };
}

async function createCompletionWithFallback(args: {
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[];
  temperature?: number;
}) {
  let lastErr: unknown = null;

  for (const model of MODEL_CANDIDATES) {
    try {
      const isGpt5Family = /^gpt-5\b/.test(model);
      const params: OpenAI.Chat.Completions.ChatCompletionCreateParams = {
        model,
        messages: args.messages,
        ...(isGpt5Family ? {} : { temperature: args.temperature ?? 0 }),
      };
      const start = Date.now();
      const completion = await openai.chat.completions.create(params);
      if (process.env.NODE_ENV !== "production") {
        console.log(
          `[PRICE-ESTIMATE] Model used: ${model}${
            isGpt5Family ? " (temp omitted)" : ""
          } in ${Date.now() - start}ms`
        );
      }
      return completion;
    } catch (err) {
      const { code, msg } = parseAPIError(err);
      const retriable =
        code === 429 ||
        code === 500 ||
        code === 503 ||
        /model_not_found|unsupported|NotFound/i.test(String(code)) ||
        /Unsupported value.*temperature/i.test(msg);
      console.warn(`[PRICE-ESTIMATE] ${String(model)} failed`, { code, msg });
      if (!retriable) throw err;
      lastErr = err;
    }
  }
  throw lastErr ?? new Error("All model fallbacks failed");
}
/** ----------------------------------------------------------- */

export async function POST(req: NextRequest) {
  try {
    console.log("[PRICE-ESTIMATE] Incoming request...");
    console.log(
      "[PRICE-ESTIMATE] API Key present?",
      !!process.env.OPENAI_API_KEY
    );
    const body = await req.json().catch((err) => {
      console.error("[PRICE-ESTIMATE] Failed to parse JSON body:", err);
      throw err;
    });

    console.log("[PRICE-ESTIMATE] Parsed body:", body);
    const {
      hsn,
      tsn,
      km,
      /* ⬇️  NEW: string IDs from the form (e.g., "B1", "M5", "T12") */
      makeId,
      modelId,
      typeId,

      /* existing optional labels (nice-to-have for the prompt) */
      make,
      model,
      type,

      // other HSN-mode extras unchanged …
      brand,
      count,
      modelYear,
      manufacturer,
      fuelCode,
      powerKw,
      engineCc,
      axles,
      drivenAxles,
      seats,
      maxWeight,
      registrationDate,
      tsnAssignmentDate,
      vehicleClass,

      // ✅ NEW
      variant,
    } = body as Record<string, unknown>;

    // Normalize year (always a number for DB/downstream APIs)
    const numericYear = /^\d{4}$/.test((modelYear as string) || "")
      ? parseInt(modelYear as string, 10)
      : 0;

    // Validate year (optional field)
    let cleanYear = "";
    if (typeof modelYear === "string" && /^\d{4}$/.test(modelYear)) {
      const yearNum = parseInt(modelYear, 10);
      const currentYear = new Date().getFullYear();
      if (yearNum >= 1970 && yearNum <= currentYear + 1) {
        cleanYear = modelYear;
      }
    }

    // ✅ Sanitize variant (optional)
    const rawVariant = typeof variant === "string" ? variant.trim() : "";
    const cleanVariant =
      rawVariant &&
      rawVariant.length <= 48 &&
      /^[\p{L}\p{N}\s+\-\/.&]+$/u.test(rawVariant)
        ? rawVariant
        : "";

    let prompt = "";
    const isHSNMode = hsn && tsn && km;
    /* ⬇️  switch to ID-based detection */
    const isModelMode =
      typeof makeId === "string" &&
      typeof modelId === "string" &&
      typeof typeId === "string" &&
      typeof km === "string" &&
      /^\d+$/.test(km.trim());

    /* ─────────────── Prompt construction ─────────────── */
    if (isHSNMode) {
      console.log("[PRICE-ESTIMATE] Detected HSN mode");
      if (
        typeof hsn !== "string" ||
        typeof tsn !== "string" ||
        typeof km !== "string" ||
        !/^\d+$/.test(km.trim())
      ) {
        console.warn("[PRICE-ESTIMATE] Invalid HSN/TSN/km input");
        return NextResponse.json(
          { error: "Ungültige Eingaben für HSN, TSN oder Kilometerstand." },
          { status: 400 }
        );
      }

      prompt = `
Du bist ein zertifizierter Fahrzeuggutachter mit Zugriff auf Echtzeitdaten vom deutschen Gebrauchtwagenmarkt (z. B. mobile.de, AutoScout24, DAT, Schwacke).

Bekannte Fahrzeugdaten:
- HSN: ${hsn}
- TSN: ${tsn}
- Hersteller: ${
        typeof manufacturer === "string" && manufacturer
          ? manufacturer
          : typeof brand === "string" && brand
          ? brand
          : "Unbekannt"
      }
- Modell: ${typeof model === "string" && model ? model : "Unbekannt"}
- Baujahr: ${cleanYear || "Unbekannt"}
- Kilometerstand: ${km}
- Erstzulassung: ${
        typeof registrationDate === "string" && registrationDate
          ? registrationDate
          : "Unbekannt"
      }
- TSN-Datum: ${
        typeof tsnAssignmentDate === "string" && tsnAssignmentDate
          ? tsnAssignmentDate
          : "Unbekannt"
      }
- Fahrzeugklasse: ${
        typeof vehicleClass === "string" && vehicleClass ? vehicleClass : "?"
      }
- Kraftstoffcode: ${typeof fuelCode === "string" && fuelCode ? fuelCode : "?"}
- Leistung: ${typeof powerKw === "number" ? powerKw : "?"} kW
- Hubraum: ${typeof engineCc === "number" ? engineCc : "?"} ccm
- Achsen: ${typeof axles === "number" ? axles : "?"}
- Angetriebene Achsen: ${typeof drivenAxles === "number" ? drivenAxles : "?"}
- Sitze: ${typeof seats === "number" ? seats : "?"}
- Zulässiges Gesamtgewicht: ${
        typeof maxWeight === "number" ? maxWeight : "?"
      } kg
- Anzahl zugelassener Fahrzeuge dieses Typs: ${
        typeof count === "number" ? count : "?"
      }
- Variante/Sondermodell: ${cleanVariant || "Keine Angabe"}

🎯 Aufgabe:
1. Identifiziere das exakte Fahrzeug (inkl. Motorisierung, Baujahr, Kraftstoffart).
2. Analysiere den aktuellen Gebrauchtwagenmarkt (mobile.de etc.) nach vergleichbaren Inseraten.
3. Gib drei realistische Preisstufen für den Wiederverkaufswert dieses Autos mit der angegebenen Laufleistung aus.

❗ Regeln:
- Berücksichtige "Variante/Sondermodell" (z. B. GTI, M3, AMG 63 S, R-Line) **nur**, wenn sie plausibel zu Modell/Baujahr/Leistung passt; andernfalls ignoriere sie. Keine Halluzinationen.
- Gib ausschließlich konkrete Euro-Beträge aus.
- Keine allgemeinen Aussagen, keine Wiederholung der Eingaben.
- Immer dasselbe Ergebnis bei denselben Eingaben.

✅ Format (streng einhalten):

Günstiger Preis (schneller Privatverkauf): [z. B. 7.800 €]  
Marktpreis (realistischer Durchschnitt): [z. B. 8.900 € - 9.400 €]  
Höchstpreis (Top-Zustand, Händler): [z. B. 10.300 € - 10.800 €]
      `;
    } else if (isModelMode) {
      console.log("[PRICE-ESTIMATE] Detected Model-ID mode");
      /* validate string IDs + km */
      if (
        typeof makeId !== "string" ||
        typeof modelId !== "string" ||
        typeof typeId !== "string" ||
        typeof km !== "string" ||
        !/^\d+$/.test(km.trim())
      ) {
        console.warn("[PRICE-ESTIMATE] Invalid make/model/type/km input");
        return NextResponse.json(
          {
            error:
              "Ungültige Eingaben für Hersteller-ID, Modell-ID, Typ-ID oder Kilometerstand.",
          },
          { status: 400 }
        );
      }

      prompt = `
Du bist ein erfahrener Fahrzeuggutachter und berechnest professionelle Marktpreise für den deutschen Gebrauchtwagenhandel.

Eingabedaten:
- Hersteller-ID: ${makeId} ${
        typeof make === "string" && make ? `(${make})` : ""
      }
- Modell-ID: ${modelId} ${
        typeof model === "string" && model ? `(${model})` : ""
      }
- Typ-ID (TSN): ${typeId} ${typeof type === "string" && type ? `(${type})` : ""}
- Kilometerstand: ${km}
- Baujahr: ${cleanYear || "Unbekannt"}
- Variante/Sondermodell: ${cleanVariant || "Keine Angabe"}

🎯 Ziel:
Ermittele drei realistische Preisstufen anhand aktueller Inserate.

❗ Regeln:
- Berücksichtige "Variante/Sondermodell" **nur**, wenn plausibel zu Modell/Jahr/Leistung; sonst ignorieren. Keine Halluzinationen.
- Keine zusätzlichen Erklärungen, keine Begrüßung, keine Wiederholung der Eingabedaten.

✅ Gib ausschließlich das folgende Format zurück:

Günstiger Preis (schneller Privatverkauf): [Betrag €]  
Marktpreis (realistischer Durchschnitt): [Betrag € - Betrag €]  
Höchstpreis (Top-Zustand, Händler): [Betrag € - Betrag €]
      `;
    } else {
      console.warn(
        "[PRICE-ESTIMATE] Invalid request (neither HSN nor Model-ID)"
      );
      return NextResponse.json(
        { error: "Ungültige Eingabe." },
        { status: 400 }
      );
    }

    console.log("[PRICE-ESTIMATE] Final Prompt Sent to OpenAI:\n", prompt);
    const completion = await createCompletionWithFallback({
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
    });

    let answer = completion.choices[0].message?.content ?? "";

    answer = answer
      .replace(/\u202F/g, " ")
      .replace(/\u2013|\u2014|\u2212/g, "-")
      .replace(/[\s\S]*?(Günstiger Preis)/, "Günstiger Preis")
      .trim();

    return NextResponse.json({ answer, year: numericYear });
  } catch (error) {
    console.error("Fehler bei OpenAI oder Parsing:", error);
    return NextResponse.json(
      { error: "Fehler beim Verarbeiten der Anfrage." },
      { status: 500 }
    );
  }
}
