import { useState } from "react";

const STEPS = ["1. Connect", "2. Review plan", "3. Code", "4. Sandbox", "5. Go live"];
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function api(path, body) {
  const res = await fetch(`${API_URL}${path}`, body && {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export default function App() {
  const [step, setStep] = useState(0);   // screen on display
  const [max, setMax] = useState(0);     // furthest screen unlocked
  const [url, setUrl] = useState("https://developer.calendly.com/api-docs/4b402d5ab3edd-calendly-developer");
  const [need, setNeed] = useState("Users and usage data");
  const [plan, setPlan] = useState({});
  const [code, setCode] = useState("");
  const [results, setResults] = useState([]);
  const [approved, setApproved] = useState(false);
  const [live, setLive] = useState(false);
  const [error, setError] = useState("");

  const go = (i) => { setStep(i); setMax((m) => Math.max(m, i)); };
  const run = async (task) => {
    setError("");
    try { await task(); } catch (e) { setError(e.message); }
  };

  const analyse = () => run(async () => {
    setPlan(await api("/api/analyse", { url, need }));
    setResults([]); setApproved(false); setLive(false); setMax(1); setStep(1);
  });
  const generate = () => run(async () => { setCode((await api("/api/code")).code); go(2); });
  const test = () => run(async () => setResults((await api("/api/test", {})).results));

  return (
    <main>
      <h1>Integration Builder</h1>
      <small>Prototype: KI AI generation and test results are simulated. The code is a hand-written sample of the expected output.</small>
      <nav>
        {STEPS.map((name, i) => (
          <button key={name} disabled={i > max} aria-current={i === step} onClick={() => setStep(i)}>{name}</button>
        ))}
      </nav>
      <section>
        {error && <p role="alert">{error}</p>}

        {step === 0 && <>
          <h2>New integration</h2>
          <label>API documentation URL<input value={url} onChange={(e) => setUrl(e.target.value)} /></label>
          <label>What do you need?<input value={need} onChange={(e) => setNeed(e.target.value)} /></label>
          <button className="p" onClick={analyse}>Analyse docs</button>
        </>}

        {step === 1 && <>
          <h2>Check what the AI understood</h2>
          {Object.entries(plan).map(([k, v]) => <div key={k}><b>{k}:</b> {v}</div>)}
          <p><button className="p" onClick={generate}>Generate code</button></p>
        </>}

        {step === 2 && <>
          <h2>Generated code</h2>
          <pre>{code}</pre>
          <button className="p" onClick={() => go(3)}>Test in sandbox</button>
        </>}

        {step === 3 && <>
          <h2>Sandbox test with mock data</h2>
          <button className="p" onClick={test}>Run tests</button>
          {results.length > 0 && <>
            <pre>{results.map((r) => `PASS  ${r}`).join("\n")}</pre>
            <button className="p" onClick={() => go(4)}>Review for production</button>
          </>}
        </>}

        {step === 4 && (live ? <>
          <h2>Live (simulated)</h2>
          <p>Version v1 deployed. First run is capped at 10 users.</p>
          <button onClick={() => { setLive(false); setApproved(false); }}>Roll back</button>
        </> : <>
          <h2>Approve for production</h2>
          <p><label>
            <input type="checkbox" style={{ width: "auto" }} checked={approved} onChange={(e) => setApproved(e.target.checked)} />
            {" "}I reviewed the code, permissions and sandbox results
          </label></p>
          <button className="p" disabled={!approved} onClick={() => setLive(true)}>Deploy to production</button>
        </>)}
      </section>
    </main>
  );
}
