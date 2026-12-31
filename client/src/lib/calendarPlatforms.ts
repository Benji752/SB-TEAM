export const platforms = {
 stripchat:{name:'Stripchat',url:'https://stripchat.com/',initials:'SC'},
 bongacams:{name:'BongaCams',url:'https://bongacams.com/',initials:'BC'},
 vtc:{name:'VendsTaCulotte',url:'https://www.vends-ta-culotte.com/',initials:'VTC'},
 snapchat:{name:'Snapchat',url:'https://web.snapchat.com/',initials:'SN'},
};
export type Platform = keyof typeof platforms;
type PlatformEvent = {title:string;description?:string;kind:string;platforms:Platform[]};
export function eventPlatforms(event:PlatformEvent):Platform[]{
 if(event.kind==='rest')return [];
 const text=`${event.title} ${event.description||''}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const matches:Record<Platform,RegExp>={stripchat:/\bstrip\s*chat\b/,bongacams:/\bbonga\s*(?:cams?|games)\b/,vtc:/\bvtc\b|\bvends[\s-]*ta[\s-]*culotte\b/,snapchat:/\bsnap(?:chat)?\b/};
 return Array.from(new Set([...event.platforms,...(Object.keys(matches) as Platform[]).filter(id=>matches[id].test(text))]));
}
// All opens stay in the original click handler, without awaiting a network call.
export function openPlatforms(ids:Platform[],openWindow:typeof window.open=window.open.bind(window)):Platform[]{
 const blocked:Platform[]=[];
 for(const id of Array.from(new Set(ids))){
  const tab=openWindow('about:blank','_blank');
  if(!tab){blocked.push(id);continue;}
  tab.opener=null;
  tab.location.replace(platforms[id].url);
 }
 return blocked;
}
