"use client";
import {useState} from "react";
export function Archive({items}:{items:{name:string;html_url:string;language:string|null}[]}){
 const [query,setQuery]=useState(""),[category,setCategory]=useState("");
 const result=items.filter(i=>i.name.toLowerCase().includes(query.toLowerCase()) && (!category || i.language===category));
 return <><div className="filters"><label>Search repositories<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><label>Language<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All languages</option>{[...new Set(items.map(i=>i.language).filter(Boolean))].map(l=><option key={l}>{l}</option>)}</select></label></div><p aria-live="polite">{result.length} repositories</p><ul className="columns">{result.map(i=><li key={i.name}><a href={i.html_url}>{i.name}</a></li>)}</ul></>;
}
