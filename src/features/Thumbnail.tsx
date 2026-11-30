import { useEffect, useRef } from 'react';
import { drawReport, type ReportPage } from '../core/renderer/report';
export function Thumbnail({page}:{page:ReportPage}) {
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{let active=true;void(async()=>{if(document.fonts)await document.fonts.ready;if(active){const ctx=ref.current?.getContext('2d');if(ctx)drawReport(ctx,.2,page,page.photo);}})();return()=>{active=false;};},[page]);
 return <canvas className="thumbnail" ref={ref} width={120} height={160} aria-label={'缩略图 '+page.templateId}/>;
}
