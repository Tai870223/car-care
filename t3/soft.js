/* 測試機沒有顯示卡，用軟體算圖；播放器會因為「效能不佳」改放靜態圖，這裡讓它照樣開 3D 供測試 */
(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(o&&o.failIfMajorPerformanceCaveat)o={...o,failIfMajorPerformanceCaveat:false};return g.call(this,t,o)};
for(const C of[window.WebGLRenderingContext,window.WebGL2RenderingContext])if(C){const q=C.prototype.getParameter;C.prototype.getParameter=function(p){return p===37446?'ANGLE (Intel, Mesa Intel(R) UHD Graphics 620, OpenGL 4.6)':p===37445?'Google Inc. (Intel)':q.call(this,p)}}})();
