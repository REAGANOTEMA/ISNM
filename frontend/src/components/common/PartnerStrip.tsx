import { media } from "@/utils/media";
const logos = [
  ['airtel-logo.png','Airtel'],['mtn-logo.jpg','MTN'],['centenary-logo.jpg','Centenary Bank'],['stanbic-logo.jpg','Stanbic Bank'],
  ['equity_logo.png','Equity Bank'],['uba-bank-logo.png','UBA'],['mastercard-logo.png','Mastercard'],['ura.png','URA'],['pearl-logo.png','Pearl']
];
export function PartnerStrip(){
  return (
    <div className="partner-strip" aria-label="Partners and payment channels">
      <div className="partner-strip__track">
        {[...logos,...logos].map(([file,alt],i)=>(
          <div className="partner-strip__item" key={file+i}><img src={media(`images/${file}`)} alt={alt} loading="lazy" decoding="async" onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display="none";}} /></div>
        ))}
      </div>
    </div>
  );
}
