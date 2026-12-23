import { getRequest } from "@tanstack/react-start/server";

function report(kind,error,metadata={}){
  const message=typeof error==="string"?error:error?.message||"Erreur serveur inconnue";
  console.error("[VisibilitéPulse]",kind,{message,route:metadata.route,fn:metadata.fn,status:error?.status||error?.statusCode});
}
export const recordFunctionError=(error,serverFnMeta)=>report("server-function",error,{fn:serverFnMeta?.name||serverFnMeta?.id});
export const recordRequestError=(request,error)=>report("request",error,{route:request?.url});
export const recordRouteError=(request,error,route)=>report("route",error,{route});
export const recordErrorResponse=(request,result)=>{
  const status=result?.response?.status;
  if(status>=500)console.error("[VisibilitéPulse] Server response error",{status,url:request?.url});
};
