import { ADMIN_ENDPOINTS, endpoint } from '../shared/apiEndpoints.js';
import { useState } from 'react';
import { api } from '../api.js';
import { useData, Loading, Message, Pagination } from '../components/Common.jsx';
import { usePaged } from '../utils/usePaged.js';
export default function MediaLibrary(){
  const {data,loading,error,reload}=useData(ADMIN_ENDPOINTS.MEDIA);
  const [query,setQuery]=useState(''),[message,setMessage]=useState(''),[saveError,setSaveError]=useState(''),[busy,setBusy]=useState(false);
  async function upload(event){
    event.preventDefault();setBusy(true);setSaveError('');setMessage('');
    const form=new FormData(event.currentTarget);
    try{const result=await api(ADMIN_ENDPOINTS.MEDIA,'POST',form);setMessage(result.message);reload();}
    catch(error){setSaveError(error.message);}finally{setBusy(false);}
  }
  async function remove(image){
    if(!window.confirm(`Delete "${image.name}"? This cannot be undone.`))return;
    setBusy(true);setSaveError('');setMessage('');
    try{const result=await api(endpoint(ADMIN_ENDPOINTS.MEDIA_BY_NAME_DELETE,{name:image.name}),'POST');setMessage(result.message);reload();}
    catch(error){setSaveError(error.message);window.scrollTo(0,0);}finally{setBusy(false);}
  }
  const images=(data?.images||[]).filter(image=>image.name.toLowerCase().includes(query.toLowerCase()));
  const paged=usePaged(images,24,query);
  if(!data)return <Loading loading={loading} error={error}/>;
  return <><h1 className="admin-title">Media library</h1><p>Copy an image’s address to use it in any image field on the website.</p><Message message={message} error={saveError}/>
    <form className="card card-body mb-3" onSubmit={upload}><label className="form-label" htmlFor="media-image">Upload JPG, PNG or WebP (max 8 MB)</label><input id="media-image" name="image" type="file" accept="image/jpeg,image/png,image/webp" className="form-control mb-2" required/><button className="btn btn-primary align-self-start" disabled={busy}>{busy?'Uploading…':'Upload image'}</button></form>
    <label className="form-label" htmlFor="media-search">Find an image</label><input id="media-search" className="form-control mb-3" value={query} onChange={event=>setQuery(event.target.value)}/>
    <div className="row g-3">{paged.rows.map(image=><div className="col-sm-6 col-xl-3" key={image.url}><article className="card h-100"><a href={image.url} target="_blank" rel="noreferrer"><img src={image.url} alt={image.name} loading="lazy" className="card-img-top" style={{height:180,objectFit:'contain'}}/></a><div className="card-body"><p className="small text-break">{image.name}</p><input aria-label={`Image URL ${image.name}`} className="form-control form-control-sm" readOnly value={image.url} onFocus={event=>event.target.select()}/><div className="d-flex justify-content-between align-items-center mt-2"><small>{Math.round(image.bytes/1024)} KB</small>{image.canDelete?<button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={()=>remove(image)} aria-label={`Delete ${image.name}`}>Delete</button>:<small className="text-secondary">Built-in image</small>}</div></div></article></div>)}</div>
    <Pagination {...paged.pager}/>
  </>;
}
