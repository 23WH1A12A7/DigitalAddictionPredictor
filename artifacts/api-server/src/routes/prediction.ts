import { Router, type IRouter } from "express";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import {
  PredictAddictionBody,
  AnalyzeTrendsBody,
} from "@workspace/api-zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ML_DIR = path.resolve(__dirname, "..", "ml");
// Workspace root is 4 levels up from artifacts/api-server/src/routes/
const WORKSPACE_ROOT = path.resolve(__dirname, "..", "..", "..", "..");

const router: IRouter = Router();

function runPythonScript(
  scriptPath: string,
  inputData: unknown
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const pythonBin =
      process.env["PYTHON_BIN"] ||
      path.resolve(WORKSPACE_ROOT, ".pythonlibs", "bin", "python3");

    const proc = spawn(pythonBin, [scriptPath], {
      cwd: process.cwd(),
    });

    let stdout = "";
    let stderr = "";

    proc.stdin.write(JSON.stringify(inputData));
    proc.stdin.end();

    proc.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    proc.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Python script failed (exit ${code}): ${stderr}`));
        return;
      }
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error(`Failed to parse Python output: ${stdout}`));
      }
    });

    proc.on("error", (err) => {
      reject(new Error(`Failed to spawn Python: ${err.message}`));
    });
  });
}

router.post("/predict", async (req, res) => {
  try {
    const parsed = PredictAddictionBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid input", details: parsed.error.message });
      return;
    }

    const scriptPath = path.join(ML_DIR, "predict.py");
    const result = await runPythonScript(scriptPath, parsed.data);
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: "Prediction failed", details: message });
  }
});

router.post("/analyze-trends", async (req, res) => {
  try {
    const parsed = AnalyzeTrendsBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid input", details: parsed.error.message });
      return;
    }

    const scriptPath = path.join(ML_DIR, "analyze_trends.py");
    const result = await runPythonScript(scriptPath, parsed.data);
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: "Trend analysis failed", details: message });
  }
});

router.get("/sample-data", (_req, res) => {
  const today = new Date();
  const fmt = (d: Date) => d.toISOString().split("T")[0] as string;

  const weeklyData = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (13 - i));
    const trend = i / 14;
    return {
      date: fmt(d),
      screenTimeHours: parseFloat((5 + trend * 3 + (Math.random() - 0.5) * 1.5).toFixed(1)),
      socialMediaHours: parseFloat((2.5 + trend * 2 + (Math.random() - 0.5) * 0.8).toFixed(1)),
      sleepHours: parseFloat((7.5 - trend * 1.5 + (Math.random() - 0.5) * 0.5).toFixed(1)),
      riskScore: parseFloat((30 + trend * 35 + (Math.random() - 0.5) * 8).toFixed(1)),
    };
  });

  const behaviorInput = {
    screenTimeHours: 9.5,
    socialMediaHours: 4.2,
    gamingHours: 1.5,
    sleepHours: 5.8,
    wakeUpCount: 4,
    appsCheckedPerHour: 14,
    lateNightUsage: true,
    age: 20,
    notificationsPerDay: 230,
    streamingHours: 2.5,
  };

  res.json({ behaviorInput, weeklyData });
});

export default router;
