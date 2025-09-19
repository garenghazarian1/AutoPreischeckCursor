// src/app/api/model-price/route.ts
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import {
  sanitizeVariant,
  normalizeClimateControl,
  normalizeHuValidMin,
} from "@/lib/modelCache";

export const runtime = "nodejs";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type IncomingBody = {
  brand?: string;
  model?: string;
  km?: string;
  registrationDate?: { month?: string; year?: string };
  modelYear?: string; // ← NEW (cache route forwards this)
  variant?: string;
  vehicleType?: string;
  towHitch?: string;
  seats?: string;
  doors?: string;
  slidingDoor?: string;
  condition?: string;
  fuelType?: string;
  powerMin?: string;
  powerMax?: string;
  powerUnit?: string;
  driveType?: string;
  transmission?: string;
  exteriorColor?: string;
  finishMatt?: string | boolean;
  finishMetallic?: string | boolean;
  parkAssist?: string[];
  tempomat?: string;
  climateControl?: string;
  extras?: string[];
  interiorMaterials?: string[];
  interiorExtras?: string[];
  huValidMin?: string;
};

function formatEUR(euros: number) {
  return new Intl.NumberFormat("de-DE").format(euros) + " €";
}

/** ---------- Minimal fallback helper with debug + gpt-5 temperature handling (typed) ---------- */
const MODEL_CANDIDATES = ["gpt-5-mini", "gpt-5", "gpt-5-nano"] as const;

type APIErrorLike = {
  status?: number;
  code?: number | string;
  error?: { type?: string };
  message?: string;
};

type ToolChoice = NonNullable<
  OpenAI.Chat.Completions.ChatCompletionCreateParams["tool_choice"]
>;

function parseAPIError(err: unknown): { code?: number | string; msg: string } {
  const e = (err ?? {}) as APIErrorLike;
  return {
    code: e.status ?? e.code ?? e.error?.type,
    msg: typeof e.message === "string" ? e.message : String(err),
  };
}

async function createCompletionWithFallback(args: {
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[];
  tools?: OpenAI.Chat.Completions.ChatCompletionTool[];
  tool_choice?: ToolChoice;
  temperature?: number;
}) {
  let lastErr: unknown = null;

  for (const model of MODEL_CANDIDATES) {
    try {
      const isGpt5Family = /^gpt-5\b/.test(model);

      const options: OpenAI.Chat.Completions.ChatCompletionCreateParams = {
        model,
        messages: args.messages,
        ...(args.tools ? { tools: args.tools } : {}),
        ...(args.tool_choice ? { tool_choice: args.tool_choice } : {}),
        ...(isGpt5Family ? {} : { temperature: args.temperature ?? 0.2 }),
      };

      const start = Date.now();
      const completion = await openai.chat.completions.create(options);
      if (process.env.NODE_ENV !== "production") {
        console.log(
          `[MODEL-PRICE] Model used: ${model}${
            isGpt5Family ? " (temp omitted)" : ""
          } in ${Date.now() - start}ms`
        );
      }
      return completion;
    } catch (err: unknown) {
      const { code, msg } = parseAPIError(err);
      const retriable =
        code === 429 ||
        code === 500 ||
        code === 503 ||
        /model_not_found|unsupported|NotFound/i.test(String(code)) ||
        /Unsupported value.*temperature/i.test(msg);

      if (process.env.NODE_ENV !== "production") {
        console.warn(`[MODEL-PRICE] ${model} failed`, { code, msg });
      }

      if (!retriable) throw err;
      lastErr = err; // try next model
    }
  }

  throw lastErr ?? new Error("All model fallbacks failed");
}

/** ---------------------------------------------------------------------------------- */

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as IncomingBody;

    const brand = (body.brand ?? "").trim();
    const model = (body.model ?? "").trim();
    const kmRaw = (body.km ?? "").trim();
    const month = (body.registrationDate?.month ?? "").trim();
    const year = (body.registrationDate?.year ?? body.modelYear ?? "").trim();
    const variant = sanitizeVariant(body.variant);
    const normChoice = (v: string) => (v === "Beliebig" ? "" : v);

    const vehicleType = (body.vehicleType ?? "").trim();
    const towHitch = normChoice((body.towHitch ?? "").trim());
    const seats = (body.seats ?? "").trim();
    const doors = (body.doors ?? "").trim();
    const slidingDoor = (body.slidingDoor ?? "").trim();

    const conditionRaw = (body.condition ?? "").trim();
    const condition = conditionRaw === "Beliebig" ? "" : conditionRaw;
    const fuelType = normChoice((body.fuelType ?? "").trim());

    const powerMin = (body.powerMin ?? "").trim();
    const powerMax = (body.powerMax ?? "").trim();
    const powerUnit = (body.powerUnit ?? "").trim();

    const driveType = normChoice((body.driveType ?? "").trim());
    const transmission = normChoice((body.transmission ?? "").trim());

    const exteriorColor = (body.exteriorColor ?? "").toString().trim();

    const coerceYesNo = (v: unknown): string => {
      if (typeof v === "boolean") return v ? "Ja" : "Nein";
      if (typeof v === "string") {
        const t = v.trim().toLowerCase();
        if (t === "true") return "Ja";
        if (t === "false") return "Nein";
        if (t === "") return "";
      }
      return "";
    };
    const finishMatt = coerceYesNo(body.finishMatt);
    const finishMetallic = coerceYesNo(body.finishMetallic);

    // Einparkhilfe
    const ALLOWED_PARK_OPTIONS = new Set([
      "360°-Kamera",
      "Ausparkassistent",
      "Hinten",
      "Kamera",
      "Selbstlenkende Systeme",
      "Vorne",
    ]);
    const parkAssistArr = Array.isArray(body.parkAssist) ? body.parkAssist : [];
    const parkAssist = Array.from(
      new Set(
        parkAssistArr
          .filter((o): o is string => typeof o === "string")
          .map((s) => s.trim())
          .filter((s) => ALLOWED_PARK_OPTIONS.has(s))
      )
    );
    const parkAssistText = parkAssist.length ? parkAssist.join(", ") : "";

    // Tempomat
    const tempomat = normChoice((body.tempomat ?? "").trim());

    // Klimatisierung (radio)
    const climateControl = normalizeClimateControl(body.climateControl ?? "");

    // HU mind. gültig (radio)
    const huValidMin = normalizeHuValidMin(body.huValidMin ?? "");

    // Weitere Ausstattung
    const ALLOWED_EXTRAS = new Set([
      "Abgedunkelte Scheiben",
      "ABS",
      "Abstandswarner",
      "Adaptives Fahrwerk",
      "Adaptives Kurvenlicht",
      "Allradantrieb",
      "Allwetterreifen",
      "Beheizbare Frontscheibe",
      "Berganfahrassistent",
      "Bi-Xenon Scheinwerfer",
      "Blendfreies Fernlicht",
      "Dachreling",
      "Elektr. Heckklappe",
      "Elektr. Wegfahrsperre",
      "ESP",
      "Faltdach",
      "Fernlichtassistent",
      "Geschwindigkeitsbegrenzungsanlage",
      "Kurvenlicht",
      "Laserlicht",
      "LED-Scheinwerfer",
      "LED-Tagfahrlicht",
      "Leichtmetallfelgen",
      "Lichtsensor",
      "Luftfederung",
      "Nachtsichtassistent",
      "Nebelscheinwerfer",
      "Notbremsassistent",
      "Notrad",
      "Pannenkit",
      "Panoramadach",
      "Regensensor",
      "Reifendruckkontrolle",
      "Reserverad",
      "Scheinwerferreinigung",
      "Schiebedach",
      "Schlüssellose Zentralverriegelung (Keyless)",
      "Servolenkung",
      "Sommerreifen",
      "Sportfahrwerk",
      "Sportpaket",
      "Spurhalteassistent",
      "Stahlfelgen",
      "Start/Stopp-Automatik",
      "Tagfahrlicht",
      "Totwinkelassistent",
      "Traktionskontrolle",
      "Verkehrszeichenerkennung",
      "Winterreifen",
      "Xenonscheinwerfer",
      "Zentralverriegelung",
    ]);
    const extrasArr = Array.isArray(body.extras) ? body.extras : [];
    const extras = Array.from(
      new Set(
        extrasArr
          .filter((o): o is string => typeof o === "string")
          .map((s) => s.trim())
          .filter((s) => ALLOWED_EXTRAS.has(s))
      )
    );
    const extrasText = extras.length ? extras.join(", ") : "";

    // Innenausstattung (Material) — multi-select
    const ALLOWED_INTERIOR = new Set([
      "Alcantara",
      "Kunstleder",
      "Stoff",
      "Teilleder",
      "Velours",
      "Vollleder",
      "Andere",
    ]);
    const interiorMaterialsArr = Array.isArray(body.interiorMaterials)
      ? body.interiorMaterials
      : [];
    const interiorMaterials = Array.from(
      new Set(
        interiorMaterialsArr
          .filter((o): o is string => typeof o === "string")
          .map((s) => s.trim())
          .filter((s) => ALLOWED_INTERIOR.has(s))
      )
    );
    const interiorMaterialsText = interiorMaterials.length
      ? interiorMaterials.join(", ")
      : "";

    // Innen-Extras — multi-select (whitelist + dedupe)
    const ALLOWED_INTERIOR_EXTRAS = new Set([
      "Alarmanlage",
      "Ambiente-Beleuchtung",
      "Android Auto",
      "Apple CarPlay",
      "Armlehne",
      "Beheizbares Lenkrad",
      "Behindertengerecht",
      "Bluetooth",
      "Bordcomputer",
      "CD-Spieler",
      "Elektr. Fensterheber",
      "Elektr. Seitenspiegel",
      "Elektr. Seitenspiegel anklappbar",
      "Elektr. Sitzeinstellung",
      "Elektr. Sitzeinstellung mit Memory-Funktion",
      "Elektr. Sitzeinstellung, hinten",
      "Freisprecheinrichtung",
      "Gepäckraumabtrennung",
      "Head-Up Display",
      "Induktionsladen für Smartphones",
      "Innenspiegel autom. abblendend",
      "Isofix",
      "Isofix Beifahrersitz",
      "Lederlenkrad",
      "Lordosenstütze",
      "Massagesitze",
      "Müdigkeitswarner",
      "Multifunktionslenkrad",
      "Musikstreaming integriert",
      "Navigationssystem",
      "Notrufsystem",
      "Radio DAB",
      "Raucherpaket",
      "Rechtslenker anzeigen",
      "Schaltwippen",
      "Sitzbelüftung",
      "Sitzheizung",
      "Sitzheizung hinten",
      "Skisack",
      "Soundsystem",
      "Sportsitze",
      "Sprachsteuerung",
      "Standheizung",
      "Touchscreen",
      "Tuner / Radio",
      "TV",
      "Umklappbarer Beifahrersitz",
      "USB",
      "Virtuelle Seitenspiegel",
      "Volldigitales Kombiinstrument",
      "Winterpaket",
      "WLAN / Wifi Hotspot",
    ]);
    const interiorExtrasArr = Array.isArray(body.interiorExtras)
      ? body.interiorExtras
      : [];
    const interiorExtras = Array.from(
      new Set(
        interiorExtrasArr
          .filter((o): o is string => typeof o === "string")
          .map((s) => s.trim())
          .filter((s) => ALLOWED_INTERIOR_EXTRAS.has(s))
      )
    );
    const interiorExtrasText = interiorExtras.length
      ? interiorExtras.join(", ")
      : "";

    console.log("[MODEL-PRICE] body:", {
      brand,
      model,
      kmRaw,
      year,
      month,
      variant,
      vehicleType,
      towHitch,
      seats,
      doors,
      slidingDoor,
      condition,
      fuelType,
      powerMin,
      powerMax,
      powerUnit,
      driveType,
      transmission,
      exteriorColor,
      finishMatt,
      finishMetallic,
      parkAssist,
      tempomat,
      extras,
      interiorMaterials,
      climateControl,
      interiorExtras,
      huValidMin,
    });

    if (!brand || !model) {
      return NextResponse.json(
        { error: "Bitte Marke und Modell angeben." },
        { status: 400 }
      );
    }
    if (!kmRaw || !/^\d+$/.test(kmRaw)) {
      return NextResponse.json(
        { error: "Bitte gültigen Kilometerstand eingeben (nur Ziffern)." },
        { status: 400 }
      );
    }

    const currentYear = new Date().getFullYear();

    let cleanYear = "";
    let numericYear = 0;
    if (year && /^\d{4}$/.test(year)) {
      const y = parseInt(year, 10);
      if (y >= 1970 && y <= currentYear + 1) {
        cleanYear = year;
        numericYear = y;
      }
    }
    const cleanMonth = month && /^(0[1-9]|1[0-2])$/.test(month) ? month : "";

    const ez =
      cleanYear && cleanMonth
        ? `${cleanMonth}/${cleanYear}`
        : cleanYear
        ? cleanYear
        : "Unbekannt";

    // ————— Prompt WITHOUT example numbers —————
    const system = `Du bist ein zertifizierter Fahrzeuggutachter für den deutschen Gebrauchtwagenmarkt. 
Gib ausschließlich nüchterne, realistische Schätzungen auf Basis der Eingabedaten zurück.
Wenn du die Werte hast, gib sie über die bereitgestellte Funktion als ganze Eurobeträge (Integer) zurück.`;

    const user = `
Fahrzeugdaten:
- Marke: ${brand}
- Modell: ${model}
- Variante: ${variant || "Unbekannt"}
- Erstzulassung: ${ez}
- Kilometerstand: ${kmRaw}
- Fahrzeugtyp: ${vehicleType || "Unbekannt"}
- Anhängerkupplung: ${towHitch || "Unbekannt"}
- Sitzplätze: ${seats || "Unbekannt"}
- Türen: ${doors || "Unbekannt"}
- Schiebetür: ${slidingDoor || "Unbekannt"}
- Zustand: ${condition || "Unbekannt"}
- Kraftstoffart: ${fuelType || "Unbekannt"}
- Leistung min: ${powerMin || "Unbekannt"}
- Leistung max: ${powerMax || "Unbekannt"}
- Leistung Einheit: ${powerUnit || "Unbekannt"}
- Antriebsart: ${driveType || "Unbekannt"}
- Getriebe: ${transmission || "Unbekannt"}
- Karosseriefarbe: ${exteriorColor || "Unbekannt"}
- Lack-Finish (Matt): ${finishMatt || "Unbekannt"}
- Lack-Finish (Metallic): ${finishMetallic || "Unbekannt"}
- Einparkhilfe: ${parkAssistText || "Unbekannt"}
- Tempomat: ${tempomat || "Unbekannt"}
- Klimatisierung: ${climateControl || "Unbekannt"}
- HU mind. gültig: ${huValidMin || "Unbekannt"}

- Weitere Ausstattung: ${extrasText || "Unbekannt"}
- Innenausstattung (Material): ${interiorMaterialsText || "Unbekannt"}
- Innen-Extras: ${interiorExtrasText || "Unbekannt"}



AUFGABE:
Berechne drei Preisstufen für den realistischen Wiederverkaufswert in Deutschland.

RÜCKGABE (über die Funktion):
- "cheap": Integer (Euro) für schnellen Privatverkauf.
- "marketLow", "marketHigh": Integer (Euro) realistischer Marktbereich.
- "topLow", "topHigh": Integer (Euro) für Top-Zustand/Händler.
Gib **keinen** Text aus, nutze **nur** die Funktion.
`.trim();

    // ————— Enforce structured output via function calling —————
    const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
      {
        type: "function",
        function: {
          name: "return_prices",
          description:
            "Gibt Preisstufen in ganzen Eurobeträgen zurück (Integer, keine Cent, keine Währungssymbole).",
          parameters: {
            type: "object",
            properties: {
              cheap: { type: "integer", minimum: 0 },
              marketLow: { type: "integer", minimum: 0 },
              marketHigh: { type: "integer", minimum: 0 },
              topLow: { type: "integer", minimum: 0 },
              topHigh: { type: "integer", minimum: 0 },
            },
            required: ["cheap", "marketLow", "marketHigh", "topLow", "topHigh"],
            additionalProperties: false,
          },
        },
      },
    ];

    // ⬇️ Only change: use the fallback wrapper instead of a single model call
    const completion = await createCompletionWithFallback({
      temperature: 0.2,
      tool_choice: "required",
      tools,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });

    const msg = completion.choices[0]?.message;
    const toolCall = msg?.tool_calls?.[0];
    if (!toolCall || toolCall.function.name !== "return_prices") {
      throw new Error("Ungültige KI-Antwort (keine Funktionsausgabe).");
    }

    const args = JSON.parse(toolCall.function.arguments || "{}") as {
      cheap: number;
      marketLow: number;
      marketHigh: number;
      topLow: number;
      topHigh: number;
    };

    // ————— Minimal sanity checks —————
    const keys = [
      "cheap",
      "marketLow",
      "marketHigh",
      "topLow",
      "topHigh",
    ] as const;
    if (!keys.every((k) => Number.isFinite(args[k]) && args[k] >= 0)) {
      throw new Error("Ungültige Preiswerte aus der KI.");
    }
    // Optional monotonicity guard (kept lenient)
    const { cheap, marketLow, marketHigh, topLow, topHigh } = args;
    if (
      !(
        cheap <= marketLow &&
        marketLow <= marketHigh &&
        marketHigh <= topLow &&
        topLow <= topHigh
      )
    ) {
      // continue without throwing
    }

    const formatted =
      `Günstiger Preis (schneller Privatverkauf): ${formatEUR(cheap)}\n` +
      `Marktpreis (realistischer Durchschnitt): ${formatEUR(
        marketLow
      )} - ${formatEUR(marketHigh)}\n` +
      `Höchstpreis (Top-Zustand, Händler): ${formatEUR(topLow)} - ${formatEUR(
        topHigh
      )}`;

    return NextResponse.json({ answer: formatted, year: numericYear });
  } catch (err) {
    console.error("[MODEL-PRICE] error:", err);
    return NextResponse.json(
      { error: "Fehler beim Verarbeiten der Anfrage." },
      { status: 500 }
    );
  }
}
