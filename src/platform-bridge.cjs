'use strict';
// Owned research transport: real browser/Linux metadata, no native LG service or TV identity.
function installAsyncUnsupportedLunaBridge(platform = {}) {
  const pending=new WeakMap();
  function status(code){window.dispatchEvent(new CustomEvent('__dptvBridgeStatus',{detail:code}));}
  class LinuxUnsupportedServiceBridge {
    constructor(){this.onservicecallback=null;pending.set(this,null);}
    call(uri,parameters){
      this.cancel();
      let route='',input={};
      try{
        const parsed=new URL(uri);
        if(['luna:','palm:'].includes(parsed.protocol)&&!parsed.username&&!parsed.password&&!parsed.port&&!parsed.search&&!parsed.hash)route=parsed.hostname+parsed.pathname;
        input=typeof parameters==='string'?JSON.parse(parameters):{};
      }catch{}
      const systemInfo=route==='com.webos.service.tv.systemproperty/getSystemInfo';
      const network=route==='com.palm.connectionmanager/getStatus';
      const deviceId=route==='com.webos.service.sm/deviceid/getIDs';
      const code=systemInfo?'LUNA_SYSTEM_INFO':deviceId?'LUNA_DEVICE_ID':'LUNA_UNSUPPORTED_ROUTE';
      status(code+'_CALL');
      const timer=setTimeout(()=>{
        pending.set(this,null);
        let response={returnValue:false,errorCode:-1,errorText:'LINUX_SERVICE_UNSUPPORTED'};
        if(systemInfo&&Array.isArray(input.keys)&&input.keys.length<=8&&input.keys.every(k=>['sdkVersion','modelName','firmwareVersion','UHD'].includes(k))){
          const values={sdkVersion:'Unknown',modelName:typeof platform.model==='string'?platform.model:navigator.platform,firmwareVersion:typeof platform.release==='string'?platform.release:'Unknown',UHD:false};
          response={returnValue:true,nativeServiceAvailable:false,metadataSource:'Linux host; webOS SDK unavailable'};
          for(const key of input.keys)response[key]=values[key];
        }else if(network){
          response={returnValue:true,isInternetConnectionAvailable:navigator.onLine===true,nativeServiceAvailable:false,metadataSource:'Browser online indicator; WAN not independently verified'};
        }
        status(code+(response.returnValue?'_OK':'_FAILED'));
        if(typeof this.onservicecallback==='function')this.onservicecallback(JSON.stringify(response));
      },0);pending.set(this,timer);
    }
    cancel(){const timer=pending.get(this);if(timer!==null&&timer!==undefined)clearTimeout(timer);pending.set(this,null);}
  }
  Object.defineProperty(window,'PalmServiceBridge',{configurable:true,value:LinuxUnsupportedServiceBridge});
}
module.exports={installLinuxMetadataBridge:installAsyncUnsupportedLunaBridge};
