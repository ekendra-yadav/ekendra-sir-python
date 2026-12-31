import React, { useState } from 'react';
import { Check, Copy, Play, RotateCcw, Terminal } from 'lucide-react';

let pyodidePromise;
async function loadPython() {
  if (window.loadPyodide) return window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' });
  if (!pyodidePromise) pyodidePromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
    script.onload = async () => { try { resolve(await window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' })); } catch (error) { reject(error); } };
    script.onerror = () => reject(new Error('Python engine could not load. Check your internet connection.'));
    document.head.appendChild(script);
  });
  return pyodidePromise;
}

export default function CodePlayground({ initialCode, expectedOutput, executionMode = 'browser' }) {
  const [code, setCode] = useState(initialCode || 'print("Hello, coder!")');
  const [output, setOutput] = useState(executionMode === 'desktop' ? 'This example needs desktop Python. Copy it into a .py file and run it on your computer.' : 'Your program output will appear here.');
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const run = async () => {
    if (executionMode === 'desktop') return;
    setRunning(true); setOutput('Starting Python...');
    try {
      const pyodide = await loadPython();
      let captured = '';
      pyodide.setStdout({ batched: (value) => { captured += value + '\n'; } });
      pyodide.setStderr({ batched: (value) => { captured += value + '\n'; } });
      await pyodide.runPythonAsync(code);
      setOutput(captured.trimEnd() || 'Program finished without printing output.');
    } catch (error) { setOutput(`Error: ${error.message}`); }
    finally { setRunning(false); }
  };
  const copy = async () => { await navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1400); };
  return <section className="playground"><div className="playground-head"><div><span className="terminal-icon"><Terminal size={16}/></span><b>Try it yourself</b><small>{executionMode === 'desktop' ? 'Edit and copy to your Python IDE' : 'Change the code and run it'}</small></div><div className="editor-actions"><button onClick={() => setCode(initialCode)} title="Reset code"><RotateCcw size={15}/> Reset</button><button onClick={copy} title="Copy code">{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? 'Copied' : 'Copy'}</button>{executionMode !== 'desktop' && <button className="run-button" onClick={run} disabled={running}><Play size={14} fill="currentColor"/> {running ? 'Running...' : 'Run code'}</button>}</div></div><div className="editor-area"><div className="line-numbers">{code.split('\n').map((_, i) => <span key={i}>{i + 1}</span>)}</div><textarea spellCheck="false" aria-label="Python code editor" value={code} onChange={(e) => setCode(e.target.value)}/></div><div className="output-head"><span><span className="output-dot"/> OUTPUT</span><button onClick={() => setOutput('')}>Clear</button></div><pre className="output-box">{output}</pre><p className="playground-note">{executionMode === 'desktop' ? 'Desktop Python required: Turtle and Tkinter open computer windows, which a browser editor cannot display. Copy this example into your Python IDE to run it.' : 'The Python engine runs in your browser. The first run may take a moment to load.'}</p></section>;
}
