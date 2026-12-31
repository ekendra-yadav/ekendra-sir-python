import React from 'react';
import { ExternalLink, Download, MonitorDown, ShieldCheck, Terminal, CheckCircle2 } from 'lucide-react';

export default function InstallationGuide({ guide }) {
  return <section className="install-guide" aria-label="Windows Python installation walkthrough">
    <div className="install-intro"><div className="install-intro-icon"><MonitorDown size={24}/></div><div><span className="eyebrow">WINDOWS SETUP WALKTHROUGH</span><h2>Install Python step by step</h2><p>Use the real installation screenshots below. Red boxes show exactly where to look or click. You do not need to write a Python program until the final verification step.</p></div></div>
    <div className="install-version-row"><span><b>Installer shown:</b> {guide.version}</span><span><b>Download route:</b> {guide.manager}</span><small>{guide.updated}</small></div>
    <a className="official-download-link" href="https://www.python.org/downloads/" target="_blank" rel="noreferrer"><Download size={17}/> Open official Python downloads <ExternalLink size={14}/></a>
    <div className="install-steps">{guide.steps.map((step, index) => <article className="install-step" key={step.title}>
      <div className="install-step-heading"><span className="install-step-number">{index + 1}</span><div><span className="eyebrow">STEP {String(index + 1).padStart(2, '0')}</span><h3>{step.title}</h3></div></div>
      <p>{step.text}</p>
      <figure className="install-snapshot-figure">
        <img
          className="install-snapshot"
          src={step.image}
          alt={step.alt}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.hidden = true;
            const fallback = event.currentTarget.nextElementSibling;
            if (fallback) fallback.hidden = false;
          }}
        />
        <div className="install-image-fallback" hidden role="img" aria-label="Screenshot unavailable">
          Screenshot could not be loaded. Please check the project assets folder.
        </div>
        <figcaption>{step.caption}</figcaption>
      </figure>
      {step.command && <div className="terminal-command"><div><Terminal size={15}/> <b>{index === guide.steps.length - 1 ? 'Enter in Command Prompt' : 'Enter in Command Prompt'}</b></div><code>{step.command}</code></div>}
      {step.extraCommand && <div className="terminal-command"><div><Terminal size={15}/> <b>After the Python prompt ( &gt;&gt;&gt; ) appears</b></div><code>{step.extraCommand}</code></div>}
    </article>)}</div>
    <div className="install-success"><CheckCircle2 size={20}/><div><b>Installation check</b><p>When <code>python --version</code> displays an installed Python 3 version and <code>print("Hello World")</code> displays <code>Hello World</code>, Python is ready to use.</p></div></div>
    <div className="install-note"><ShieldCheck size={18}/><p>{guide.note}</p></div>
    <div className="install-reference">Official instructions: <a href="https://docs.python.org/3/using/windows.html" target="_blank" rel="noreferrer">Python documentation for Windows <ExternalLink size={12}/></a></div>
  </section>;
}
