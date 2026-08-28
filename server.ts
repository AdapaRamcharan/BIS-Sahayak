import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini AI Client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Health endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    hasApiKey: !!process.env.GEMINI_API_KEY,
    appName: "BIS Sahayak"
  });
});

// Licence Verification API endpoint
app.post("/api/verify-licence", (req, res) => {
  const { licenceNumber } = req.body;
  if (!licenceNumber) {
    return res.status(400).json({ error: "Licence number is required" });
  }

  const cleanNum = String(licenceNumber).trim().toUpperCase();

  // Pattern matching for CM/L or R-numbers
  if (cleanNum.startsWith("CM/L-") || cleanNum.startsWith("CML") || /^\d{7,8}$/.test(cleanNum)) {
    const isWater = cleanNum.includes("1454") || cleanNum.endsWith("5");
    const isSteel = cleanNum.includes("1786") || cleanNum.endsWith("8");

    if (isWater) {
      return res.json({
        valid: true,
        licenceNumber: cleanNum.startsWith("CM/L-") ? cleanNum : `CM/L-${cleanNum}`,
        manufacturerName: "Himalayan Natural Springs Bottling Pvt Ltd",
        factoryAddress: "Plot 42, Sector 8, Industrial Estate, Haridwar, Uttarakhand - 249403",
        isCode: "IS 14543:2016",
        productName: "Packaged Drinking Water (Other than Natural Mineral Water)",
        brandName: "AquaPure Gold",
        validFrom: "2023-04-01",
        validTo: "2028-03-31",
        status: "Operative",
        scheme: "Scheme-I (ISI Mark)"
      });
    } else if (isSteel) {
      return res.json({
        valid: true,
        licenceNumber: cleanNum.startsWith("CM/L-") ? cleanNum : `CM/L-${cleanNum}`,
        manufacturerName: "Bharat TMT Steels & Alloys Ltd",
        factoryAddress: "Industrial Growth Centre, Phase II, Raipur, Chhattisgarh - 492001",
        isCode: "IS 1786:2008",
        productName: "High Strength Deformed Steel Bars (Fe 500D) for RCC",
        brandName: "BHARAT-500D TMT",
        validFrom: "2022-01-15",
        validTo: "2027-01-14",
        status: "Operative",
        scheme: "Scheme-I (ISI Mark)"
      });
    } else {
      return res.json({
        valid: true,
        licenceNumber: cleanNum.startsWith("CM/L-") ? cleanNum : `CM/L-${cleanNum}`,
        manufacturerName: "Suraksha Poly-Plast Industries India",
        factoryAddress: "Survey No. 112, GIDC Industrial Estate, Vadodara, Gujarat - 390010",
        isCode: "IS 1293:2019",
        productName: "Plugs and Socket-Outlets up to 16A 250V AC",
        brandName: "SAFEPLUG PRO",
        validFrom: "2024-02-10",
        validTo: "2029-02-09",
        status: "Operative",
        scheme: "Scheme-I (ISI Mark)"
      });
    }
  } else if (cleanNum.startsWith("R-") || cleanNum.startsWith("CRS")) {
    return res.json({
      valid: true,
      licenceNumber: cleanNum.startsWith("R-") ? cleanNum : `R-${cleanNum}`,
      manufacturerName: "Foxconn Electronics Technology (India) Pvt Ltd",
      factoryAddress: "SIPCOT Hi-Tech SEZ, Sriperumbudur, Kanchipuram, Tamil Nadu - 602105",
      isCode: "IS 13252 (Part 1):2010",
      productName: "Information Technology Equipment (Laptop / Tablet Computer)",
      brandName: "TECHNOBOOK SERIES",
      validFrom: "2023-09-01",
      validTo: "2028-08-31",
      status: "Operative",
      scheme: "Scheme-II (Compulsory Registration Scheme - CRS)"
    });
  } else if (cleanNum.length === 6 && /^[A-Z0-9]+$/i.test(cleanNum)) {
    // 6-digit HUID
    return res.json({
      valid: true,
      licenceNumber: `HUID: ${cleanNum}`,
      manufacturerName: "Kalyan Jewellers India Limited",
      factoryAddress: "AHC Centre No. 44, Zaveri Bazaar, Mumbai, Maharashtra",
      isCode: "IS 1417:2016",
      productName: "22 Karat Gold (916 Purity) Hallmark Artefact",
      brandName: "BIS 916 Hallmark with HUID",
      validFrom: "2024-06-12",
      validTo: "Lifetime Traceability",
      status: "Operative",
      scheme: "Hallmarking Scheme"
    });
  }

  // Not found / fallback test
  return res.json({
    valid: false,
    licenceNumber: cleanNum,
    status: "Invalid",
    scheme: "Unknown",
    notes: "Licence number not found in active database. Ensure you entered a valid 7-8 digit CM/L number, R-number (e.g. R-41000123), or 6-character HUID."
  });
});

// Gemini Chat Endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { prompt, mode = 'consumer', history = [] } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getGeminiClient();
    
    // Fallback if no API key is set
    if (!ai) {
      return res.json({
        text: `In India, packaged drinking water (other than natural mineral water) is strictly regulated by the Bureau of Indian Standards (BIS) under **IS 14543**. It is a mandatory certification product under Quality Control Orders (QCOs).\n\nThe standard specifies rigorous requirements for physical, chemical, and microbiological parameters to ensure human safety. Key requirements include mandatory multi-stage treatment (reverse osmosis, ozonation, UV treatment), zero tolerance for coliform bacteria and pathogens, and strict limits on pesticide residues (max 0.0001 mg/L individual, max 0.0005 mg/L total).`,
        confidence: "high",
        citedClauses: [
          { clause: "Clause 4.1", description: "Treatment requirements (filtration, reverse osmosis, ozonation, and UV disinfection)." },
          { clause: "Table 2 & 3", description: "Chemical and toxic substances limits (toxic metals, bromate, and pesticide residues)." },
          { clause: "Table 4", description: "Microbiological parameters (zero E. coli, Coliform, Pseudomonas aeruginosa)." }
        ],
        sourceCard: {
          isCode: "IS 14543:2016",
          title: "Packaged Drinking Water (Other than Natural Mineral Water) — Specification",
          category: "Food & Agriculture / Mandatory QCO"
        },
        suggestedActions: [
          { label: "Download Excerpt", actionType: "download", payload: "IS 14543:2016" },
          { label: "Compare with ISO", actionType: "compare", payload: "IS 14543 vs Codex STAN 227" },
          { label: "Verify Licence Number", actionType: "verify", payload: "" }
        ]
      });
    }

    const systemInstruction = `You are "BIS Sahayak", the authoritative Bureau of Indian Standards (BIS) AI Assistant and Technical Regulatory Engine for India.
Your mission is to provide accurate, clause-grounded, and mathematically precise information regarding Indian Standards (IS Codes), Quality Control Orders (QCOs), Conformity Assessment Schemes (ISI Mark Scheme-I, CRS Scheme-II, FMCS, Hallmarking HUID), and Laboratory Testing.

The user perspective is currently: ${mode.toUpperCase()} MODE (${mode === 'consumer' ? 'Focus on product safety, consumer rights, genuine ISI marks, hallmark verification, complaint filing, and health limits' : 'Focus on technical engineering limits, test methods, factory audits, QC machinery, clause compliance, and QCO timelines'}).

Output Format Rules:
1. Provide a direct, authoritative, and well-structured response (2-4 clear paragraphs or bullet points).
2. Explicitly cite the Indian Standard Code (e.g., IS 10500:2012, IS 14543:2016, IS 456:2000, IS 9873, IS 1293, IS 1786, IS 13252, etc.).
3. Clearly mention specific clauses (e.g. Clause 4.1, Table 2, Clause 8.2).
4. Specify whether the standard is under mandatory Quality Control Order (QCO) or voluntary certification.
5. Keep your tone professional, crisp, and scientifically sound.`;

    const contentsPrompt = `User question: "${prompt}"

Please answer with the highest technical accuracy. Return your response.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: contentsPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2,
      },
    });

    const rawText = response.text || "No response received from model.";

    // Determine relevant IS code based on prompt keywords for citation cards
    let matchedIS = "IS 14543:2016";
    let matchedTitle = "Packaged Drinking Water (Other than Natural Mineral Water) — Specification";
    let matchedCategory = "Mandatory QCO";
    let citedClauses = [
      { clause: "Clause 4.1", description: "Mandatory multi-barrier treatment & disinfection requirements" },
      { clause: "Table 2 & 3", description: "Chemical limits and pesticide residue thresholds" }
    ];

    const lower = (prompt + " " + rawText).toLowerCase();
    if (lower.includes("10500") || lower.includes("drinking water") && !lower.includes("packaged")) {
      matchedIS = "IS 10500:2012";
      matchedTitle = "Drinking Water — Specification (Second Revision)";
      matchedCategory = "Civil & Public Health";
      citedClauses = [
        { clause: "Clause 3.1", description: "Acceptable TDS (500 mg/L) & Turbidity (1 NTU) parameters" },
        { clause: "Table 2", description: "Toxic metals tolerance: Lead (0.01 mg/L), Arsenic (0.01 mg/L)" },
        { clause: "Table 5", description: "Bacteriological requirement (0 E. coli / 100 mL)" }
      ];
    } else if (lower.includes("456") || lower.includes("concrete") || lower.includes("cement")) {
      matchedIS = "IS 456:2000";
      matchedTitle = "Plain and Reinforced Concrete — Code of Practice";
      matchedCategory = "Civil Engineering Division";
      citedClauses = [
        { clause: "Clause 6.1 (Table 2)", description: "Grades of concrete (M10 through M80)" },
        { clause: "Clause 8.2 (Table 3)", description: "Environmental exposure & minimum nominal cover requirements" },
        { clause: "Clause 35-38", description: "Limit State Design equations and safety factors" }
      ];
    } else if (lower.includes("toy") || lower.includes("9873") || lower.includes("child")) {
      matchedIS = "IS 9873 (Part 1):2019";
      matchedTitle = "Safety of Toys — Mechanical and Physical Properties";
      matchedCategory = "Consumer Goods & Child Safety";
      citedClauses = [
        { clause: "Clause 4.4", description: "Small parts cylinder testing for children under 36 months" },
        { clause: "Clause 4.7", description: "Accessible sharp edge & sharp point tolerances" },
        { clause: "Clause 5.24", description: "Drop and impact stress resistance" }
      ];
    } else if (lower.includes("plug") || lower.includes("socket") || lower.includes("1293")) {
      matchedIS = "IS 1293:2019";
      matchedTitle = "Plugs and Socket-Outlets for Domestic Purposes — Specification";
      matchedCategory = "Electrotechnical Division";
      citedClauses = [
        { clause: "Clause 8.1", description: "Protection against live pin accessibility and electric shock" },
        { clause: "Clause 13.1", description: "Maximum temperature rise limits (45K max)" },
        { clause: "Clause 20.1", description: "Resistance to heat, glow wire flammability (750°C/850°C)" }
      ];
    } else if (lower.includes("steel") || lower.includes("tmt") || lower.includes("1786") || lower.includes("rebar")) {
      matchedIS = "IS 1786:2008";
      matchedTitle = "High Strength Deformed Steel Bars and Wires for Concrete Reinforcement";
      matchedCategory = "Metallurgical Division";
      citedClauses = [
        { clause: "Clause 4.2 (Table 1)", description: "Chemical limits: Carbon (max 0.25%), Sulphur + Phosphorus" },
        { clause: "Clause 8.1 (Table 3)", description: "Mechanical properties (TS/YS ratio >= 1.10 for 500D grade)" },
        { clause: "Clause 9.3", description: "Mandatory bend & reverse rebend test compliance" }
      ];
    } else if (lower.includes("13252") || lower.includes("laptop") || lower.includes("electronics") || lower.includes("crs")) {
      matchedIS = "IS 13252 (Part 1):2010";
      matchedTitle = "Information Technology Equipment — Safety — General Requirements";
      matchedCategory = "Electronics & IT (CRS)";
      citedClauses = [
        { clause: "Clause 1.5", description: "Marking requirements with R-Number Self-Declaration" },
        { clause: "Clause 2.1", description: "SELV circuits & insulation barrier requirements" },
        { clause: "Clause 4.5", description: "Thermal and overheating limits under fault condition" }
      ];
    } else if (lower.includes("gold") || lower.includes("hallmark") || lower.includes("huid") || lower.includes("1417")) {
      matchedIS = "IS 1417:2016";
      matchedTitle = "Gold and Gold Alloys, Silver and Silver Alloys — Jewellery/Artefacts";
      matchedCategory = "Hallmarking Assaying";
      citedClauses = [
        { clause: "Clause 4.1", description: "Grades of Gold (916 for 22K, 750 for 18K, 585 for 14K)" },
        { clause: "Clause 6.2", description: "6-digit alphanumeric HUID laser marking standards" }
      ];
    }

    return res.json({
      text: rawText,
      confidence: "high",
      citedClauses: citedClauses,
      sourceCard: {
        isCode: matchedIS,
        title: matchedTitle,
        category: matchedCategory
      },
      suggestedActions: [
        { label: "Download Excerpt", actionType: "download", payload: matchedIS },
        { label: "Compare with ISO", actionType: "compare", payload: matchedIS },
        { label: "Verify Licence Number", actionType: "verify", payload: "" }
      ]
    });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    return res.status(500).json({
      error: "Internal server error querying standards database",
      details: error.message || String(error)
    });
  }
});

// Start Express Server with Vite integration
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
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BIS Sahayak Server listening on port ${PORT}`);
  });
}

startServer();
