import React from 'react';
import { ArrowRight, Search } from 'lucide-react';

export default function SearchPage({ query, results, onOpen }) {
  return <div className="search-page docs-search-page"><div className="eyebrow">PYTHON DOCUMENTATION</div><h1>Search results</h1><p>Pages matching <b>“{query}”</b></p>{results.length ? <div className="search-list">{results.map((item) => <button key={item.id} onClick={() => onOpen(item.id)}><span><small>{item.moduleTitle} · {item.lessonTitle}</small><b>{item.topic}</b></span><ArrowRight size={18}/></button>)}</div> : <div className="empty-search"><Search size={28}/><b>No matching pages found</b><span>Try another word, such as variables, loops, turtle, tkinter, or chatbot.</span></div>}</div>;
}
