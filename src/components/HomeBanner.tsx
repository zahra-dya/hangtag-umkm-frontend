import { useEffect, useState } from 'react';
import original from '../assets/images/hero_tag_letter_studio_1796367631815.jpg';

function useBanner(){
  const [id,setId]=useState<number|null>(null);
  useEffect(()=>{
    let seq=0;
    async function refresh(){
      const n=++seq;
      try {
        const r=await fetch('/api/banner',{cache:'no-store'});
        if(!r.ok) return;
        const data=await r.json();
        if(n===seq) setId(data.id);
      } catch { /* Keep last known image while offline. */ }
    }
    refresh();
    const timer=setInterval(()=>{if(!document.hidden) refresh()},15000);
    window.addEventListener('focus',refresh);
    window.addEventListener('banner-change',refresh);
    return ()=>{seq++;clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('banner-change',refresh)};
  },[]);
  return {src:id?'/api/banner/'+id:original,id,setId};
}

export function HomeBanner(){
  const {src}=useBanner();
  return <img src={src} alt="Banner Tag & Letter Studio" className="w-full h-full object-cover"
    onError={e=>{if(e.currentTarget.getAttribute('src')!==original)e.currentTarget.src=original}}/>;
}

export function BannerEditor({token}:{token:string}){
  const {src,id,setId}=useBanner();
  const [file,setFile]=useState<File>();
  const [preview,setPreview]=useState('');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  useEffect(()=>{
    if(!file){setPreview('');return}
    const url=URL.createObjectURL(file);
    setPreview(url);
    return ()=>URL.revokeObjectURL(url);
  },[file]);
  async function submit(reset=false){
    if(reset && !confirm('Kembalikan banner Home ke gambar bawaan?'))return;
    setBusy(true);setMessage('');
    try {
      const form=new FormData();
      if(!reset && file){
        const image=new Image();image.src=preview;
        try{await image.decode()}catch{throw Error('Gambar tidak dapat dibaca. Pilih file lain.')}
        form.append('banner',file);
      }
      const res=await fetch('/api/admin/banner',{method:reset?'DELETE':'POST',headers:{Authorization:'Bearer '+token},body:reset?undefined:form});
      const result=await res.json().catch(()=>null);
      if(!res.ok || !result || !('id' in result)) throw Error(result?.error || 'Gagal menyimpan. Pastikan server sudah dimulai ulang dan Anda masuk sebagai admin.');
      setId(result.id);setFile(undefined);window.dispatchEvent(new Event('banner-change'));
      setMessage('Banner Home berhasil diperbarui.');
    }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}
  }
  return <section className="bg-white rounded-xl p-6 border border-[#E5D9C5] text-[#493426] space-y-4">
    <h2 className="text-xl font-semibold">Banner Home</h2>
    <p className="text-sm">{file?'Pratinjau perubahan. Gambar belum disimpan.':'Gambar di atas Katalog Unggulan. Foto produk tidak ikut berubah.'}</p>
    <img className="aspect-video object-cover w-full max-w-2xl rounded-xl" src={preview||src} alt="Pratinjau banner Home"/>
    <p className="text-xs">JPG, PNG atau WebP hingga 5 MB. Gunakan rasio 16:9 agar gambar tidak terpotong.</p>
    <div className="flex gap-3 flex-wrap items-center text-sm">
      <label className="border rounded-lg p-3 cursor-pointer focus-within:ring-2">Pilih gambar
        <input className="sr-only" type="file" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={e=>{
          const f=e.target.files?.[0];e.target.value='';if(!f)return;
          const valid=f.size<=5242880 && ['image/jpeg','image/png','image/webp'].includes(f.type);
          setFile(valid?f:undefined);setMessage(valid?'':'Gunakan JPG, PNG atau WebP maksimal 5 MB.');
        }}/>
      </label>
      <button type="button" className="bg-[#493426] rounded-lg text-white p-3 disabled:opacity-40" disabled={busy||!file||!preview} onClick={()=>submit()}>{busy?'Memproses…':'Simpan banner'}</button>
      {file && <button type="button" disabled={busy} onClick={()=>{setFile(undefined);setMessage('')}}>Batal</button>}
      {id && !file && <button type="button" className="underline" disabled={busy} onClick={()=>submit(true)}>Gunakan gambar bawaan</button>}
    </div>
    <p role="status" className="text-sm">{message}</p>
  </section>
}
