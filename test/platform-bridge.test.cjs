'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const {installLinuxMetadataBridge}=require('../src/platform-bridge.cjs');
function host(){
 const events=[],window={dispatchEvent:event=>events.push(event.detail)};
 const context=vm.createContext({window,URL,navigator:{platform:'Linux x86_64',onLine:true},CustomEvent:class{constructor(type,values){this.type=type;this.detail=values.detail;}},setTimeout,clearTimeout});
 vm.runInContext('('+installLinuxMetadataBridge.toString()+')({model:"Linux x64",release:"7.3.0"})',context);
 return{context,window,events};
}
function request(h,uri,parameters){return new Promise(resolve=>{const bridge=new h.window.PalmServiceBridge();bridge.onservicecallback=value=>resolve(JSON.parse(value));bridge.call(uri,JSON.stringify(parameters));});}
test('system metadata callback is asynchronous and reports unavailable SDK with truthful Linux model',async()=>{
 const h=host();let sync=true;
 const bridge=new h.window.PalmServiceBridge();const promise=new Promise(resolve=>{bridge.onservicecallback=value=>{assert.equal(sync,false);resolve(JSON.parse(value));};});
 bridge.call('luna://com.webos.service.tv.systemproperty/getSystemInfo',JSON.stringify({keys:['sdkVersion','modelName','firmwareVersion','UHD']}));sync=false;
 const response=await promise;assert.equal(response.sdkVersion,'Unknown');assert.equal(response.modelName,'Linux x64');assert.equal(response.firmwareVersion,'7.3.0');assert.equal(response.UHD,false);assert.equal(response.nativeServiceAvailable,false);assert.equal('deviceId'in response,false);
});
test('unavailable device identity is never fabricated',async()=>{
 const response=await request(host(),'luna://com.webos.service.sm/deviceid/getIDs',{idType:['LGUDID']});assert.equal(response.returnValue,false);assert.equal('idList'in response,false);
});
test('unknown metadata and service routes fail explicitly',async()=>{
 const h=host();const response=await request(h,'luna://com.webos.service.tv.systemproperty/getSystemInfo',{keys:['privateKey']});assert.equal(response.returnValue,false);
 const unknown=await request(h,'luna://invalid.service/unknown',{});assert.equal(unknown.errorText,'LINUX_SERVICE_UNSUPPORTED');
});
test('cancel removes an outstanding callback',async()=>{
 const h=host();const bridge=new h.window.PalmServiceBridge();let calls=0;bridge.onservicecallback=()=>calls++;bridge.call('luna://invalid.service/unknown','{}');bridge.cancel();await new Promise(r=>setTimeout(r,10));assert.equal(calls,0);
});
