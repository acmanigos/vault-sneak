const noop = () => {}
const canvas = new Proxy({ createRadialGradient: () => ({addColorStop:noop}) }, { get: (obj,k) => obj[k] || noop })
const elements = new Map()
export const listeners = {}
export const element = id => {
  if (!elements.has(id)) elements.set(id, { style:{}, close(){this.open=false}, showModal(){this.open=true}, getContext:()=>canvas })
  return elements.get(id)
}
const store = new Map()
globalThis.localStorage = { getItem:k=>store.get(k)??null, setItem:(k,v)=>store.set(k,v) }
globalThis.document = { getElementById:element, querySelector:element, addEventListener:(name,fn)=>listeners[name]=fn }
globalThis.Image = class {naturalWidth=100}
globalThis.requestAnimationFrame = noop
globalThis.innerWidth = 1200
