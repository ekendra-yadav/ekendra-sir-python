import React, { useState } from 'react';
import CodePlayground from './CodePlayground.jsx';

export default function Example({ code }) {
  const [open, setOpen] = useState(false);
  return <div className="w-example"><b>Example</b><pre className="docs-detail-code"><code>{code}</code></pre>
    <button className="primary-btn" onClick={() => setOpen(!open)}>{open ? 'Close editor' : 'Try it Yourself »'}</button>
    {open && <CodePlayground initialCode={code}/>}
  </div>;
}
