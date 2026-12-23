function notifyRequestLimit(code, retryAfterSeconds = 0) {
 const applicationCodes = ["app_rate_limit","app_concurrency_limit","app_cooldown","app_busy"];
 const providerCodes = ["rate_limit","timeout","network_error","empty_response","truncated_response","invalid_response","json_validation","unsupported_format","model_unavailable","provider_unavailable","provider_error","configuration"];
 if (!applicationCodes.includes(code) && !providerCodes.includes(code)) return;
 const type = code === "app_rate_limit" ? "usage"
  : code === "app_concurrency_limit" ? "concurrency"
  : code === "app_cooldown" ? "cooldown"
  : code === "app_busy" ? "busy" : "service";
 window.dispatchEvent(new CustomEvent("ellabrief:request-notice", {
  detail: { type, retryAfterSeconds: Number(retryAfterSeconds) || 0 }
 }));
}

function requestError(message, code, retryAfterSeconds = 0) {
 const error = new Error(message || "The request could not be completed. Please try again.");
 error.code = code || "request_error";
 error.retryAfterSeconds = Number(retryAfterSeconds) || 0;
 notifyRequestLimit(error.code, error.retryAfterSeconds);
 return error;
}

export async function requestFetch(input, init) {
 try {
  return await fetch(input, init);
 } catch (error) {
  if (error?.name === "AbortError") throw error;
  if (error instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(String(error?.message || ""))) {
   throw requestError("We couldn't connect to EllaBrief. Check your internet connection and try again.", "network_error");
  }
  throw requestError("Something went wrong while connecting. Please try again.", "network_error");
 }
}

export async function consumeSSE(response,{onEvent,signal}={}) {
 const type=response.headers.get("content-type")||"";
 if(!type.toLowerCase().includes("text/event-stream")) {
  let data={};try{data=await response.json()}catch{ /* The response body may be empty or non-JSON. */ }
  throw requestError(data.message||data.error||"The service returned an unexpected response. Please try again.",data.code,response.headers.get("retry-after")||data.retryAfterSeconds);
 }
 if(!response.body) throw new Error("Streaming is not supported by this browser.");
 const reader=response.body.getReader(),decoder=new TextDecoder();let buffer="";
 const dispatch=frame=>{
  const lines=frame.replace(/\r/g,"").split("\n");let event="message";const data=[];
  for(const line of lines){if(line.startsWith(":"))continue;if(line.startsWith("event:"))event=line.slice(6).trim();else if(line.startsWith("data:"))data.push(line.slice(5).replace(/^ /,""));}
  if(!data.length)return;
  let payload;try{payload=JSON.parse(data.join("\n"))}catch{throw new Error("The service sent an invalid response.");}
  onEvent?.(event,payload);
  if(event==="error")throw requestError(payload.message,payload.code,payload.retryAfterSeconds);
 };
 try {
  while(true) {
   if(signal?.aborted)throw new DOMException("Aborted","AbortError");
   const {value,done}=await reader.read();if(done)break;
   buffer+=decoder.decode(value,{stream:true}).replace(/\r\n/g,"\n").replace(/\r/g,"\n");
   let split;while((split=buffer.indexOf("\n\n"))>=0){dispatch(buffer.slice(0,split));buffer=buffer.slice(split+2);}
  }
  buffer+=decoder.decode();if(buffer.trim())dispatch(buffer);
 } finally { reader.releaseLock(); }
}
