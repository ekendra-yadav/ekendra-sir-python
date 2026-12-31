import React, { useEffect, useState } from 'react';
import { Check, Copy, Play, RotateCcw, Save, Terminal } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { snippetsApi } from '../api/index.js';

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

export default function CodePlayground({ lessonId, topic, initialCode, expectedOutput, executionMode = 'browser' }) {
  const { user } = useAuth();
  const starterCode = initialCode || 'print("Hello, coder!")';
  const [code, setCode] = useState(starterCode);
  const [output, setOutput] = useState(executionMode === 'desktop' ? 'This example needs desktop Python. Copy it into a .py file and run it on your computer.' : 'Your program output will appear here.');
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [saveState, setSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'

  useEffect(() => {
    if (!user?.id || !lessonId) return undefined;
    let active = true;
    snippetsApi.getForLesson(user.id, lessonId).then(({ data, error }) => {
      if (!active || error || !data?.code) return;
      setCode(data.code);
      setHasSaved(true);
    });
    return () => { active = false; };
  }, [user?.id, lessonId]);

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

  const save = async () => {
    if (!user?.id || !lessonId) return;
    setSaveState('saving');
    const { error } = await snippetsApi.saveForLesson({
      userId: user.id,
      lessonId,
      topic: topic || '',
      code,
    });
    if (error) {
      setSaveState('error');
    } else {
      setHasSaved(true);
      setSaveState('saved');
      setTimeout(() => setSaveState((prev) => (prev === 'saved' ? 'idle' : prev)), 1800);
    }
  };

  const reset = async () => {
    setCode(starterCode);
    setSaveState('idle');
    if (hasSaved && user?.id && lessonId) {
      await snippetsApi.deleteForLesson(user.id, lessonId);
      setHasSaved(false);
    }
  };

  const copy = async () => { await navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1400); };

  return (
    <section className="playground">
      <div className="playground-head">
        <div>
          <span className="terminal-icon"><Terminal size={16}/></span>
          <b>Try it yourself {hasSaved && <small className="saved-code-badge">Saved</small>}</b>
          <small>{executionMode === 'desktop' ? 'Edit and copy to your Python IDE' : 'Change the code, run it, or save it to your account'}</small>
        </div>
        <div className="editor-actions">
          <button onClick={reset} title="Reset to starter code"><RotateCcw size={15}/> Reset</button>
          {user?.id && lessonId && (
            <button onClick={save} disabled={saveState === 'saving'} title="Save code to your account">
              {saveState === 'saved' ? <Check size={15}/> : <Save size={15}/>}
              {saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? 'Saved' : saveState === 'error' ? 'Retry save' : 'Save'}
            </button>
          )}
          <button onClick={copy} title="Copy code">{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? 'Copied' : 'Copy'}</button>
          {executionMode !== 'desktop' && (
            <button className="run-button" onClick={run} disabled={running}>
              <Play size={14} fill="currentColor"/> {running ? 'Running...' : 'Run code'}
            </button>
          )}
        </div>
      </div>
      <div className="editor-area">
        <div className="line-numbers">{code.split('\n').map((_, i) => <span key={i}>{i + 1}</span>)}</div>
        <textarea spellCheck="false" aria-label="Python code editor" value={code} onChange={(e) => { setCode(e.target.value); if (saveState !== 'idle') setSaveState('idle'); }}/>
      </div>
      <div className="output-head"><span><span className="output-dot"/> OUTPUT</span><button onClick={() => setOutput('')}>Clear</button></div>
      <pre className="output-box">{output}</pre>
      <p className="playground-note">
        {executionMode === 'desktop'
          ? 'Desktop Python required: Turtle and Tkinter open computer windows, which a browser editor cannot display. Copy this example into your Python IDE to run it.'
          : 'The Python engine runs in your browser. Click Save anytime to keep your changes across devices.'}
      </p>
    </section>
  );
}
